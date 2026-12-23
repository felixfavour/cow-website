---
title: "Live Streaming to YouTube, Facebook and More"
seoTitle: "Stream Your Church Service to YouTube, Facebook or Any RTMP Server"
description: "Send your live output and audio straight to YouTube, Facebook or any RTMP server from the desktop app, with a check before you go live, a mixer, stats while you stream and an optional recording. Beta."
category: "Going Live"
order: 8
lastUpdated: "2026-12-23"
---

*Desktop app only. Beta. A paid feature.*

::callout{type="important" title="Which plan you need"}
Streaming straight from the app is part of **Teams**, or of **Teams Plus** where settings says so. Either way, you can still stream with [OBS or vMix](/docs/going-live/livestream-output-obs-vmix).
::

The desktop app can send your Live Display and its audio straight to **YouTube**, **Facebook** or **any RTMP server** (for example Twitch, Vimeo, Restream or Boxcast), with no OBS and no capture window to pick. It can also save a copy on your computer.

## Set it up once

1. In CoW, open **Settings → NDI / Live Stream Settings** and find **Live stream**.
2. Under **Stream to**, choose where the stream goes:

| Choice | What you need |
|--------|---------------|
| **YouTube** | Your stream key, from YouTube Studio under **Create → Go Live → Stream settings**. The setting links to a short guide |
| **Facebook** | Your stream key, from Facebook's Live Producer. Pick **Streaming software**, then copy the key. Facebook only takes secure (RTMPS) streams, and CoW fills in its server |
| **Other (RTMP)** | A **Server URL** that starts with `rtmp://` or `rtmps://`, and a stream key. Both are in your platform's stream settings. CoW warns you if the address doesn't look right |

3. Paste the key into the **stream key** box. Each destination keeps its own key, so a YouTube key is never sent to Facebook or another server. Keys are stored on this computer only.
4. Choose an **Audio source**. Your mixer or soundboard input gives the cleanest sound, not the built-in microphone. You can also pick the default input or no audio.
5. Choose a **Stream quality**: 720p, 1080p at 30 or 60 frames per second, or 4K at 60. If your live window is smaller than the quality you pick, CoW warns you that it is an upscale and won't look sharper.

::callout{type="tip" title="Try Facebook and other servers first"}
YouTube is the best tested. Before a service, send a short stream to Facebook or your own server (set it private if the platform allows) to make sure it holds. Instagram, for one, has been seen to drop a stream after about 16 seconds.
::

![Live stream settings with Stream to, Server URL, stream key and Stream when I go live](/images/guide/stream-destination-settings.webp)

![Audio source, Stream quality, Check before streaming and Send a test pattern instead](/images/guide/stream-options-settings.webp)

Quality choices your computer can't encode are shown as unavailable, with the reason. 4K needs a graphics chip that can encode HEVC.

## Go live

- Turn on **Stream when I go live**. From then on, **Open live window** opens the live window and starts the stream in one click.
- Or leave it off and choose **Go Live → Go live and stream** to stream once.

With no stream key yet, **Go live and stream** opens **NDI / Live Stream Settings** instead.

The live window opens full screen on its own desktop and streaming starts once it settles. **Send a test pattern instead** sends colour bars and a tone, so you can check the connection without showing your slides.

## The check before you stream

Before each stream a panel called **Pre-stream checks** looks at your connection, audio and encoder. It starts with a summary, such as *All good. Ready when you are*.

![The Pre-stream checks panel showing internet, server, audio, quality and encoder](/images/guide/stream-preflight.webp)

| Check | What it tells you |
|-------|-------------------|
| **Internet** | Your upload speed. Green with room to spare, amber if it's just enough, red if too slow |
| **YouTube**, **Facebook** or **Server** | Whether the streaming server answers, and how quickly. The row is named after your destination. **Update stream key** sits beside it |
| **Audio** | The chosen input with a live level meter. You can switch input here. It warns if no sound arrives within 5 seconds |
| **Quality** | The quality you picked, with a tip on the upload speed to aim for. You can change it here |
| **Encoder** | What this computer encodes with, for example a hardware encoder. It warns if it has to encode in software |

Choose **Go live** (or **Go live anyway** if a check failed), or **Live window only** to skip streaming this time. Tick **Check before every stream** to keep the check on, and clear it to skip the check. The same switch is **Check before streaming** in settings.

## Record a copy

Tick **Also record this stream on this computer** in the check. CoW saves the video into **Movies → Cloud of Worship** while you stream, and **REC** shows in the status bar. When the stream ends, a **Stream recording saved** message offers **Show in Finder** (Mac) or **Show in folder** (Windows). If the recording stops early, you still get the file, marked **Incomplete recording saved**.

To record without streaming, tick the box and choose **Live window and record**. Nothing goes online, and the status bar reads **Recording**. You can't record the test pattern.

## While you stream

![The status bar showing Live, time on air, data sent, frame rate, delayed frames and audio](/images/guide/stream-status-bar.webp)

A status bar along the bottom of the Control Center shows the stream's health (**Live**, **Struggling** or **Reconnecting**), how long it has run, data sent against the target, frame rate, delayed frames and an audio meter. Point at any readout to see what it means. It also reports encoder drops and upload stalls, and judges health against the frame rate you chose. Data sent drops on still slides, which is normal.

On a slow upload the stream stays steady: CoW drops a stale backlog instead of stalling. On Windows, video is encoded on the graphics chip where it can, and the mixer is available there too.

If the live window sits on another desktop, a **Live window hidden: video frozen** warning appears, because macOS stops painting windows you can't see. Move it to a second screen, or stay on its desktop.

### The mixer

Click **Mixer** at the right of the status bar.

![The audio mixer with Microphone, App audio and On the stream](/images/guide/stream-mixer.webp)

It has a level slider, a mute button and a meter for two sources: your **Microphone** and **App audio** (the sound CoW plays: video slides, songs and other media). The bottom meter, **On the stream**, shows what viewers hear. **Delay** lines the voice up with the picture: move it right if the voice comes before the lips, or left if it comes after. See [fixing audio and video delay](/docs/going-live/audio-video-delay). Mixer levels stay on this computer. The mixer sets the sound sent to the stream only. For sound over NDI, see [NDI Live Output](/docs/going-live/ndi-output#sound-over-ndi).

Ending the broadcast closes the live window. That covers **Stop** in settings, **End Live Session** and stopping from the system. Closing the live window stops the stream. On the desktop app, the live window and Stage Display always close with the Control Center, and the live window opens at 16:9 with no title bar. Drag it to move it. CoW keeps the computer awake while it streams.

::callout{type="tip"}
Prefer OBS or vMix? See [Livestream output](/docs/going-live/livestream-output-obs-vmix) and [NDI output](/docs/going-live/ndi-output).
::
