# Home design review

Companion to [Home](home.md) for [#179](https://github.com/martinmoradi/jukkai/pull/179)
and the [design study](https://github.com/martinmoradi/jukkai/issues/164).
Martin’s direction for December 18–19, 2026. The French, image selection and
interactions in the preview await his review.

## December 29 preview

Martin requested the Galerie’s letter animation on Home and Réalisations.
The preview keeps each typeface and brings in the four lines around the film,
« Une même passion. Un même regard. », « Le studio », « Ce qui se voit. Et tout le reste. » and
the invitation after the reviews. The trial runs one third faster on Home and Réalisations.
The colour sweep starts after the blue hold, once the italic words have settled.
The introduction’s reading sequence and the circle around « vous » keep their
own timing. Headings settle once. Reduced motion keeps the type still.

In the preview, section links such as `/#missions` remain shareable while
the destination is in view. Leaving it clears the fragment without adding a
history entry. A fresh link lands below the header. Reloading preserves the
reading position across the carousel’s change in height.

The shared Lenis setting gives the wheel and trackpad a little more glide
on Home, Réalisations, Galerie and Contact. The preview targets about 90% of
the same travel in 600 ms. Touch, small screens and reduced motion keep native
scrolling.

### Shared footer study

Martin wants both schedules to stand out and the signature to have room
without taking up a screen on its own. In the [preview](https://github.com/martinmoradi/jukkai/pull/182),
« Le studio » and « La Galerie » lead in Voyage on charcoal. Studio appointments
start on Monday. The Galerie’s public hours start on Wednesday. The two
schedules share the width equally and use the navbar’s centre divider.
On phones they stack with a horizontal rule between them.

The headings link to the studio and Galerie. The shared address, phone and
email sit below the signature. The bottom row includes a [Contact](contact.md)
link. Home and [Réalisations](projets/index.md) keep their expandable photo
credits. When the footer reaches the fixed navigation, the buttons slide away
to keep the schedules clear. Scrolling back or focusing the header restores them.

The brush gesture Martin liked on [Félix Nieto’s site](https://www.felix-nieto.com/)
now sits behind the larger Jukkai signature. Martin’s watercolor experiment
informed the texture. The brush deposits pigment, then the edges spread into
a wash. Both stages were rendered offline and share one image. The stroke
draws as the signature enters. Gold, vermilion, violet and blue travel along
it while it is visible. Reduced motion keeps a still, finished stroke.

## Martin’s direction

- Alternate interiors and the Galerie in the film. Martin proposed the blue
  velvet at Le Capri (57), painted eyes, the Belle Époque kitchen (11) and his
  November Galerie photograph, in that order. Keep the arrow rings transparent
  and still at rest. The visitor watches the film without steering the camera.
- Try a small name-change title with [Selemen](https://selemen.liqium.com/index.html)
  hairlines. Centre the introduction on charcoal. Light the words and photographs
  once, preserving progress when visitors scroll back.
- On paper, give the portrait and prose room. Move the whole portrait with
  its crop fixed. Keep the everyday detail, introduce Laura in the studio
  passage and retain the Laura and Rio pairing. Use legible, full-ink Frama for
  natural paragraphs and reserve Hatton for statements. Apple was Martin’s
  reference for body text weight and size.
- Let the two prints echo each other without an eye illustration. Martin
  suggested a dialogue between passion and regard. Let blue velvet and painted
  eyes come fully into view before cycling automatically through gold, red and
  blue. Sweep the colour across both words from left to right. Visitors can
  keep scrolling without choosing a colour.
- Try the [career badge](https://markovskaia.ru/en/about/) alongside the end
  of the studio story. Keep the [zoom through the numeral](https://selemen.liqium.com/index.html)
  and give the whole project collage time to register before it opens.
- Reuse the film’s Belle Époque kitchen in the carousel and the carousel’s
  corner radius across the photographs. Project credits can sit in the footer.
- Pause for the circled invitation only on the first downward pass, before
  the light background appears. Keep the whole arch, the Réalisations link
  and the invitation together where they fit. Release on reverse scroll and
  keep the circle drawn.

Martin’s references for writing as the visitor scrolls were [Kononenko Group](https://kononenkogroup.com/),
[Ronn Square](https://ronnsquare.fr/) and [Normal is Boring](https://normalisboring.es/).
He pointed to [Félix Nieto](https://www.felix-nieto.com/about) for explaining the work process.

## Preview choices and sources

- The place line belongs with the byline so it cannot be mistaken for a project
  caption. The arrow leads to `#about`. The [oval seal](../../brand/marks/seal/README.md)
  sits between the names. The introduction echoes the [October Tendances ad](../../brand/campaigns/tendances-2026-10/README.md#exact-copy).
- The [film edit](../../apps/marketing/src/data/home-film.ts), [film photographs](../../apps/marketing/src/assets/film/manifest.json)
  and [studio photographs](../../apps/marketing/src/assets/studio/manifest.json)
  document the current selection. The [image tiers](https://github.com/martinmoradi/jukkai/issues/157)
  remain provisional. Reduced motion keeps the opening still, blue pair, full
  introduction and badge, with manual carousel controls and no pause.
- The caption opens the visit for the current photograph. In this trial, its
  letters lift in sequence and a small arrow appears on hover or keyboard focus.
  Screens without hover keep the arrow. The round carousel controls, project
  cards, visit cue and viewer share the rising fill. The selected photograph
  expands into the visit, with an interior detail lifting to reveal the room.
  The link below the carousel still leads to all Réalisations.
  In the new study, « Et chez vous ? »
  invites visitors to talk through a possible change before deciding.
  With motion enabled and at least 800 × 540 CSS pixels available, the
  collage opens and the light page rises over the pinned arch and invitation.
  Short windows show more of the photo and tighten the spacing around both links.
  The first downward wheel or trackpad pass pauses while the circle draws.
  Touch scrolling stays native, with an earlier circle on touch-only devices.
  Smaller windows keep the single-image carousel and invitation in page flow.
- In the December 29 copy pass following Crystelle’s review, Laura appears
  by first name. Home and the professional FAQ share the project examples.
  The studio speaks as « nous » when explaining its work.
- « Pourquoi faire appel à une architecte d’intérieur ? » places three
  situations side by side. The [couple whose children have left](../research/discovery-transcript.md)
  might stay or sell. The restaurant tests the space between occupied tables.
  The blues of the [Cesson-Sévigné crèche](../reference/studioterrasson/professionnel--bleu-de-prusse/content.md)
  illustrate how a space can feel. This introduces Crystelle’s
  [neuroarchitecture training](../strategy/foundation.md#10-proof-bank)
  without promising a psychological outcome. A slimmer inset uses the
  carousel’s charcoal and fine lines to introduce the reader’s own question.
  Its outer edges follow the columns above, including on small screens.
  The mission letter and insurance sit above the call.
- The four steps use the carousel’s double ring as a faint, oversized number
  behind each heading. The sequence opens directly on the first photograph
  with a heading for screen readers. Each step uses a detail from a different
  project. These and the kitchen photograph keep descriptive alt text and
  credit metadata without visible captions.
  The [Belle Époque kitchen](../reference/studioterrasson/particulier--belle-epoque/content.md)
  returns from another angle (19). The studio describes the six-metre island
  and the tiles protecting the oak. The preview uses the thickness of the
  adhesive to explain how two floors meet, as an illustration of planning
  rather than a record of that installation. Fees have their own FAQ entry.
- Two Google reviews replace the Houzz selection in the preview. E. M.
  describes staying involved in decisions and P. M. recalls returning for a
  second project. At `/#temoignages`, the names and projects
  lead into the quotes on two adjoining paper tones. The initials in small
  arches are a proposed alternative to the portraits in Martin’s reference.
  Only the quotes and their attributions sit on coloured panels.
  The closing invitation pairs a fresh look at familiar spaces with Crystelle’s
  career, before practical questions.
- In this preview, the examples, process, kitchen and closing share spacing
  for paragraphs, headings and chapters. The kitchen photograph can grow
  independently of the gap between the heading and its explanation.
  [Source checks and Martin’s review](home.md#open-gaps) are tracked on Home.
