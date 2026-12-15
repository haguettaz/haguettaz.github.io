---
layout: note
title: On Joint-Embedding Predictive Architectures
# description: Self-supervised learning papers leading to joint-embedding predictive architectures.
timeline: jepa
---

Self-supervised learning trains representations from unlabeled data by deriving the supervisory signal from the data itself: part of an input is hidden or transformed, and the model must predict or relate it. Labels are scarce and costly for most signals, whereas raw data is abundant, so a representation learned this way can then be adapted to downstream tasks with few labels. The central difficulty is collapse: nothing in such an objective prevents the encoder from mapping every input to the same point, which satisfies it trivially.

The papers below can be read as successive answers to this problem, from contrastive methods that rely on negative samples to joint-embedding predictive architectures (JEPA) that predict representations of hidden parts of the input. They are ordered by first public release. Filled dots mark papers already studied; hover over or tap a paper for its authors, venue and key idea.
