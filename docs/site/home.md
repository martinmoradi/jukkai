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

This version is the agent's second pass, awaiting Martin's review. Martin found
the first one, split down the middle from end to end, too long and overbearing
for what it said (2026-12-18). He kept the idea of the split and asked for her
values and experience, and for a gentler path from the film to the projects.
`#about` is now written on the Galerie's paper, and the studio's dark ground
only appears where photographs meet on a seam.

It opens with one sentence that says what Jukkai is: Crystelle's studio and
the Galerie she always wanted, at the same address. « Dont elle a toujours
rêvé » comes from the [October Tendances ad](../../brand/campaigns/tendances-2026-10/README.md#exact-copy).

The third pass is the agent's answer to Martin's review of the second
(2026-12-18), and awaits his. He asked for the sentence to start at « Le
studio », found it bland set flush left on plain paper, and showed two
references: a centred sentence with
photographs between its words, and a name set large over an off-centre
portrait with short texts under it. He also found the sentence too close to
the portrait, preferred the Galerie portrait to the ochre one, disliked the
portrait in the middle with her name sliding out from under it, and noted
that the two paragraphs read out of order.

The sentence is now centred under the
[oval seal](../../brand/marks/seal/README.md), which stands where « Jukkai,
c'est » was. The seal is still a proposal. Martin then brought the sentence
up close under the hero, and asked to try a line of continuity because the
paper felt empty (2026-12-18). A first trial, a straight hairline down to the
seal and a rule to both edges of the screen, dressed the page but left him
unconvinced: it cut empty rectangles out of the top of the sheet. He pointed
to the curved hairline that runs down [The Obsidian Assembly](https://obsidianassembly.com/)
as a detail that guides the eye. The second trial is one red thread: it leaves
the foot of the hero under the arrow, passes behind the upright seal, goes
round the sentence and comes down onto the top edge of the portrait. Up to
760px wide, where the sentence fills the screen, it stops at the seal, and on
phones it starts under the arrow on the right. The sentence sits a little
lower to give it room. The red and the route are the agent's proposals,
awaiting Martin's review. A small photograph follows each
thing the sentence names: the coral reception after « Le studio », the blue
bear after « la galerie d'art », and the Galerie room before « à la même
adresse ». They are decorative and carry no claim. Her name then stands
large, with « Terrasson » resting on the top edge of the Galerie portrait
from the [Contact page](contact.md), set to the right. Her two roles sit
beside it, and the two paragraphs follow under the photograph in reading
order, the studio first. The name fades in and the portrait is uncovered
once, without following the scroll position; the photograph then only
drifts a little slower than the page. The ochre portrait is no longer used.

Three convictions follow, as a ruled list. The studio's is the
[philosophy line](../strategy/foundation.md#11-voice-and-public-french), with
the cement tiles drawn around the island at
[Belle Époque](../reference/studioterrasson/particulier--belle-epoque/content.md#text-content)
as its example. The Galerie's is « Ici, on ne chuchote pas », from the printed
ads, with a note that nobody needs to know about art to push the door. The
third is the [vision](../strategy/foundation.md#10-proof-bank) (« Le même œil
dessine les espaces et choisit les œuvres »), and the page shows it instead of
explaining it.

Three pairs are then held in place on screen while the visitor scrolls, on a
ground split for as long as they last. Each sets an interior beside a work
from the Galerie, joined by a colour: the blue of the banquette and of the
painted eyes, the gold of brass pendants and of a chess queen, the red of a
lacquered pendant and of a bulldog. They are the film's own pairs. They
illustrate the vision and make no claim about past projects. The captions name
what is seen, without titles, artists or prices.

The seam then closes on « 30 ans de métier », set large in the studio's ink
and attributed to Crystelle. As the visitor scrolls, the page falls into the
stroke of the zero until its ink fills the screen. That ink is the studio's
ground, and « Le studio » is already in place beneath it. Martin pointed to a
[years badge](https://markovskaia.ru/en/about/) and a
[numeral that leads into projects](https://selemen.liqium.com/index.html) as
references.

All the words and photographs are present without scripts. Reduced motion
shows the three pairs one after the other, then the thirty years, then the
studio. The French is a draft for Crystelle. `magazine/le-capri.webp` and
`magazine/belle-epoque.webp` are no longer used by the homepage introduction.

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
The title stays unlinked. The circular arrow links to the introduction (`#about`).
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
dark to suit the section. Over the pairs each activity's button takes the
tone of its own side, and the buttons change with the ground as the seam
closes and the ink spreads. Revisit a menu when projects and professional spaces have destinations.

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
