# Third-party notices

## Motion Canvas

`public/motion-kit.js` includes easing curves and spring presets adapted from
[motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas),
licensed under the MIT License:

> MIT License
>
> Copyright (c) 2022 motion-canvas
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

The easing formulas themselves originate from <https://easings.net/>.

## Lucide icons

The example HTML uses the `brain` and `hand` icon outlines from
[lucide-static](https://github.com/lucide-icons/lucide), licensed under the ISC
License. Copyright (c) for Lucide Contributors.

## Remotion

The `VideoMotion.interpolate()` API is modeled after Remotion's `interpolate()`
API. No Remotion source code is bundled; the implementation in this project is
independent.

## Style templates

The style presets in `public/app.js` — BlockFrame, Dark HUD, Editorial,
Terminal, Whiteboard, Swiss, Ink, Glass, Clay, Blueprint, Pixel and Stage — are
adapted from the style kits in
[wwwzhouhui/skills_collection/voice-to-video](https://github.com/wwwzhouhui/skills_collection/tree/main/voice-to-video)
(MIT License). Colors, layout DNA and subtitle styles were rewritten as Canvas
2D prompt instructions for this project. The related
[liangdabiao/video-skills-toolkit](https://github.com/liangdabiao/video-skills-toolkit)
(MIT) informed the motion vocabulary.

The caption-only "Agent Video Style Kit" from
[vargHQ/code2video-templates](https://github.com/vargHQ/code2video-templates)
(MIT) was reviewed as a reference for outlined caption styling; it is not
bundled as a full style preset.

## Shot card library

The 10 shot cards in `public/app.js` (hook-open, person-action,
metaphor-object, timeline-step, before-after, spotlight-detail, flow-reveal,
card-stack, quote-focus, camera-push) are inspired by the shot-library approach
of [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)
(Apache-2.0). All card descriptions and Canvas 2D instructions here are original
and no source code from video-shotcraft or Remotion is bundled.

The related spoken-video skill
[Vincentwei1021/video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)
informed the SHOTBOOK / word-level-sync direction. It is under PolyForm
Noncommercial; no code from it is bundled.
