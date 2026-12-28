---
title: "Livestream Output (OBS / vMix)"
seoTitle: "Add Church Lyrics to OBS or vMix"
description: "Feed your live slides into OBS, vMix or similar software as a browser source, so your online congregation sees the same lyrics and scripture as the room."
category: "Going Live"
order: 7
lastUpdated: "2026-12-28"
---

*Unlimited on Teams. Free churches get 10 sessions a month.*

Beyond the projector, CoW can feed your **online stream**. Click **Go Live → Copy livestream link**. You'll get a toast confirming *"Livestream URL copied to clipboard."*

## On the Free plan

Each church on Free gets **10 livestream sessions a month**. A session is used when a slide goes live while someone is watching the link, and it covers that schedule for the rest of the day. A Sunday service and a midweek service are two sessions.

These don't use a session:

- Copying the link, or opening it to test OBS or vMix before anything is live
- Leaving OBS or vMix open between services
- Reloading the page, or more people watching the same service

The count resets at midnight UTC on the 1st of each month. A service that is already running is never cut off. The **Go Live** menu shows how many are left, for example *"7 of 10 free sessions left this month"*. Once they are used, the link shows an upgrade message instead of your slides. See [Plans](/docs/teams-and-collaboration/plans-free-vs-teams#free-allowances).

![The Go Live menu offers live, stage and livestream outputs](https://media.cloudofworship.com/open/marketing/docs/live-menu.webp)

## Using the URL

![Diagram showing the schedule-specific livestream link feeding a browser source](https://media.cloudofworship.com/open/marketing/docs/livestream-flow.svg)

The copied URL points at a dedicated, schedule-specific viewer page. Add it as a **Browser Source** in OBS, vMix or similar software and it will follow your live slides automatically, so your online congregation sees the same lyrics and scripture as the room.

It shows a **connection status indicator** when connecting or disconnected, and displays a loading progress screen while it pulls down the schedule's resources on first open.

::callout{type="important" title="The URL is per schedule"}
The URL is tied to the **currently active schedule**. If you switch schedules, copy a fresh URL.
::

## The schedule code

The copied link ends in the schedule's **6-character code**, for example `/livestream/AB12CD`. The code also shows on each schedule row in the schedule list, before *Created*. Anyone can open `/livestream` on its own and type the code into the **Watch the livestream** screen. It tells you if the code is unknown, if there were too many attempts, or if CoW can't be reached. Older links that use the long schedule ID keep working.

## Step-by-step guides

- [Using Cloud of Worship with OBS](/blog/how-to-use-cloud-of-worship-with-obs-livestream)
- [Using Cloud of Worship with vMix](/blog/how-to-use-cloud-of-worship-with-vmix-livestream)
