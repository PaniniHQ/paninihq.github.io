---
title: "It's time to hyper-personalize models, again"
description: Tuning models for extremely personal use cases is not a bad pattern anymore.
pubDate: 2026-11-26
draft: false
---

In the beginning, Machine Learning (ML) models were research prototypes that
worked under very specific circumstances, maybe the voice of one person, images
from a certain camera, etc. For example, Bell Labs' 1952 spoken-digit recognizer
had to be adjusted for each individual speaker [@davis1952automatic]. From the
abstract:

> After some preliminary analysis of the speech of any individual, the circuit
> can be adjusted to deliver a similar accuracy on the speech of that
> individual. The circuit is not, however, in its present configuration, capable
> of performing equally well on the speech of a series of talkers without
> recourse to such adjustment.

Then as we started seeing more success, higher-order groupings like domain, use
cases, etc. started coming up. It made sense to group similar problems together
to increase training data and generalization. Additionally, abstractions like
_domain_ helped improve overall maintainability since there would be, say, a few
models to maintain instead of one model per user. Continuing further we started
getting _all-gobbling_ models that were trained on literally everything and
attempted to solve everything. I recall, for example, the shift from domain
specific speech recognition systems to what we started calling LVASR, Large
Vocabulary Automatic Speech Recognition, which basically shifted the audio data
requirements from 20-50 hours of in-domain speech data to a few thousand hours
of broad data.

All this time we pursued personalized smaller models in the background for the
sake of cost and efficiency and privacy, but continued to prefer larger models
generally citing, if nothing else, maintainability. But maybe we don't need to
worry too much now.

---

These days pre-trained models give much better starting points in the loss
landscape and are very data efficient for fine-tuning. Maintenance is easier,
on-device compute is pretty capable, and we have overall a more mature
ecosystem. In addition to all this, the ubiquity of ML has led to natural
openings for products that just need to solve one specific task for one specific
person. Consider voice transcription based tools like personal assistants,
dictation tools, and so on. All of these can focus on working on a single
person's device just for that one voice. So why not go back to
_hyper-personalizing_ the model?

Let's see what it could look like for Speech to Text (STT) these days.

## Hyper-personalized Speech to Text

Most STT models these days, even the ones that are targeted to be small, are
built to handle multiple accents, acoustic characteristics, personal
differences, etc. But not all of that is needed for understanding one person's
speech. This is not a new idea. Speaker Adaptive Training (SAT) has a long
history. A few other precursors:

1. User embeddings like i-vectors, at runtime, of various sorts have been fed to
   STT to improve transcription performance in the past [@saon2013speaker].
2. User voice based personalization has been used in dictation tools
   before. Tools like Dragon Dictate would ask users to speak a set of sentences
   as part of an _enrollment_ step.  [@nuance2014dragon]
3. Atypical speech models for conditions like dysarthria are regularly
   fine-tuned for a specific person's speech since no general model can do
   really well there.

