---
title: "What Is a YouTube Stream Key and How Do You Find It?"
seoTitle: "What Is a YouTube Stream Key? How to Find, Copy and Reset It"
docs: "/docs/going-live/streaming-to-youtube"
author: Favour Felix
author_img: /images/author/favour.jpeg
cover: /images/blog/youtube-studio-stream-key.webp
created: December 16, 2026 9:00 AM UTC
updated: December 16, 2026 9:00 AM UTC
paragraph: "Your YouTube stream key tells YouTube which channel your church service belongs to. Here is where to find it, how to keep it safe and what to do if it leaks."
metaDescription: "Learn what a YouTube stream key is, where to find it in YouTube Studio, how to copy or reset it, and how to use it to stream your church service live."
tag: Guides, Livestreaming
---

A YouTube stream key is a private code that connects your streaming software to your YouTube channel. When your church goes live, the software sends video to YouTube and includes the key. YouTube reads the key and knows which channel the service belongs to.

Think of it as the key to your church's front door. Anyone who has it can stream to your channel, so treat it like a password.

## Stream key vs stream URL

Streaming software needs two things from YouTube:

| What | Looks like | Is it secret? |
|---|---|---|
| **Stream URL** (server) | `rtmp://a.rtmp.youtube.com/live2` | No. It is the same for everyone |
| **Stream key** | `abcd-1234-efgh-5678-ijkl` | Yes. It belongs to your channel |

Most apps, including Cloud of Worship, already know the URL. You only need to paste the key.

## How to find your YouTube stream key

You need a computer for this. The YouTube app on your phone does not show the stream key.

1. Sign in to [YouTube Studio](https://studio.youtube.com) with the account that owns your church channel.
2. Click **Create** in the top right, then **Go live**.
3. Open the **Stream** tab on the left.
4. Find the **Key** bar above the preview. It shows your current key, such as **Default stream key**.
5. Click the **copy** icon at the right of the bar. YouTube copies the key to your clipboard.

![YouTube Studio's Stream tab with the key bar, the copy button and the stream URL marked](/images/blog/youtube-studio-stream-key.webp)

The key stays hidden on screen, so the copy button is the safest way to get it. The **Stream URL** underneath is not secret. It is the same for every channel, and Cloud of Worship already knows it.

That's it. Paste it into your streaming software before Sunday, not during the opening hymn.

### First time going live?

If YouTube asks you to verify your channel, do it with a phone number at [youtube.com/verify](https://www.youtube.com/verify). After you turn on live streaming for the first time, **it can take up to 24 hours** before you can stream. Set this up a few days before your first live service.

## Default key or a new key?

YouTube gives every channel a **default stream key**. It does not change from week to week, so you can paste it once and stream every Sunday with the same settings.

You can also create your own keys. Open the **Key** dropdown and choose **Create new stream key**. To see, rename or delete the keys you already have, choose **Manage stream keys**.

![The Key dropdown in YouTube Studio, with Create new stream key and Manage stream keys marked](/images/blog/youtube-studio-new-stream-key.webp)

A new key helps when:

- Two campuses or services stream to the same channel and you want to tell them apart.
- A volunteer who had the old key has left the team.
- You think the key has leaked.

## What to do if your stream key leaks

If someone outside your team has your key, they can broadcast anything to your channel. Act quickly:

1. Open **YouTube Studio → Create → Go live → Stream**.
2. Create a new stream key and select it.
3. Delete the old key if YouTube lets you, or stop using it.
4. Paste the new key into your streaming software.

Then go through these safety habits:

- Never share a screenshot of your stream settings in a group chat.
- Don't write the key on a sticky note at the sound desk.
- Only the people who set up streaming need the key. Everyone else can just press **Go live**.

## Common stream key problems

| Problem | Likely cause | Fix |
|---|---|---|
| YouTube says "Waiting for stream" | Wrong key, or the software isn't sending yet | Copy the key again and check for spaces at the start or end |
| No **Go live** option in YouTube Studio | Live streaming isn't turned on yet | Verify the channel and wait up to 24 hours |
| The stream goes to the wrong channel | The key came from another account | Sign in to the church account and copy its key |
| The stream stopped working after a team change | Someone reset or deleted the key | Copy the current key from YouTube Studio |

## Using your stream key with Cloud of Worship

The Cloud of Worship desktop app streams your slides and sound straight to YouTube, with no OBS needed.

1. Copy your key from YouTube Studio.
2. In Cloud of Worship, open **Settings → NDI / Live Stream Settings**.
3. Paste it into **YouTube stream key**. It stays on that computer only.
4. Choose your audio source and stream quality, then press **Go live and stream**.

Before each stream, Cloud of Worship checks your internet speed, the connection to YouTube and your audio, so you find problems before the congregation does. The full steps are in [Streaming to YouTube](/docs/going-live/streaming-to-youtube).

## Frequently asked questions

### Does my YouTube stream key change?

No. Your default key stays the same until you create a new one or reset it. You can reuse it every week.

### Can I find my stream key on my phone?

No. The YouTube mobile app streams from the phone's camera and doesn't show a key. Use YouTube Studio in a browser on a computer.

### Is it safe to give my stream key to a volunteer?

Only if they need to set up streaming. Anyone with the key can broadcast to your channel. If a volunteer leaves, create a new key.

### Do I need a new key for each service?

No. One key works for every service. Create extra keys only if you stream to the same channel from more than one place.

### What's the difference between a stream key and a YouTube password?

Your password lets someone manage your whole channel. A stream key only lets them send video to it. Both should stay private.
