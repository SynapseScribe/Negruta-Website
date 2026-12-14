# #68 — Summary: Christmas video carousel

## What shipped

- New homepage section `#christmas-special` ("🎬 Christmas Special 🎬") placed right before the "Why we love Negruta" section.
- 4 ComfyUI-generated videos in the existing carousel (order: `LTX-2.5_i2v_00017_.mp4` featured first, then `LTX-2.5_i2v_00005_.mp4`, `MiniMax_H3_00019_.mp4`, `Pika_H3_Flex_T2V_00004_.mp4`).
- Reused `js/carousel.js` — generalized to serve both iframe (music) and video slides with one engine: arrows, dots, keyboard, swipe, autoplay-on-scroll-into-view, pause-on-scroll-away all inherited.
- One additive CSS rule (`.video-slide video`): videos letterbox inside the existing fixed-height slide box at every breakpoint.
- Videos committed as-is (~47 MB total, 1344x768, 24 fps, H.264 + AAC).

## Pipeline

- Spec: `00-spec.md` (user decisions: replace the GIF idea with generated videos, reuse carousel.js, LTX-00017 first, placement before "Why we love Negruta").
- Stages: investigate → plan → build → verify all completed; PR #71 opened with `Fixes #68`.
- Completed on user approval (`lookin crispy`): moved to `.pipeline/done/68/`, stage comments posted on the issue, merged to master.

## Follow-up (optional, separate issue)

- Repo size: ~47 MB of video committed directly. If more media lands in the repo, consider Git LFS or hosted media (e.g. a CDN) to keep clones light.