Models like [moonshine](https://moonshine-voice.readthedocs.io/en/stable/) and
[whisper](https://github.com/openai/whisper) have variations that are small
enough to run easily on modern devices but they still come with sizeable
performance gaps for many languages and accents. Instead of trying to solve for
those languages or accents broadly, we can perform acoustic fine-tuning of these
models for specific user. Similar to @shor2019personalizing, we can tune the
encoder part while leaving the decoder intact.

<figure>
<svg viewBox="0 0 640 256" role="img" aria-label="Moonshine tiny and medium: encoder layers closest to the audio are tuned, the decoder stays frozen" xmlns="http://www.w3.org/2000/svg">
<style>
.ad-tuned{fill:var(--color-text-primary)}
.ad-frozen{fill:var(--color-surface);stroke:var(--color-border-strong);stroke-width:1}
.ad-mid{fill:var(--color-text-tertiary)}
.ad-line{stroke:var(--color-border-strong);stroke-width:1;fill:none}
.ad-mono{font-family:'DM Mono',monospace;font-size:12px;fill:var(--color-text-secondary)}
.ad-cap{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:.14em;fill:var(--color-text-tertiary)}
.ad-name{font-family:'EB Garamond',Georgia,serif;font-size:19px;fill:var(--color-text-primary)}
.ad-inv{font-family:'DM Mono',monospace;font-size:12px;fill:var(--color-bg)}
</style>
<defs><marker id="ad-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="var(--color-border-strong)" stroke-width="1.2"/></marker></defs>
<text class="ad-cap" x="150" y="20">ENCODER</text>
<text class="ad-cap" x="380" y="20">DECODER</text>
<text class="ad-name" x="0" y="51">tiny</text>
<text class="ad-mono" x="0" y="68">6 + 6 layers</text>
<line class="ad-line" x1="104" y1="48.0" x2="104" y2="54.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="108" y1="44.0" x2="108" y2="58.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="112" y1="40.0" x2="112" y2="62.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="116" y1="45.0" x2="116" y2="57.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="120" y1="42.0" x2="120" y2="60.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="124" y1="47.0" x2="124" y2="55.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="128" y1="49.0" x2="128" y2="53.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="132" y1="51.0" x2="146" y2="51.0" marker-end="url(#ad-arr)"/>
<rect class="ad-tuned" x="150.0" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-tuned" x="181.7" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-tuned" x="213.3" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-tuned" x="245.0" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-tuned" x="276.7" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-tuned" x="308.3" y="36" width="27.7" height="30" rx="2"/>
<line class="ad-line" x1="344" y1="51.0" x2="374" y2="51.0" marker-end="url(#ad-arr)"/>
<rect class="ad-frozen" x="380.0" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-frozen" x="411.7" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-frozen" x="443.3" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-frozen" x="475.0" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-frozen" x="506.7" y="36" width="27.7" height="30" rx="2"/>
<rect class="ad-frozen" x="538.3" y="36" width="27.7" height="30" rx="2"/>
<line class="ad-line" x1="574" y1="51.0" x2="596" y2="51.0" marker-end="url(#ad-arr)"/>
<text class="ad-mono" x="602" y="55.0">text</text>
<path class="ad-line" d="M150.0,72 v6 H336.0 v-6"/>
<text class="ad-mono" x="150.0" y="94">all 6 layers</text>
<text class="ad-name" x="0" y="151">medium</text>
<text class="ad-mono" x="0" y="168">14 + 14 layers</text>
<line class="ad-line" x1="104" y1="148.0" x2="104" y2="154.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="108" y1="144.0" x2="108" y2="158.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="112" y1="140.0" x2="112" y2="162.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="116" y1="145.0" x2="116" y2="157.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="120" y1="142.0" x2="120" y2="160.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="124" y1="147.0" x2="124" y2="155.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="128" y1="149.0" x2="128" y2="153.0" stroke-width="2" stroke-linecap="round"/>
<line class="ad-line" x1="132" y1="151.0" x2="146" y2="151.0" marker-end="url(#ad-arr)"/>
<rect class="ad-tuned" x="150.0" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-tuned" x="163.6" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-tuned" x="177.1" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-tuned" x="190.7" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-tuned" x="204.3" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="217.9" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="231.4" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="245.0" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="258.6" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="272.1" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="285.7" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="299.3" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="312.9" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="326.4" y="136" width="10.6" height="30" rx="2"/>
<line class="ad-line" x1="344" y1="151.0" x2="374" y2="151.0" marker-end="url(#ad-arr)"/>
<rect class="ad-frozen" x="380.0" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="393.6" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="407.1" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="420.7" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="434.3" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="447.9" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="461.4" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="475.0" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="488.6" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="502.1" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="515.7" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="529.3" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="542.9" y="136" width="10.6" height="30" rx="2"/>
<rect class="ad-frozen" x="556.4" y="136" width="10.6" height="30" rx="2"/>
<line class="ad-line" x1="574" y1="151.0" x2="596" y2="151.0" marker-end="url(#ad-arr)"/>
<text class="ad-mono" x="602" y="155.0">text</text>
<path class="ad-line" d="M150.0,172 v6 H214.9 v-6"/>
<text class="ad-mono" x="150.0" y="194">bottom 5 of 14</text>
<rect class="ad-tuned" x="150" y="234" width="12" height="12" rx="2"/>
<text class="ad-mono" x="170" y="244">tuned, full-rank</text>
<rect class="ad-frozen" x="310" y="234" width="12" height="12" rx="2"/>
<text class="ad-mono" x="330" y="244">frozen</text>
</svg>
<figcaption>We tune the encoder layers closest to the audio, and leave the
decoder alone. For tiny, tuning all of the encoder gave better results since tiny
has much less capacity in general.</figcaption>
</figure>

We ended up finding that full-rank tuning (not LoRA) for layers closer to audio
gave decent results on a personal evaluation set that doesn't share vocabulary
with training audio, to ensure fair acoustic transfer comparisons.

On this, tiny went from 41.7% to 35.2% WER, and medium from 17.0% to 13.5%.

One can argue that these gains can be easily beaten by just domain tuning using
the decoder, which is what the default moonshine domain-tuning recipe does. But
no one is stopping you from doing both. In fact for many situations where there
are niche technical terms involved, like me saying `fdroid`, you will need to
tune the language model. But acoustic tuning, once done well, handles a lot of
acoustic mishearings that are completely untouched by tuning just the decoder.

<aside>

Code for experiments is [here](https://github.com/PaniniHQ/adapt). Most of these
are runs that were babysat by an agent so there will be some bloat. Regardless,
you can find a bunch of pointers on what worked and what didn't there.

These are experiments done on single person's voice but the trend should still
follow as similar results have been found in many other works.

</aside>

Because hyper-personalization means not thinking about the whole universe, we
should also be able to cut down model size reasonably. Even a tiny model like
[whistle](https://cactuscompute.com/blog/whistle), which is about 17 MB for
English, can be taken down for specific use case. In this case let's touch the
other side of the model. Nearly half of whistle's file is vocabulary: engram
n-gram tables feeding the decoder, plus the token embedding, and we use only
part of that. We cut down the engram tables from 18,432 to 2,304 slots,
weighting merges by our text. We also dropped the engram tables from 2-bit to
1-bit and the embedding from 4-bit to 2-bit. That takes whistle from 16.92 MB to
11.19 MB, 34% smaller, at a cost of ~6pp WER. But a short fine-tune—LoRA
everywhere plus the shrunk tables, and distilling from the original model—brings
it back to the original (both around 38.5%).

<figure>
<svg viewBox="0 0 640 240" role="img" aria-label="Whistle size: 16.92 MB published versus 11.19 MB after shrinking the engram tables and token embedding" xmlns="http://www.w3.org/2000/svg">
<style>
.ad-tuned{fill:var(--color-text-primary)}
.ad-frozen{fill:var(--color-surface);stroke:var(--color-border-strong);stroke-width:1}
.ad-mid{fill:var(--color-text-tertiary)}
.ad-line{stroke:var(--color-border-strong);stroke-width:1;fill:none}
.ad-mono{font-family:'DM Mono',monospace;font-size:12px;fill:var(--color-text-secondary)}
.ad-cap{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:.14em;fill:var(--color-text-tertiary)}
.ad-name{font-family:'EB Garamond',Georgia,serif;font-size:19px;fill:var(--color-text-primary)}
.ad-inv{font-family:'DM Mono',monospace;font-size:12px;fill:var(--color-bg)}
</style>
<defs><marker id="ad-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="var(--color-border-strong)" stroke-width="1.2"/></marker></defs>
<text class="ad-name" x="0" y="45">published</text>
<text class="ad-mono" x="0" y="62">16.92 MB</text>
<text class="ad-name" x="0" y="165">for one user</text>
<text class="ad-mono" x="0" y="182">11.19 MB</text>
<rect class="ad-frozen" x="150.0" y="30" width="275.1" height="34" />
<text class="ad-mono" x="160" y="52">encoder + decoder</text>
<rect class="ad-tuned" x="425.1" y="30" width="127.8" height="34" />
<text class="ad-inv" x="433.1" y="52">engram 4.7</text>
<rect class="ad-mid" x="552.9" y="30" width="57.1" height="34" />
<text class="ad-inv" x="558.9" y="52">emb</text>
<rect class="ad-frozen" x="150.0" y="150" width="275.1" height="34" />
<text class="ad-mono" x="160" y="172">encoder + decoder</text>
<rect class="ad-tuned" x="425.1" y="150" width="29.1" height="34" />
<path class="ad-line" stroke-dasharray="3 3" d="M425.1,64 L425.1,150 M610.0,64 L454.2,150"/>
<text class="ad-mono" x="464.2" y="172">vocabulary side, ~1.1 MB</text>
<text class="ad-mono" x="150" y="212">engram tables: 18,432 → 2,304 slots, 2-bit → 1-bit</text>
<text class="ad-mono" x="150" y="230">token embedding: 4-bit → 2-bit</text>
</svg>
</figure>

### What do we do with this?

More important than these examples showing promise is the point that these
promises are easier to deliver now. I could imagine someone making a Tamil
dictation tool that does as well[^tamil] as Hindi and English ones without
throwing a bunch of money on building a large scale STT, but just having a
one-time workflow of asking users for some speech samples, fine-tuning—maybe
locally—quickly, and using the resultant model in the tool. Hyper-personalized
models open up new problems to attack that were not ready earlier. You could
take a not-so-good-not-so-bad model and make useful products if
hyper-personalization can fit in your user's workflow.

[^tamil]: General STTs are still not great for Tamil.

The other, arguably more important, benefit is that doing personalization or
adaptation at lower levels of abstraction helps you erase artificial
categorization boundaries. For example, in case of STT you don't need to think
much about issues around code-mixing, accents, etc. We anyway use a complex mix
of accents, languages, vocabulary, and everything else to the point that it
makes more sense to say the following than to label my accent or dialect or
language:

> the language I use when talking to my computer is 'my personal computer
> language'

> when talking to office people, I use 'my office language'

From the small experiments here, the effort was well within $1[^money] in terms
of money and <20 mins of speaking time for acoustic tuning. But these are not
optimized at all and we suspect around 2 minutes of unlabelled speech, a few
tens of cents (or $0 if on local devices), can give STTs around 5MB size that
work really well for personal dictation.

[^money]: GPU rental for one run. Leaving buffer for missteps and explorations aside.

---

It's not a bad pattern now to recommend fine-tuning at lower levels than
before. It's possible, it's easy, it works, and is valuable in many
situations. Of course there are hidden costs here too but they are all much more
manageable than before.

Here are a few more works that might interest you if you like this
direction. @shor2019personalizing is a precursor for adapting a general STT
model to an individual speaker with atypical speech. It also motivates tuning
encoder layers close to the audio input. @tomanek2021ondevice show that
speaker-specific STT adaptation can run on-device with a small amount of
data. @sasindran2023mobileasr adapt a model within mobile memory and compute
limits. @zhao2024quantised combine quantization and speaker adaptation, closely
related to the model size and recovery experiment above. @agarwal2025universal
cover a few-shot version of personalization for dysarthric speech.

Hopefully this bandwagon catches on and we get a wave of hyper-personalized
models running locally and solving for more difficult use cases, instead of
large APIs that prioritize improvements on more common ones.

<div class="pn-backmatter">

## Acknowledgements

Thanks to [Kumarmanas](https://manasmade.in/) for helpful discussions.

## References

</div>
