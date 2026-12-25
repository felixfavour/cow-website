---
title: "Saving and sign-in, December 2026"
seoTitle: "Saving and Sign-In Outage, December 2026"
description: "Why churches could not save or sign in for about 40 minutes on Christmas morning, 25 December 2026, and what we are changing."
category: "Post Mortems"
order: 1
lastUpdated: "2026-12-25"
---

::callout{type="success" title="Resolved"}
Saving, signing in and signing up have worked again since 9:07 AM on 25 December 2026. Times on this page are West Africa Time (UTC+1).
::

## Summary

On Christmas morning, from about 8:30 AM to 9:07 AM, Cloud of Worship could not save changes. From about 8:50 AM, some people were also signed out, and nobody could reliably sign in or create an account.

We have found no loss of work that was saved before the outage. Changes made during it may not have been saved, especially if you were signed out.

## What you may have noticed

- New slides and edits did not save, or kept retrying.
- You were signed out without asking to be.
- Signing in or signing up showed an error, or never finished.
- Slides you had just added were gone when you signed back in.

## Why it happened

The database that stores your schedules, slides and accounts reached the storage limit of its plan. At that limit it still lets people read their work, but refuses every new save.

We moved it to a bigger plan. During the move our server lost its connection to the database, and it did not reconnect until we restarted it.

Two mistakes of ours made this worse:

- **No warning:** nothing told us the database was filling up, or that saves had started to fail.
- **Wrong sign-outs:** when our server could not reach the database, it told the app that your session had ended. The app then signed you out and cleared slides that had not been saved yet.

This was a mistake on our side, not something any church did.

## Timeline

| Time, 25 December | What happened |
|------|---------------|
| 9:07 AM | Server restarted with the fix. Saving and signing in work again. |
| 9:02 AM | Fix for the wrong sign-outs released, and the restart begins. |
| 8:57 AM | The bigger database is ready, but our server does not reconnect to it. |
| 8:50 AM | Our server loses the database during the move. Some people are signed out, and sign-in and sign-up fail. |
| 8:33 AM | Our error logs show the cause: the database is full. |
| About 8:30 AM | Saves begin to fail. |

## What we have done so far

- **More space:** the database is on a bigger plan.
- **No more wrong sign-outs:** if our server cannot reach the database, it now says the service is temporarily unavailable. It no longer tells the app that your session has ended.
- **Reconnecting:** if the database is unavailable when our server starts, the server now keeps trying until it connects.
- **Sign-in alert:** we now get an alert when several people cannot sign in or sign up because of a problem on our side.

## What is still left

- **Save alert:** a check that tries a real save every minute and alerts us when it fails. It is built and tested, and not switched on yet.
- **Storage alert:** warnings when the database is 70%, 85% and 95% full, so we can add space long before saves stop. This is part of the same release.
- **Unsaved slides:** we want the app to keep slides that have not been saved yet, even if you are signed out unexpectedly.
- **Storage use:** we are working out what filled the database, so we can plan for growth.

## What to do now

- If you were signed out, sign in again with your usual details.
- Open any schedule you edited between 8:30 AM and 9:07 AM on 25 December and check that your changes are there. Add anything that is missing.
- If you tried to create an account and it failed, please try again.

We are sorry. This happened while churches were holding Christmas services, when you needed us most, and we should have seen it coming.

If something is still not working for your church, write to [hello@cloudofworship.com](mailto:hello@cloudofworship.com).

## Related guides

- [Account & sign-in problems](/docs/troubleshooting/account-and-sign-in-problems): what to try when you cannot sign in.
- [Sync & team problems](/docs/troubleshooting/sync-and-team-problems): fixes for changes that do not show up for your team.
- [Offline use](/docs/settings-and-shortcuts/offline-use): get ready to run a service without a connection.
