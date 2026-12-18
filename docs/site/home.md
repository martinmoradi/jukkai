# Home

**Status:** rebuild in review, related to [#164](https://github.com/martinmoradi/jukkai/issues/164). **URL:** `/`.
**Last reviewed:** 2026-12-18.

## Goal and segment

Show what brings an interior architecture studio and a Galerie together at
Jukkai today. Architecture stays the commercial centre inside
that story ([foundation §5](../strategy/foundation.md#5-center-of-gravity-the-two-layers-and-the-open-ia-seam)),
then each visitor is routed to the page that answers their question. All segments
pass through here; it is mainly the referral visitor who heard a name and searched for it.

**In review ([#179](https://github.com/martinmoradi/jukkai/pull/179)).**
Martin requested a diagonal heading linking the two activities, an introduction,
the studio project carousel, then a Galerie invitation. The magazine experience
moves to the [Galerie page](galerie.md). The studio leads to a phone conversation
through [Contact](contact.md). The Galerie leads to hours and directions.

**Introduction in review.** Martin wants the space after the film to explain
Jukkai in the present tense. The name story and the change from Studio Terrasson
stay on the [Galerie page](galerie.md) for now.

The proposal opens `#esprit` with the line Martin wrote and Crystelle chose
for [Mlle Adèle](../../brand/campaigns/mlle-adele-2026-12/README.md#headline-variants-v08).
Its use here and the [oval seal](../../brand/marks/seal/README.md) are proposals.
Photographs of Le Capri and the Galerie open between the words. Crystelle's name
meets the Galerie portrait from Contact, which widens to show the works around
her. The story places the visitor on either side of the glass at Châteaugiron.

The [studio philosophy](../strategy/foundation.md#11-voice-and-public-french)
leads into a specific decision at
[Belle Époque](../reference/studioterrasson/particulier--belle-epoque/content.md#text-content).
The view through the door gives way to the kitchen and the tiles protecting
the parquet. The photograph crosses onto the studio's dark background.
All the words and photographs are present without motion.

**Studio and Galerie in review.** The studio passage connects home and workplace examples to the choice between
[design and a full mission](architecture/missions.md). The Galerie passage
introduces Crystelle's selection, including artists from the region, and invites
visitors to look, ask about a piece or buy it. The French remains a draft.

**Opening in review.** The title sits in two opposite corners over a film made
from still photographs. Martin wanted to try alternating interior design and
the Galerie throughout the loop. In the opening Martin proposed, sunlight on
the blue banquette at Le Capri (57) leads into a close-up of painted eyes.
Two wider shots then show the kitchen at Belle Époque (11) and the Galerie
in Martin’s November photograph (191939394), cropped above the entrance mat.
The banquette is also the still fallback. Later in the loop, the curved
woodwork at the Rennes tiers-lieu (39) leads into the blue bear. Between
the green ceiling at Le Capri (12) and the red pendant, this cut tries
Martin’s photograph of the puzzle sculpture (201735981). A slow zoom with
very little sideways movement keeps its outline steady against the Galerie.

Depth maps baked with `scripts/film-depth.py` give each photo a moving camera
and a shifting focus. Each shot in `src/data/home-film.ts` pairs a detail in
the photograph with its intended position on screen. As the frame changes
shape or the camera zooms, the crop follows that detail as far as the edges
allow. Both painted eyes sit above the wordmark on wide screens. On narrow
phones the crop favours the eye on the viewer’s right.

The second lines keep the same type size. On wider screens the D of « D’INTÉRIEUR »
sits under the H of « ARCHITECTURE ». The D of « D’ART » sits just inside
the curve of the G in « GALERIE » for optical alignment.
The type scales with the viewport so the lower title shares a baseline with
the byline. On phones up to 540px wide, the byline has its own row. The place
is written as part of the name (« Jukkai by Crystelle Terrasson, à Châteaugiron… »)
because on its own it read as a caption for the project in the picture.
The title stays unlinked. The circular arrow links to the introduction (`#esprit`).
At rest, both rings stay still while a glint of gold runs down the arrow.
On hover or keyboard focus the outer ring opens slightly and the arrow dips.
Both rings stay transparent so the photograph remains visible through them.
Reduced motion keeps the arrow still and moves directly to the introduction.
Reduced motion, data saving,
slow graphics or no WebGL keep the first photo. Shot choices are an agent proposal from the unreviewed tier pass
([#157](https://github.com/martinmoradi/jukkai/issues/157)); the place line is a
draft. AI video could later replace a shot.

**Navigation in review.** The sticky header names both activities on desktop
and uses shorter labels on small screens. The studio leads to the homepage
section until its page exists. The call link stays in place through the Galerie
passage. The header has no background. The logo, without its byline, shows
the negative of what passes behind it; each button carries its own glass, light or
dark to suit the section. Revisit a menu when projects and professional spaces have destinations.

On wide screens without touch input, the preview uses Lenis to ease wheel
scrolling over a longer glide while preserving the distance of each gesture.
GSAP follows that position directly through the collage and horizontal gallery.
Small screens, touch devices and reduced motion keep native scrolling.
When graphics are slow, the film holds its current shot during scrolling
and while the arrow responds to hover or keyboard focus.

On wide screens the collage opens into one project. The sequence advances
automatically while in view, with pause and manual navigation. Reduced motion
keeps it manual. The horizontal artwork passage becomes a vertical edit on
touch screens, small screens and with reduced motion. Martin confirmed the
project photography credits can sit discreetly in the footer.
The draft leaves the FAQ and reviews out pending a useful question or
a verified excerpt. The S/A image choices are provisional
([#157](https://github.com/martinmoradi/jukkai/issues/157)).

## Visitor question

« Qu'est-ce que Jukkai, est-ce bien la Crystelle dont on m'a parlé, et où trouver
ce qui me concerne ? »

## What it must prove

- **Continuity:** visitors who know Crystelle recognise her and see her
  interior architecture practice at work today.
- **The practice is the core:** interior architecture is current, substantial and
  responsible, not an aside next to the art.
- **The Galerie is real and open,** and belongs to the same eye (vision only).
- **There is a clear way forward** to architecture, the Galerie or contact.

## Evidence

- Old-site search visits land mostly on the homepage, and every visible query is
  branded (8 of 54 clicks explained; the rest is unknown):
  [run 8](../research/seo-runs/001-010.md#8-studio-terrasson-gsc--what-already-attracts-search-visits),
  [run 21](../research/seo-runs/021-030.md#21-backlinks--which-relationships-and-old-destinations-merit-preservation).
- Shared-brand and homepage-entry specimens:
  [run 34](../research/seo-runs/031-040.md#34-pigalle-matignon-homepage--how-are-selection-creators-and-advice-connected),
  [run 43](../research/seo-runs/041-050.md#43-le-coup-de-crayon-inventory--what-sits-behind-homepage-search-entry).
- Drafted explanations: [visitor brief §1](../working-notes/website/visitor-content-brief.md#1-what-is-jukkai-and-is-this-the-crystelle-i-know).

## Constraints

- Name weights and the lockup follow [foundation §4](../strategy/foundation.md#4-brand-and-name-architecture);
  the H1 is visible and semantically real ([§5](../strategy/foundation.md#5-center-of-gravity-the-two-layers-and-the-open-ia-seam)).
- 30 ans de métier is Crystelle's career; the studio dates from 2012; Jukkai is new
  in 2026 ([claims canon](../strategy/foundation.md#2-public-claims-canon)).
- Art and architecture together is a vision, never a track record
  ([banned claims](../strategy/foundation.md#10-proof-bank)).

## Open gaps

- Martin reviews the French, photographs, credits and interaction design on the
  preview. See [#164](https://github.com/martinmoradi/jukkai/issues/164) for the broader design study.
- The [Architecture page](architecture/index.md) and project pages come later.
- Call booking remains open. See [Contact](contact.md).
- Review excerpts need exact, source-checked wording from the Google profile
  ([§10](../strategy/foundation.md#10-proof-bank)).
