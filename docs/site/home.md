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

**Introduction in review.** Martin asked to try a small « Studio Terrasson
devient Jukkai » title above the explanation of Jukkai (2026-12-18).
The [old site's search data](../research/seo-runs/001-010.md#8-studio-terrasson-gsc--what-already-attracts-search-visits)
supports helping returning visitors recognise the name. The wording and
placement are proposals for the [transition period](../strategy/foundation.md#4-brand-and-name-architecture).
The fuller story stays on the [Galerie page](galerie.md).

In this trial the film gives way to charcoal. The small title sits closer
to the film, with the [oval seal](../../brand/marks/seal/README.md) upright
in white between the two names. It shares the arrow’s vertical axis
where the arrow is centred. On phones the arrow stays beside the byline.
Martin asked for hairlines around the title that draw as the visitor scrolls,
like those on [Selemen](https://selemen.liqium.com/index.html) (2026-12-18).
One rises from the seal towards the arrow while two run from the names to the
margins. They draw together once, in a second, when the title is 150px inside
the screen. On phones a single rule opens from its centre below the title.
The layout is the agent's proposal, awaiting Martin's review. An earlier rule
beside the seal, on paper, had left him unconvinced.
The title stays lit while the centred introduction brightens once per page
load. Each word and photograph stays lit as the visitor scrolls back up.
Scrolling down resumes the reveal where it left off.
Martin chose a close-up of the banquette’s blue velvet to echo
the painted eyes beside the Galerie. The coral reception stays in the
project carousel, where it reads as a client’s space.
Only « rêvé » is italic. « Dont elle a toujours rêvé »
comes from the [October Tendances ad](../../brand/campaigns/tendances-2026-10/README.md#exact-copy).
« À la même adresse. » closes on its own line after a small gap. The full text is lit
on arrival at `#about`, with reduced motion or without scripts.

**Portrait and colours trial (2026-12-18).** The portrait starts as far
below the sentence as the sentence sits from the hero, keeping the space
Martin chose. He liked the overlap and asked for parallax. He then found
the text beside the portrait generic and the portrait boxed in, and the
dark half behind the pairs odd once it no longer moved.

**One seam (agent's proposal, awaiting Martin's review).** Below the
sentence the page opens along its centre line, the one the header's
separator and the seal's hairline already draw. The studio's charcoal
continues on the left and the Galerie's paper begins on the right. This
split ground now runs from the portrait to the end of the pairs, so the
charcoal no longer returns as a separate block.

The [Galerie portrait](contact.md) sits across the seam: Crystelle on the
studio's side, the works on the Galerie's. It is one photograph in two
halves. As it scrolls in, her half rises and the works come down until
they lock into one picture near the middle of the screen. The paper rises
behind it faster than the page and stops below her face, where the
charcoal used to end. The photograph still drifts slightly inside its frame.

Her name and roles sit under the portrait on the studio's side. On the
Galerie's side, « Mes couleurs sont le bleu, le violet et l’indigo » is
Crystelle's line from the
[Studio Terrasson homepage](../reference/studioterrasson/home/content.md#L89),
with each colour set in its own tint. Using her line here is a proposal.
The sentence connecting Le Capri to the painted eyes is gone: the captions
of the blue pair already say it. Martin wants the numbered convictions
removed, with their ideas revisited near the relevant subjects.

Martin asked for a shorter passage through the paired photographs, without
holding the scroll. The blue banquette and the painted eyes from the
introduction open out of the seam as they scroll in. Visitors can choose
gold (brass pendants and a chess queen) or red (a lacquered pendant and a
bulldog) in the same space. Choosing a colour brings back the crossing
Martin liked: the interior rises as the work comes down, and the colour
word changes behind « le même ». It plays once per choice and never holds
the page. The pairs suggest how Crystelle sees interiors and art, without
claiming that the works featured in those projects. Her line names blue,
violet and indigo while the pairs show blue, gold and red: an open point.

A separate passage opens on « 30 ans de métier », set large in the studio's ink
and attributed to Crystelle. As the visitor scrolls, the page falls into the
stroke of the zero until its ink fills the screen. That ink is the studio's
ground, and « Le studio » is already in place beneath it. Martin pointed to a
[years badge](https://markovskaia.ru/en/about/) and a
[numeral that leads into projects](https://selemen.liqium.com/index.html) as
references.

The colour choices work without scripts and with reduced motion. In both
cases the portrait is whole and still, the pairs change at once, and the
thirty years lead into the studio without a zoom. The French is a draft for Crystelle. `magazine/le-capri.webp` and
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
dark to suit the section. From the portrait to the end of the pairs each
activity's button takes the tone of its own side. Both return to paper
below the photographs and change together as the zero fills the screen. Revisit a menu when projects and professional spaces have destinations.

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
