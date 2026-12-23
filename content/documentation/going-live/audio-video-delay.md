---
title: "Fixing Audio and Video Delay"
seoTitle: "Fix Livestream Audio Out of Sync"
description: "Why lips and voice don't match on your church livestream, how to measure the gap with a clap, and how to fix it and keep it from coming back."
category: "Going Live"
order: 9
lastUpdated: "2026-12-23"
---

![A woman at a microphone beside a picture track and a sound track, with the same clap landing at different times](/images/guide/audio-video-delay-cover.webp)

The sermon is good, the picture is sharp, and the pastor's lips are half a second behind the words. People in the room will never notice. People at home will notice very little else.

This usually happens because picture and sound reach your computer by different routes, and one route is slower. The fix is to hold back whichever arrives first until the other catches up. You can find the right number with a phone, a clap and about ten minutes.

## What causes the delay

In many churches, the camera goes into the computer through a capture card, while the sound comes from the mixing desk through a USB cable. Every device on the way takes a moment to do its work. Video is much heavier than audio, so the picture is usually the late one.

| What's in your setup | What it makes late |
|----------------------|--------------------|
| Capture card, video switcher or converter | Picture |
| Wireless video link, or a phone or network camera over Wi-Fi | Picture, often by a changing amount |
| Background blur or other camera effects | Picture |
| Bluetooth microphone or audio link | Sound |
| Digital desk or audio software with heavy processing | Sound |
| Room microphone far from the speakers | Sound, by about 3 milliseconds per metre |

### How much is too much?

In tests behind the [international broadcast guidance](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf), viewers began to notice when sound was about 45 milliseconds early or 125 milliseconds late. We forgive late sound more easily because life works that way: you see a distant drummer strike before you hear the drum.

### Is it the internet?

Probably not. Your streaming software joins the picture and sound before sending them out. A weak connection causes buffering and blurry video, but it rarely pulls lips and voice apart. If only one viewer complains, their Bluetooth speaker or TV may be the cause.

## Measure it with a clap

Use the same camera, microphone and cables you use on Sunday. Changing any of them can change the delay.

1. Start a recording, or an unlisted or private test stream.
2. Stand in view of the camera and clap once, close to the microphone the stream uses. Repeat a few times.
3. Play the recording back on wired headphones or the computer's own speakers. Bluetooth adds its own delay and will fool you.
4. Open the recording in a video editor. Find the frame where the hands meet and the spike in the sound.
5. Count the frames between them. At 30 frames per second, each frame is about 33 milliseconds, so 6 frames is about 200 milliseconds.

Then note which came first:

- **You hear the clap before the hands meet:** the sound is early.
- **You hear the clap after the hands meet:** the picture is early.

## Fix it by delaying the early one

No setting can make a late signal arrive sooner. You can only ask the early one to wait.

- **Sound is early:** delay the sound by the amount you measured. This is the common case.
- **Picture is early:** delay the picture, or remove whatever is slowing the sound, such as a Bluetooth link.

Most streaming software and many digital desks and video switchers have a delay setting. Set it in one place only, or two people will fix the same problem twice. If you use the desk, delay only the feed going to the stream, never the speakers in the room.

Clap again after each change. Stop when the clap and the hands land together.

### In Cloud of Worship

*Desktop app only.*

While you [stream from the desktop app](/docs/going-live/streaming-to-youtube), open **Audio mixer** in the status bar and find **Delay**. Move it right if the voice comes before the lips, or left if it comes after. It goes up to 2 seconds each way, and the plus and minus buttons move it 10 milliseconds at a time.

### If the gap keeps growing

A delay setting fixes a gap that stays the same. If you start in sync and drift apart over the service, check that every audio device and your streaming software use the same sample rate, usually 48 kHz. If they already match, send picture and sound through one device so they share one clock.

## Keep it from coming back

The best prevention is to join picture and sound early. If your camera or video switcher has an audio input, feed the desk into it and send both to the computer through one cable. They then travel together for the rest of the trip. Still do one clap test, because the camera or switcher can add a small gap of its own.

If you need separate routes, use cables where you can and keep the setup the same each week.

Before each service, check that:

- You have the same camera, microphone and cables as last week.
- There is no Bluetooth between the microphone and the computer.
- Every audio device is set to 48 kHz.
- The delay is set in one place only.
- You have recorded one clap and played it back.
- Someone will check again halfway through the service, to catch drift.

Write your delay number on a piece of tape and stick it to the desk. Whoever is serving next Sunday will thank you.
