(function () {
  if (window.__paperTimeline) return; window.__paperTimeline = true;
  var ROW = 30, NARROW = window.matchMedia('(max-width: 576px)'), MIN_SPAN = 0.25;
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function yr(s) { var a = String(s).split('-').map(Number); return a[0] + ((a[1] || 1) - 1) / 12 + ((a[2] || 1) - 1) / 365; }

  function Timeline(root) {
    var self = this;
    this.root = root;
    this.tools = root.previousElementSibling && root.previousElementSibling.classList.contains('pt-tools') ? root.previousElementSibling : null;
    this.items = [].slice.call(root.querySelectorAll('.pt-item'));
    this.xs = this.items.map(function (li) { return yr(li.getAttribute('data-date')); });
    var lo = Math.floor(Math.min.apply(null, this.xs)), hi = Math.ceil(Math.max.apply(null, this.xs) + 0.01);
    var pad = (hi - lo) * 0.03;
    this.L = lo - pad; this.H = hi + pad;
    this.lo = this.L; this.hi = this.H;
    this.minH = 0;
    this.bind();
    this.draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.draw(); });
  }
  Timeline.prototype.set = function (lo, hi) {
    var span = Math.max(MIN_SPAN, Math.min(this.H - this.L, hi - lo));
    var c = (lo + hi) / 2; lo = c - span / 2; hi = c + span / 2;
    if (lo < this.L) { hi += this.L - lo; lo = this.L; }
    if (hi > this.H) { lo -= hi - this.H; hi = this.H; }
    this.lo = lo; this.hi = hi; this.draw();
  };
  Timeline.prototype.zoomAt = function (f, t) { // f < 1 zooms in, t = anchor in years
    this.set(t - (t - this.lo) * f, t + (this.hi - t) * f);
  };
  Timeline.prototype.animate = function (lo, hi) {
    var self = this, a = this.lo, b = this.hi, t0 = performance.now();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return this.set(lo, hi);
    (function step(now) {
      var k = Math.min(1, (now - t0) / 220), e = 1 - Math.pow(1 - k, 3);
      self.set(a + (lo - a) * e, b + (hi - b) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
  Timeline.prototype.ticks = function () {
    var span = this.hi - this.lo, W = this.root.clientWidth, out = [];
    var months = span > 12 ? 24 : span > 4 ? 12 : span > 1.5 ? 3 : 1;
    if (W < 500 && months < 24) months *= 2;
    var m0 = Math.ceil(this.lo * 12 / months) * months;
    for (var m = m0; m / 12 <= this.hi; m += months) {
      var y = Math.floor(m / 12), mo = m - y * 12;
      out.push({ t: m / 12, text: mo === 0 ? String(y) : MON[mo], major: mo === 0 });
    }
    return out;
  };
  Timeline.prototype.draw = function () {
    var root = this.root, lo = this.lo, hi = this.hi, W = root.clientWidth;
    root.classList.toggle('is-vertical', NARROW.matches);
    if (this.tools) this.tools.hidden = NARROW.matches;
    if (NARROW.matches) { root.style.height = ''; this.items.forEach(function (li) { li.style.display = ''; }); return; }
    var ends = [], top = 0, xs = this.xs;
    this.items.forEach(function (li, i) {
      var x = (xs[i] - lo) / (hi - lo) * W;
      if (x < -2 || x > W + 2) { li.style.display = 'none'; return; }
      li.style.display = '';
      var w = li.querySelector('.pt-label').offsetWidth + 10, lane = 0;
      while (ends[lane] !== undefined && ends[lane] > x - w / 2) lane++;
      ends[lane] = x + w / 2; top = Math.max(top, lane);
      var below = lane % 2 === 1, level = Math.floor(lane / 2);
      li.classList.toggle('is-below', below);
      li.style.left = x + 'px';
      li.querySelector('.pt-stem').style.height = (level * ROW + (below ? 26 : 8)) + 'px';
    });
    var h = 2 * (Math.floor(top / 2) + 1) * ROW + 80;
    this.minH = Math.max(this.minH, h);
    root.style.height = this.minH + 'px';
    root.querySelector('.pt-years').innerHTML = this.ticks().map(function (k) {
      return '<span class="' + (k.major ? 'is-major' : '') + '" style="left:' + ((k.t - lo) / (hi - lo) * W) + 'px">' + k.text + '</span>';
    }).join('');
    var full = hi - lo >= this.H - this.L - 1e-6;
    root.classList.toggle('is-zoomed', !full);
    if (this.tools) {
      this.tools.querySelector('[data-zoom="out"]').disabled = full;
      this.tools.querySelector('[data-zoom="reset"]').disabled = full;
      this.tools.querySelector('[data-zoom="in"]').disabled = hi - lo <= MIN_SPAN + 1e-6;
    }
  };
  Timeline.prototype.tAt = function (clientX) {
    var r = this.root.getBoundingClientRect();
    return this.lo + (clientX - r.left) / r.width * (this.hi - this.lo);
  };
  Timeline.prototype.bind = function () {
    var self = this, root = this.root, ptrs = {}, drag = null, pinch = null, moved = false;
    if (this.tools) this.tools.addEventListener('click', function (e) {
      var b = e.target.closest('[data-zoom]'); if (!b) return;
      var c = (self.lo + self.hi) / 2, s = self.hi - self.lo, k = b.getAttribute('data-zoom');
      if (k === 'reset') return self.animate(self.L, self.H);
      var f = k === 'in' ? 0.5 : 2;
      self.animate(c - s * f / 2, c + s * f / 2);
    });
    root.addEventListener('wheel', function (e) {
      if (NARROW.matches) return;
      if (e.ctrlKey || e.metaKey) { // trackpad pinch arrives as ctrl + wheel
        e.preventDefault();
        var d = e.deltaMode ? e.deltaY * 33 : e.deltaY;
        self.zoomAt(Math.exp(d * (Math.abs(d) >= 50 ? 0.0025 : 0.01)), self.tAt(e.clientX));
      } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && root.classList.contains('is-zoomed')) {
        e.preventDefault();
        var dt = e.deltaX / root.clientWidth * (self.hi - self.lo);
        self.set(self.lo + dt, self.hi + dt);
      }
    }, { passive: false });
    root.addEventListener('pointerdown', function (e) {
      if (NARROW.matches || e.button > 0 || e.target.closest('.pt-card')) return;
      ptrs[e.pointerId] = e.clientX; moved = false;
      var ids = Object.keys(ptrs);
      if (ids.length === 1) drag = { x: e.clientX, lo: self.lo, hi: self.hi };
      if (ids.length === 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        pinch = { d: Math.abs(a - b) || 1, t: self.tAt((a + b) / 2), lo: self.lo, hi: self.hi };
        drag = null;
      }
    });
    root.addEventListener('pointermove', function (e) {
      if (!(e.pointerId in ptrs)) return;
      ptrs[e.pointerId] = e.clientX;
      var ids = Object.keys(ptrs);
      if (pinch && ids.length === 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], f = pinch.d / (Math.abs(a - b) || 1);
        self.set(pinch.t - (pinch.t - pinch.lo) * f, pinch.t + (pinch.hi - pinch.t) * f);
        moved = true; return;
      }
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); }
      var dt = -dx / root.clientWidth * (drag.hi - drag.lo);
      self.set(drag.lo + dt, drag.hi + dt);
    });
    function up(e) {
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (!Object.keys(ptrs).length) { drag = null; root.classList.remove('is-dragging'); }
    }
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    root.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    this.items.forEach(function (li) {
      var b = li.querySelector('.pt-mark');
      li.addEventListener('mouseenter', function () { self.place(li); });
      b.addEventListener('focus', function () { self.place(li); });
      b.addEventListener('click', function () {
        var open = !li.classList.contains('is-open');
        closeAll(li); li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
        if (open) self.place(li);
      });
    });
  };
  Timeline.prototype.place = function (li) {
    var card = li.querySelector('.pt-card');
    if (this.root.classList.contains('is-vertical')) { card.style.left = ''; card.style.top = ''; return; }
    card.style.top = li.classList.contains('is-below') ? (li.querySelector('.pt-mark').offsetHeight + 4) + 'px' : '';
    var x = parseFloat(li.style.left) || 0, w = card.offsetWidth, W = this.root.clientWidth;
    card.style.left = (Math.max(0, Math.min(W - w, x - w / 2)) - x) + 'px';
  };
  function closeAll(except) {
    [].forEach.call(document.querySelectorAll('.pt-item.is-open'), function (li) {
      if (li !== except) { li.classList.remove('is-open'); li.querySelector('.pt-mark').setAttribute('aria-expanded', 'false'); }
    });
  }
  function init() {
    var tls = [].map.call(document.querySelectorAll('[data-paper-timeline]'), function (r) { return new Timeline(r); });
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { tls.forEach(function (x) { x.draw(); }); }, 100); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.pt-item')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
