---
title: "Streaming to YouTube"
seoTitle: "Stream Your Church Service to YouTube Live"
description: "Send your live output and audio straight to YouTube Live from the desktop app, with a check before you go live, a mixer, stats while you stream and an optional recording. Beta."
category: "Going Live"
order: 8
lastUpdated: "2026-12-05"
---

*Desktop app only. Beta.*

::callout{type="note" title="Rolling out gradually"}
Streaming is being switched on for churches in stages. If you don't see **Live stream** in **Settings → NDI / Live Stream Settings**, it hasn't reached your church yet.
::

The desktop app can send your Live Display and its audio straight to YouTube Live, with no OBS and no capture window to pick. It can also save a copy on your computer.

## Set it up once

1. In YouTube Studio, go to **Create → Go Live → Stream settings** and copy your stream key.
2. In CoW, open **Settings → NDI / Live Stream Settings** and find **Live stream**.
3. Paste the key into **YouTube stream key**. It is stored on this computer only.
4. Choose an **Audio source**. Your mixer or soundboard input gives the cleanest sound, not the built-in microphone. You can also pick the default input or no audio.
5. Choose a **Stream quality**: 720p, 1080p at 30 or 60 frames per second, or 4K at 60. If your live window is smaller than the quality you pick, CoW warns you that it is an upscale and won't look sharper.

Quality choices your computer can't encode are shown as unavailable, with the reason. 4K needs a graphics chip that can encode HEVC.

## Go live

- Turn on **Stream when I go live**. From then on, **Open live window** opens the live window and starts the stream in one click.
- Or leave it off and choose **Go Live → Go live and stream** to stream once.

With no stream key yet, **Go live and stream** opens **NDI / Live Stream Settings** instead.

The live window opens full screen on its own desktop and streaming starts once it settles. **Send a test pattern instead** sends colour bars and a tone, so you can check the connection without showing your slides.

## The check before you stream

Before each stream a panel called **Pre-stream checks** looks at four things:

| Check | What it tells you |
|-------|-------------------|
| **Internet** | Your upload speed. Green with room to spare, amber if it's just enough, red if too slow |
| **YouTube** | Whether YouTube's streaming server answers, and how quickly |
| **Audio** | The chosen input with a live level meter. You can switch input here. It warns if no sound arrives within 5 seconds |
| **Quality and encoder** | What the stream will be, a suggested upload speed for that quality, and a warning if this computer has to encode in software |

Choose **Go live** (or **Go live anyway** if a check failed), or **Live window only** to skip YouTube this time. Tick **Check before every stream** to keep the check on, and clear it to skip the check. The same switch is **Check before streaming** in settings.

## Record a copy

Tick **Also record this stream on this computer** in the check. CoW saves the video into **Movies → Cloud of Worship** while you stream, and **REC** shows in the status bar. When the stream ends, a **Stream recording saved** message offers **Show in Finder** (Mac) or **Show in folder** (Windows). If the recording stops early, you still get the file, marked **Incomplete recording saved**.

To record without streaming, tick the box and choose **Live window and record**. Nothing goes to YouTube, and the status bar reads **Recording**. You can't record the test pattern.

## While you stream

A status bar along the bottom of the Control Center shows the stream's health (**Live**, **Struggling** or **Reconnecting**), data sent against the target, frame rate, delayed frames and an audio meter. Data sent drops on still slides, which is normal.

If the live window sits on another desktop, a **Live window hidden: video frozen** warning appears, because macOS stops painting windows you can't see. Move it to a second screen, or stay on its desktop.

### The mixer

Click **Mixer** at the right of the status bar. It has a level slider, a mute button and a meter for two sources: your **microphone** and the **sound CoW plays** (video slides, songs and other media). The bottom meter, **On the stream**, shows what viewers hear. Mixer levels stay on this computer. The mixer sets the sound sent to the stream only. For sound over NDI, see [NDI Live Output](/docs/going-live/ndi-output#sound-over-ndi).

Ending the broadcast closes the live window. That covers **Stop** in settings, **End Live Session** and stopping from the system. Closing the live window stops the stream. CoW keeps the computer awake while it streams.

::callout{type="tip"}
Prefer OBS or vMix? See [Livestream output](/docs/going-live/livestream-output-obs-vmix) and [NDI output](/docs/going-live/ndi-output).
::
