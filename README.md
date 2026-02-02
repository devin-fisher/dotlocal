# dotlocal

Personal Linux customizations and helper bits that live in around `~/.local` (don't have to explicilty live there if don't makes sense).

This repository contains small, user-scoped tweaks and scripts that adjust desktop behavior, automate annoyances, or glue things together when upstream defaults don’t quite fit. Nothing here is meant to be universal — it’s just what works for *my* setup.

If you’re looking for polished tools or general solutions, this probably isn’t it. If you’re curious how something was solved locally, it might be useful.

---

## What lives here

Things that typically belong in this repo:

- **KWin / Plasma scripts**  
  Window management tweaks, shortcuts, behavior fixes
- **Small shell scripts**  
  Helpers that don’t justify their own project
- **udev rules / dbus helpers**  
  Hardware or session integration
- **Desktop behavior hacks**  
  Stuff that depends on *how* I use my system

Things that *don’t* belong here:

- Full applications
- Large, reusable libraries
- Anything that wants a real release cycle

---

## Philosophy

- User-local, not system-wide
- Practical over elegant
- Documented just enough to remember *why* it exists
- Safe to break, easy to fix

This repo exists so future-me doesn’t have to rediscover the same solutions again.

---
## Install

No formal install but this repo should be placed:

*~/devel/dotlocal*

From there syslinks can and should be made.


## Notes

Many of these tweaks depend on:

- KDE Plasma / KWin  
- Wayland  
- A specific hardware setup  

They may not make sense elsewhere, and that’s fine.
