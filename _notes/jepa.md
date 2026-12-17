---
layout: note
title: On joint-embedding predictive architecture
tikzjax: true
---

## Why world models

To act, an agent must predict how its environment will evolve and how its actions will change it. A model that makes such predictions is a world model; with it, planning becomes a search for the actions whose predicted outcome is best. Control engineers have long written such models by hand, as in the state-space model of a Kalman filter, but hand-written models exist only for simple systems. Other systems need a model learned from data.

Learned world models differ in what they predict. [Dreamer](https://arxiv.org/abs/1912.01603) learns latent dynamics but still reconstructs observations. [MuZero](https://arxiv.org/abs/1911.08265) predicts only reward, value, and policy, so the task's reward alone shapes its representation. [Genie](https://arxiv.org/abs/2402.15391) predicts every pixel of the next frame.

In a 2022 [position paper](https://openreview.net/forum?id=BZ5a1r-kVsf), LeCun argued for a middle course: learn from observation alone, without rewards, and predict an abstract representation instead of raw signals. Much of a signal's future is unpredictable, such as the texture of leaves in the wind or the noise of a sensor. A model that predicts pixels spends its capacity on that detail; a model that predicts representations can discard it.

## What is JEPA

The joint-embedding predictive architecture (JEPA) is LeCun's building block for such models. It encodes two related inputs $$x$$ and $$y$$, such as the visible and masked parts of an image, or the present and future frames of a video. A predictor estimates the representation of $$y$$ from that of $$x$$ and a variable $$z$$, and the energy $$D$$ measures the error in representation space.

{% include components/figure-tikz.liquid src="jepa-architecture" id="fig-jepa" caption="JEPA. The predictor maps $$s_x$$ and $$z$$ to $$\hat{s}_y$$, and the energy $$D(\hat{s}_y, s_y)$$ measures the prediction error in representation space." %}

A JEPA needs no labels: hiding part of the data and predicting it supplies the training signal. Trained on masked inputs, it yields a general representation that adapts to new tasks with few labels. Conditioned on actions through $$z$$, it becomes a world model. LeCun also proposed a hierarchy of JEPAs, H-JEPA, in which each level predicts over a longer time span in a more abstract space, so that the model can plan far ahead.

The design has one weakness: collapse. An encoder that maps every input to the same constant drives $$D$$ to zero and learns nothing. JEPA borrows its defense from earlier self-supervised methods, shown on the timeline below: a predictor on one branch and, on the other, a slowly updated copy of the encoder (an exponential moving average, or EMA), the recipe of BYOL.

## Current state of research

The timeline shows the papers that lead from the first self-supervised methods to current JEPAs. Hover over or tap a paper for its key idea.

{% include components/timeline.liquid data="jepa" %}

[I-JEPA](https://arxiv.org/abs/2301.08243) (2023) and V-JEPA (2024) learned image and video features by predicting masked regions in representation space, without hand-crafted augmentations. [V-JEPA 2](https://arxiv.org/abs/2506.09985) (2025) turned the architecture into a world model on real robots: pretrained on over a million hours of video and post-trained on under 62 hours of robot video, it plans pick-and-place tasks zero-shot in labs it has never seen. [LeJEPA](https://arxiv.org/abs/2511.08544) (2025) replaced the EMA and stop-gradient with a single regularizer that pushes embeddings toward an isotropic Gaussian; [LeWM](https://arxiv.org/abs/2603.19312) (2026) used it to train a world model end to end from pixels.

Recent theory asks what a JEPA learns. The platonic representation hypothesis holds that models trained on different data and modalities converge toward a shared representation of the world. [Balestriero and LeCun](https://arxiv.org/abs/2610.39302) (preprint, 2026) claim to prove it for JEPAs: trained on different modalities, they learn the same representation up to a rotation. [A critique](https://arxiv.org/abs/2611.16182) (preprint, 2026) argues that the proof is vacuous in its main setting.

## Main challenges

**Collapse.** No general theory explains why JEPAs avoid collapse. BYOL found by experiment that a predictor and an EMA target suffice; [Tian, Chen, and Ganguli (2021)](https://arxiv.org/abs/2102.06810) explained why for linear networks only. LeJEPA derives its regularizer from theory, but it is a preprint. [SADL](https://arxiv.org/abs/2611.21596) (preprint, 2026) argues that constraining the projector output does not by itself prevent collapse and adds a loss on the encoder; in its authors' experiments, the collapse rate over ten seeds falls from 50% to 0%. On 13 December 2026, its first author, Junhan Sun, [posted](https://x.com/DavidSunok47/status/2132123317746499813) that he had "completely solved JEPA" and would open-source a multimodal release. The post links to no paper, code, or weights, and does not cite SADL.

**Uncertainty.** LeCun meant $$z$$ to carry what $$x$$ cannot determine about $$y$$. I-JEPA feeds $$z$$ the positions of the target blocks; V-JEPA 2 feeds it actions. Neither uses $$z$$ to represent several possible futures.

**Evaluation.** Researchers judge a representation by its accuracy on labeled tasks. Label-free proxies, [RankMe](https://arxiv.org/abs/2210.02885) (ICML 2023) and [LiDAR](https://arxiv.org/abs/2312.04000) (ICLR 2024), are validated against linear-probe accuracy, not against planning.

**Planning.** The [V-JEPA 2](https://arxiv.org/abs/2506.09985) paper names three limitations: sensitivity to camera position, long-horizon planning, and goals specified as images. [H-JEPA](https://arxiv.org/abs/2610.06805), the first end-to-end implementation of LeCun's hierarchy, is a 2026 preprint; on a maze task, its authors report that three levels raise success from 18% to 73%.
