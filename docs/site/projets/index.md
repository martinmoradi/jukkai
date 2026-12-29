# Projets

**Status:** Architecture d’intérieur collection and individual visits in [preview](https://github.com/martinmoradi/jukkai/pull/181). Martin requested a project-led destination on 29 December. The edit, copy and interactions await review.
**URLs:** `/projets/` and `/projets/<descriptive-slug>/`.
**Last reviewed:** 2026-12-29.

## Goal and segment

Show that Crystelle's eye appeals and that her work answers situations like the
visitor's. Jukkai shows its curated past projects itself. Ambitious projects
attract the ceiling segment; a deliberate share of residential work keeps
mid-budget missions welcome. The header, homepage carousel and footer lead to the same collection.
Each visit links to the first call, its place in the index and the next project.
[Studio missions](../architecture/index.md) remain on Home.

## Two formats, one URL (Martin, 2026-10-08)

1. **Réalisation, now:** verified facts, strong images, a short text and links.
   It is honest about what we know and indexable through its descriptive title.
2. **Récit, later:** a session with Crystelle grows the same page into a case
   study answering one visitor question. [Le Capri](le-capri.md) is the first.

A réalisation is full or short; a project can also appear only as a Proof Mention
on another page (Martin, 2026-10-13; terms in `GLOSSARY.md`).

## Visitor question

« Son travail me plaît-il, et a-t-elle déjà résolu une situation comme la mienne ? »

## Rules (Martin, 2026-10-08)

- **Titles:** the H1 says what the project is. A creative name survives only as an
  eyebrow, and only when it names something real (a period, an object, a design
  move). Titles never identify a private client: the old names existed for that.
- **Images by role,** not projects by tier: _hero_ (clean, at least 2400 px),
  _gallery_ (at least 1300 px, straight, uncluttered), _detail_ and _astuce_ (small,
  any sharp image of a strong design). Revisit as masters turn up.
- **Tiers and feeling (Martin, 2026-10-13):** images are graded S to D on the tier
  list ([#157](https://github.com/martinmoradi/jukkai/issues/157)). A project page opens with an Editorial Image, then shows the space
  through Documentary Images; never a clinical gallery of whole rooms.
- **Masters first (Martin, 2026-10-11):** draft each réalisation from its project's
  whole master batch ([project masters](../../../media/README.md#project-masters)),
  not by porting the old page. The old page's image choices, captions and texts are
  reference, not truth. Crystelle reviews the draft on a preview page.
- **Image rights (Martin, 2026-10-11):** Crystelle holds usage rights for every
  image in the project master batches. Credits still apply.
- **Watermarked old-site images** remain a fallback only for a project without
  masters.
- **Years** are always recorded, and shown only where they serve: recent work,
  repeat clients, any figure.
- **The index is curated** and leads with the best work; recency is one factor
  among others (Martin, 2026-10-11, revising « a recent project leading »). No
  particulier / professionnel split.
- **3D renders,** once Crystelle supplies them, may sit beside photos, labelled.
- Old captions are sources: their « astuces » become problem-led material, not text.

## December preview, proposed edit

The [collection](../../../apps/marketing/src/data/realisations.ts) holds the order,
photo pairings and descriptive slugs. The [export manifest](../../../apps/marketing/src/assets/projets/manifest.json)
connects new photographs to the [masters](../../../media/README.md#project-masters) by checksum.
This pass uses the tier notes and contact sheets. The board's export directory was empty.

- Longer visits cover Le Capri (including the cabaret), the glass extension,
  the university tiers-lieu, the néo-bretonne kitchen, La Marébaudière,
  SECIB (two addresses) and the house with the billiard room.
  Following Crystelle’s correction, the Rennes visit calls the space around
  the tree and swings a « tiers-lieu ».
- Short visits cover Bakelite, the blue entrance, the steel and oak stair,
  the study rooms, the micro-crèche and the house with the blue staircase.
- The Hatton title uses the Galerie’s letter entrance after the page transition.
  The current trial brings it to rest in about 1.46 seconds, matching Home.
  A direct link to a project in the collection keeps the heading still.
- The proposed opening pairs the restaurant and kitchen with a sentence about
  a favourite seat. Photos open by default. A single Index control offers a
  shorter path by project name, particularly on a phone. Martin is weighing
  its value. Hover or keyboard focus plays two shots with the homepage camera.
  The last project leads back to the first. The [shared footer](../home-design.md#shared-footer-study)
  stays reachable, with photo credits for the collection.
- In the proposed transition, the photograph visible at the click opens into
  the visit. A detail lifts to reveal the room. The cover then settles so the
  visitor can read at their own pace. On wide screens, vertical photographs
  leave the title beside the image. Photos, Index and « Projet suivant » share
  this entrance. Reduced motion keeps the links direct. Browser Back can
  reverse the move when the browser restores the previous page from memory.
- Martin wants the closing question to take visitors from the finished
  spaces to their own project. In this trial, the type holds briefly, then
  the invitation to an [introductory call](../contact.md) follows in the flow
  of the page. Both the collection and individual visits omit the missions
  link here. Short windows, reduced motion and script-free visits show the
  full message immediately. The wording and timing await review.
- The collection and visits share the homepage wheel and trackpad timing with
  Galerie and Contact. Touch scrolling stays native, as does scrolling with
  reduced motion or in windows smaller than 800 × 540 CSS pixels. Opening a
  photograph stops the page underneath.

## Evidence

- Pages, credits, originals, quality tiers and conflicting facts:
  [carry-over inventory](../../research/carry-over-proof.md), §§4–5 in particular.
- Project pages rank for problem queries:
  [run 35](../../research/seo-runs/031-040.md#35-cktfc-ranking-footprint--which-pages-connect-service-project-and-explanatory-discovery),
  [run 38](../../research/seo-runs/031-040.md#38-older-house-renovation-serp--how-do-guidance-and-visual-projects-connect-to-professional-help),
  [run 28](../../research/seo-runs/021-030.md#28-kitchen-renovation--can-problem-wording-reach-a-local-design-prospect).

## Open gaps

- Martin and Crystelle review the selection and credits ([#157](https://github.com/martinmoradi/jukkai/issues/157)).
  No named photographer in the records for the blue entrance or either staircase
  project. The preview identifies the studio archive as the source.
- The builder's house stays out pending confirmation of the studio's role.
  School identity and dates of delivery are left out where the sources differ
  or only date a photo shoot.
- Facts per project: year, commune, scope, mission depth. Martin has warned
  Crystelle he will ask; drafts go ahead with what is known (Martin, 2026-10-11).
- Each project's visitor question: found in later récit sessions.
