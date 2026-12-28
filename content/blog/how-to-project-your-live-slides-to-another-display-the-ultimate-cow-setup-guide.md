---
title: "How to Project Your LIVE Slides to Another Display: The Ultimate CoW Setup Guide"
seoTitle: "Fix Church Projector Problems: Go Live Not Working"
metaDescription: "Fix common live-display problems in Cloud of Worship: an unresponsive Go Live button, streaming verses to OBS or Prism Live, Smart TV connections and more."
docs: "/docs/going-live/multi-screen-setup"
author: Praise Simileoluwa
author_img: /images/author/praise.jpg
cover: https://images.unsplash.com/photo-1740645580366-c4f1de0219dd?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fFRyb3VibGVzaG9vdGluZyUyMCUyNiUyMEhlbHAlMjBHdWlkZXN8ZW58MHx8MHx8fDA%3D
created: February 26, 2026 7:00 PM
paragraph: ""
tag: " Guides"
updated: December 24, 2026 11:00 AM
---


## **Guide 1: The "Go Live" Button is Unresponsive**

**Symptoms:** You click "Go Live" but nothing happens, or the screen stays static.

**The Fix:**

1. **Check Display Mode:** Ensure your Windows display is set to **"Extend"** (Windows Key + P) and not "Duplicate."
2. **Update the App:** In the Windows app, restart it to install the latest version. In a browser, reload the page.
3. **Browser Permissions:** If using Chrome, look for a small icon in the address bar asking for permission to "Manage multiple windows." Click **Allow**.
4. **Hardware Reset:** If the second screen was recently disconnected, restart the CoW app to refresh the display detection.

## **Guide 2: How to Stream Bible Verses to Prism Live/OBS**

**Context:** You no longer need a capture card. Cloud of Worship can send your slides straight to your streaming software, by link or over NDI.

**Option A: Livestream link (any browser)**

1. Click **Go Live**, then **Copy livestream link**.
2. In OBS, vMix or Prism Live, add a **Browser Source** and paste the link.
3. Take a slide live. It shows in your stream too.

The link belongs to the schedule you have open. If you switch schedules, copy a new one. It needs an internet connection. Free churches get 10 sessions a month, and Teams has no limit. See the [livestream link guide](/docs/going-live/livestream-output-obs-vmix).

**Option B: NDI (Windows app, free)**

1. Install the NDI runtime from [ndi.video/tools](https://ndi.video/tools/).
2. In the Cloud of Worship Windows app, open **Settings → NDI / Live Stream Settings** and switch on **Broadcast live output over NDI**.
3. Open the live window. NDI starts with it.
4. In your streaming software, add an NDI source and pick **CoW Live Output**. OBS and Prism Live need an NDI plugin first.

Both computers must be on the same network. See the [NDI guide](/docs/going-live/ndi-output).

**Still stuck?** Use **Window Capture** in OBS to select the live window, or send the output through an HDMI capture card.

## **Guide 3: "Display Failed" or Smart TV Connection Issues**

**Symptoms:** The app doesn't see your secondary monitor or TV.    

**The Fix:**

1. **Windows Settings:** Go to *Settings > System > Display*. If you only see one box (labeled "1"), your computer doesn't recognize the TV yet.
2. **Hardware Check:** If you only have one VGA/HDMI port on your CPU, you may need a **Splitter** or a **USB-to-HDMI adapter** to create a true secondary output.
3. **Primary Monitor Rule:** Always open the CoW app on your **Primary (Main)** monitor first, then select the secondary screen from the app settings.

## **Guide 4: Installing CoW When Links are Blocked (The Mobile Workaround)**

**Symptoms:** Your church network or system security blocks the .exe download link.

**The Fix:**

1. **Download on Mobile:** Open the download link on your smartphone (using mobile data if church Wi-Fi is restricted).
2. **Transfer:** Connect your phone to the PC via USB or send the file to yourself via Telegram/WhatsApp Desktop.
3. **Install:** Run the .exe file from your local "Downloads" folder. This bypasses many browser-level download restrictions.

## **Guide 5: Fixing "Purple Screen" on YouTube Video Previews**

**Symptoms:** You add a YouTube link, but the preview box is just a solid purple color.

**The Fix:**

1. **Link Verification:** Ensure you are pasting the full URL (e.g., <https://www.youtube.com/watch?v=>...) and not a shortened "Clip" link.
2. **Refresh Connection:** Sometimes the embed needs a "nudge." Try switching to a different slide and coming back to the video slide.
3. **Active Internet:** Unlike lyrics, YouTube videos require an active, stable internet connection to fetch the preview data.
