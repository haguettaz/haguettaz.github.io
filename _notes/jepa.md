---
layout: note
title: On joint-embedding predictive architecture
tikzjax: true
---

Self-supervised learning derives the training signal from unlabeled data itself: part of an input is hidden or transformed, and the model must predict or relate it. Since raw data is abundant and labels are scarce, the resulting representation can then be adapted to downstream tasks with few labels.

A joint-embedding predictive architecture (JEPA), shown below, encodes two related inputs $$x$$ and $$y$$, such as the visible and masked parts of a signal. A predictor estimates the representation of $$y$$ from that of $$x$$ and a latent variable $$z$$, which carries what $$x$$ alone cannot determine. The loss $$D$$ is computed in representation space, so unpredictable details of $$y$$ need not be modeled. Its central difficulty is collapse: a constant encoder minimizes $$D$$ trivially.

{% include components/figure-tikz.liquid src="jepa-architecture" id="fig-jepa" caption="JEPA. The predictor maps $$s_x$$ and the latent $$z$$ to $$\hat{s}_y$$, and the energy $$D(\hat{s}_y, s_y)$$ measures the prediction error in representation space." %}

The timeline traces the papers that shaped JEPA, most of them different answers to collapse, in order of first public release. Filled dots mark papers already studied; hover over or tap a paper for its authors, venue and key idea.

{% include components/timeline.liquid data="jepa" %}
