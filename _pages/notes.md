---
layout: page
title: notes
permalink: /notes/
nav: true
nav_order: 2
---
## Self-supervised learning: from MoCo to JEPA
{% for p in site.data.jepa_timeline %}
<div class="mb-4">
  <h4><a href="{{ p.url }}">{{ p.title }}</a> <small class="text-muted">{{ p.date }} · {{ p.venue }}</small></h4>
  <p class="mb-1">{{ p.authors }}</p>
  <p>{{ p.idea }}</p>
</div>
{% endfor %}
