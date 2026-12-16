---
layout: page
title: notes
permalink: /notes/
# description: Reading notes, one timeline per subject.
nav: true
nav_order: 1
---

{% assign notes = site.notes | sort: "title" %}
{% for n in notes %}
- [{{ n.title }}]({{ n.url | relative_url }}){% if n.description %}: {{ n.description }}{% endif %}
{% endfor %}
