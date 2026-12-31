# Contact

**Status:** live, redesign in [review](https://github.com/martinmoradi/jukkai/pull/185).
**URL:** `/contact/`. **Last reviewed:** 2026-12-31.

## Goal and segment

Martin wants one destination for a first studio conversation and a Galerie
visit. Visitors should be able to act without reading the story of Jukkai or
choosing a tab. A contact remains the site's conversion
([foundation §3](../strategy/foundation.md#3-website-jobs)).

## Visitor question

« Qui appeler pour mon projet ? Quand et comment venir à la Galerie ? »

## What it must prove

- `#appel` gives project clients the studio’s working days and appointment
  policy, a direct call and an email option for suggesting a time. Martin
  wants the studio to speak as « nous » throughout this section.
- `#galerie` gives visitors the [opening hours](../../apps/marketing/src/components/Hours.astro),
  address, directions and a way to ask about another day. The footer address
  links here. The [Galerie](galerie.md) keeps its own visit shortcut.
- The preview pairs the blue velvet and painted eyes from [Home](home-design.md).
  The schedules sit side by side or stack on phones. Contact keeps the
  signature and navigation without repeating both schedules in the footer.
  Martin reviews the composition and French on the preview.

## Evidence

- [Lead behaviour](../strategy/foundation.md#1-the-business-in-facts),
  [studio and Galerie hours](../operations/current-delivery.md), and
  [contact details](../../apps/marketing/src/data/crystelle.ts).
- Local discovery in [run 8](../research/seo-runs/001-010.md#8-studio-terrasson-gsc--what-already-attracts-search-visits),
  [runs 19–20](../research/seo-runs/011-020.md#19-maps-competitors--what-does-the-indexed-local-landscape-contain)
  and [runs 45–46](../research/seo-runs/041-050.md#45-châteaugiron-architecture-discovery--how-should-the-current-place-enter-the-site).

## Constraints

- Keep phone and email visible and usable without scripts. Never force a
  channel for analytics ([ADR-0006](../adr/0006-cookieless-first-party-analytics.md)).
- Martin’s [free introduction](https://github.com/martinmoradi/jukkai/pull/181)
  means a phone call. A first visit at the client’s home depends on the
  project ([Home](home.md), [foundation §7](../strategy/foundation.md#7-offer-architecture)).
- Preserve the printed [contact card](../operations/crystelle-contact-card.md).

## Open gaps

- **Calendly, deferred by Martin.** Once he has access to the right accounts,
  confirm the organiser, connected calendar and first-call event link. The
  proposed placement is in the studio section, replacing the email scheduling
  instruction with a booking action above the direct phone and email links.
  Keep `#appel` stable. Check availability and the confirmation email before
  enabling it. This preview loads no scheduler.
- [#146](https://github.com/martinmoradi/jukkai/issues/146) covers the steps
  after the first call and when a visit makes sense. Travel by mission
  remains open.
