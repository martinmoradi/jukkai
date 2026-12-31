// @vitest-environment node

import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { JSDOM } from 'jsdom';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  CRYSTELLE,
  CRYSTELLE_CONTACT_PATH,
  CRYSTELLE_VCARD_PATH,
} from '#/data/crystelle';
import { CRYSTELLE_VCARD } from '#/data/crystelle-vcard';
import { homeReviews } from '#/data/home-reviews';

/**
 * The published artefacts, not the source that produces them. Redirect rules,
 * headers, sitemap membership and bundled styles only exist after a build, so
 * asserting on the source instead would prove nothing about what deploys.
 */
let outDir: string;
let projectPaths: string[];

async function published(path: string) {
  return readFile(join(outDir, path), 'utf8');
}

function clean(element: Element) {
  return element.textContent.replace(/\s+/g, ' ').trim();
}

function expectGalleryHours(container: Element) {
  const hours = container.querySelector('dl')!;
  expect(
    [...hours.children].map((row) => [...row.children].map(clean)),
  ).toEqual([
    ['Mercredi', '14 h – 18 h'],
    ['Du jeudi au samedi', '10 h 30 – 12 h 30', '14 h – 18 h'],
    ['Les autres jours', 'Sur rendez-vous'],
  ]);
  expect(
    hours.querySelector('a[href^="mailto:ct@jukkai.fr?subject=Visite"]'),
  ).not.toBeNull();
}

function expectProjectInvitation(main: Element) {
  const section = main.querySelector('[data-project-invitation]')!;
  expect(clean(section.querySelector('h2')!)).toBe(
    'Notre plus beau projet n’est peut-être pas encore ici. Et si c’était le vôtre ?',
  );
  expect(clean(section.querySelector('p')!)).toContain('Crystelle');
  expect(section.querySelector('p + a[href="/contact/#appel"]')).not.toBeNull();
  expect(main.querySelector('a[href="/#missions"]')).toBeNull();
}

async function exists(path: string) {
  return stat(join(outDir, path)).then(
    () => true,
    () => false,
  );
}

beforeAll(async () => {
  const buildCache = join(process.cwd(), '.astro', 'test-builds');
  await mkdir(buildCache, { recursive: true });
  outDir = join(
    await mkdtemp(join(buildCache, 'jukkai-marketing-build-')),
    'dist',
  );

  await promisify(execFile)('bunx', ['astro', 'build', '--outDir', outDir], {
    cwd: process.cwd(),
  });
  const portfolio = new JSDOM(await published('projets/index.html'));
  projectPaths = [
    ...portfolio.window.document.querySelectorAll('main article a'),
  ].map((link) => link.getAttribute('href')!);
  portfolio.window.close();
}, 120_000);

afterAll(async () => {
  await rm(join(outDir, '..'), { force: true, recursive: true });
});

describe('published site', () => {
  it('welcomes walk-in visitors and shows the Galerie beside the studio', async () => {
    const page = new JSDOM(await published('galerie/index.html'));
    const document = page.window.document;
    const introduction = document.querySelector('#esprit')!;
    expect(
      document.querySelector('[data-film-cue]')?.getAttribute('href'),
    ).toBe('#esprit');
    expect(clean(introduction)).toContain(
      'sans rendez‑vous aux heures d’ouverture',
    );
    expect(introduction.querySelector('a[href="#ouverture"]')).not.toBeNull();
    expect(
      [...introduction.querySelectorAll('figure img')].map((img) =>
        img.getAttribute('alt'),
      ),
    ).toEqual([
      expect.stringContaining('verrière'),
      expect.stringContaining('pièce de puzzle'),
    ]);
    expect(
      document.querySelector('#architecture a')?.getAttribute('href'),
    ).toBe('/projets/');
    expect(document.body.textContent).not.toContain(
      'Studio Terrasson devient Jukkai',
    );
    const opening = document.querySelector('#ouverture')!;
    expectGalleryHours(opening);
    expect(
      opening.querySelector('[data-maps-link]')?.getAttribute('href'),
    ).toContain(encodeURIComponent(CRYSTELLE.address.street));
    expect(clean(document.querySelector('h1')!)).toBe('La Galerie');
    expect(document.body.textContent).not.toContain(
      'Un nouveau chapitre s’ouvre',
    );
    expect(
      document.querySelector('[data-art-hero-image]')?.getAttribute('alt'),
    ).toContain('Yoann Bonneville');
    expect(document.querySelector('#architecture')?.textContent).toContain(
      'Laura',
    );
    expect(
      document.querySelector('a[href="https://www.studioterrasson.fr/"]'),
    ).toBeNull();
    expect(document.querySelector('main')?.textContent).not.toMatch(
      /anciennement|a remplacé/i,
    );
    page.window.close();
  });

  it.each([
    'index.html',
    'projets/index.html',
    'galerie/index.html',
    'contact/index.html',
  ])('describes one factual public identity in %s', async (file) => {
    const page = new JSDOM(await published(file));
    const scripts = page.window.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(1);
    const data = JSON.parse(scripts[0].textContent);
    const organizations = data['@graph'].filter(
      (node: { '@type': string }) => node['@type'] === 'Organization',
    );
    expect(organizations).toHaveLength(1);
    expect(organizations[0]).toMatchObject({
      name: 'Jukkai by Crystelle Terrasson',
      url: 'https://jukkai.fr/',
      telephone: CRYSTELLE.phoneTel,
      email: CRYSTELLE.email,
      address: {
        streetAddress: CRYSTELLE.address.street,
        addressLocality: CRYSTELLE.address.locality,
      },
      founder: { name: 'Crystelle Terrasson' },
    });
    expect(organizations[0]).not.toHaveProperty('sameAs');
    expect(organizations[0]).not.toHaveProperty('openingHours');
    expect(organizations[0]).not.toHaveProperty('legalName');
    page.window.close();
  });

  it('ships responsive artwork frames with a static opening and optional playback', async () => {
    const page = new JSDOM(await published('galerie/index.html'));
    const document = page.window.document;
    const hero = document.querySelector('[data-artwork-hero]')!;
    expect(hero.querySelector('video')).toBeNull();
    const frames = hero.querySelectorAll('[data-hero-frame]');
    expect(frames).toHaveLength(10);
    expect(
      hero.querySelectorAll('[data-hero-frame][data-active]'),
    ).toHaveLength(1);
    const first = frames[0].querySelector('img')!;
    expect(first.getAttribute('loading')).toBe('eager');
    expect(first.getAttribute('fetchpriority')).toBe('high');
    expect(first.getAttribute('src')).toBeTruthy();
    for (const [index, frame] of [...frames].entries()) {
      const image = frame.querySelector('img')!;
      const paths = image
        .getAttribute('data-srcset')!
        .split(', ')
        .map((candidate) => candidate.split(' ')[0]);
      expect(paths).toHaveLength(4);
      for (const path of paths) {
        expect(path).toMatch(/^\/_astro\/.+\.webp$/);
        expect(await exists(path.slice(1))).toBe(true);
      }
      expect(image.hasAttribute('src')).toBe(index === 0);
      expect(image.hasAttribute('srcset')).toBe(index === 0);
    }
    expect(hero.querySelector('[data-hero-pause]')).toBeNull();
    expect(document.querySelectorAll('[data-spiral-art]')).toHaveLength(5);
    expect(
      document
        .querySelector('[data-spiral-orbit]:last-child img')
        ?.getAttribute('alt'),
    ).toContain('Yoann Bonneville');
    page.window.close();
  });

  it('lets visitors revisit and enquire about each painting from the spiral without scripts', async () => {
    const page = new JSDOM(await published('galerie/index.html'));
    const document = page.window.document;
    const spiral = [...document.querySelectorAll('[data-spiral-art]')];
    const choices = [
      ...document.querySelectorAll<HTMLInputElement>('input[name="oeuvre"]'),
    ];
    expect(choices).toHaveLength(5);
    expect(choices.filter((choice) => choice.checked)).toEqual([choices[0]]);
    const subjects = new Set<string>();
    for (const [index, choice] of choices.entries()) {
      expect(choice.type).toBe('radio');
      const work = document.getElementById(
        choice.getAttribute('aria-controls')!,
      )!;
      expect(choice.closest('label')!.nextElementSibling).toBe(work);
      expect(work.querySelector('a[data-artwork]')?.getAttribute('href')).toBe(
        spiral[index].getAttribute('href'),
      );
      const email = new URL(
        work.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!.href,
      );
      expect(email.pathname).toBe(CRYSTELLE.email);
      const subject = email.searchParams.get('subject')!;
      expect(subject).toContain(choice.getAttribute('aria-label'));
      subjects.add(subject);
    }
    expect(subjects.size).toBe(5);
    page.window.close();
  });

  it('offers the full artwork images even when scripts are unavailable', async () => {
    const page = new JSDOM(await published('galerie/index.html'));
    const links = page.window.document.querySelectorAll('a[data-artwork]');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const href = link.getAttribute('href')!;
      expect(href).toMatch(/^\/_astro\/.+\.webp$/);
      expect(await exists(href.slice(1))).toBe(true);
    }
    page.window.close();
  });

  it('publishes the editorial pages in the public sitemap', async () => {
    const xml = await published('sitemap-0.xml');
    const sitemap = new JSDOM(xml, { contentType: 'text/xml' });
    const urls = [...sitemap.window.document.querySelectorAll('loc')].map(
      (node) => node.textContent,
    );
    expect(urls.sort()).toEqual([
      'https://jukkai.fr/',
      'https://jukkai.fr/contact/',
      'https://jukkai.fr/galerie/',
      'https://jukkai.fr/projets/',
      ...projectPaths.map((path) => 'https://jukkai.fr' + path).sort(),
    ]);
    sitemap.window.close();
  });

  it.each([
    ['index.html', 'https://jukkai.fr/'],
    ['projets/index.html', 'https://jukkai.fr/projets/'],
    ['galerie/index.html', 'https://jukkai.fr/galerie/'],
    ['contact/index.html', 'https://jukkai.fr/contact/'],
  ])(
    'makes %s discoverable and usable without client rendering',
    async (file, canonical) => {
      const html = await published(file);
      const page = new JSDOM(html);
      const document = page.window.document;

      expect(document.documentElement.lang).toBe('fr');
      expect(document.querySelectorAll('h1')).toHaveLength(1);
      expect(document.querySelector('h1')?.textContent?.trim()).toBeTruthy();
      expect(
        document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ).toBe(canonical);
      expect(
        document
          .querySelector('meta[name="robots"]')
          ?.getAttribute('content') ?? '',
      ).not.toContain('noindex');
      expect(document.title).toContain('Jukkai by Crystelle Terrasson');
      expect(
        document
          .querySelector('meta[property="og:image"]')
          ?.getAttribute('content'),
      ).toMatch(/^https:\/\/jukkai\.fr\/_astro\//);
      expect(
        document.querySelector('link[href="/fonts/generated/fonts.css"]'),
      ).not.toBeNull();
      expect(html).not.toMatch(/octobre 2026|Bientôt, les portes/i);
      const footer = document.querySelector('footer')!;
      for (const href of [
        CRYSTELLE.instagram.url,
        '/projets/',
        file === 'galerie/index.html' ? '/contact/' : '/galerie/',
        '#contenu',
      ]) {
        expect(footer.querySelector(`a[href="${href}"]`)).not.toBeNull();
      }

      for (const image of document.querySelectorAll('img')) {
        expect(image.hasAttribute('alt')).toBe(true);
      }
      expect(html).not.toContain('fonts.martinmoradi.com');
      expect(html).not.toContain('Corbel');
      page.window.close();
    },
  );

  it('puts directions, direct contact and a single schedule together on Galerie', async () => {
    const page = new JSDOM(await published('galerie/index.html'));
    const document = page.window.document;
    const visit = document.querySelector('#ouverture')!;
    expect(document.querySelector('footer dl, footer address')).toBeNull();
    expect(clean(visit.querySelector('address')!)).toContain(
      CRYSTELLE.address.street,
    );
    expect(
      visit.querySelector(`a[href="tel:${CRYSTELLE.phoneTel}"]`),
    ).not.toBeNull();
    expect(
      visit.querySelector(`a[href="mailto:${CRYSTELLE.email}"]`),
    ).not.toBeNull();
    expect(clean(document.querySelector('main')!)).toContain(
      'acheter une œuvre à la Galerie',
    );
    const artist = document.querySelector<HTMLAnchorElement>(
      'a[href*="?subject=Pr%"]',
    )!;
    expect(decodeURIComponent(artist.href)).toBe(
      `mailto:${CRYSTELLE.email}?subject=Présenter mon travail à la Galerie`,
    );
    page.window.close();
  });

  it.each(['index.html', 'projets/index.html'])(
    'separates the two schedules and links to both contact paths in the footer of %s',
    async (file) => {
      const page = new JSDOM(await published(file));
      const footer = page.window.document.querySelector('footer')!;
      const [studio, gallery] = footer.querySelectorAll(
        ':scope > dl > div > dt',
      );
      expect(clean(studio)).toBe('Le studio');
      const appointments = clean(studio.nextElementSibling!);
      expect(appointments).toContain('Du lundi au vendredi');
      expect(appointments).toContain('Sur rendez-vous');
      expect(appointments).not.toContain('Mercredi');
      expect(clean(gallery)).toBe('La Galerie');
      expectGalleryHours(gallery.nextElementSibling!);
      expect(clean(footer.querySelector('a[href="/contact/#appel"]')!)).toBe(
        'Contact',
      );
      expect(
        footer.querySelector('address a[href="/contact/#galerie"]'),
      ).not.toBeNull();
      for (const href of [
        'tel:+33662728799',
        'mailto:ct@jukkai.fr',
        '/#architecture',
      ]) {
        expect(footer.querySelector(`a[href="${href}"]`)).not.toBeNull();
      }
      page.window.close();
    },
  );

  it('offers a direct first call and email alongside Galerie access on Contact', async () => {
    const page = new JSDOM(await published('contact/index.html'));
    const document = page.window.document;
    const studio = document.querySelector('main #appel')!;
    const gallery = document.querySelector('main #galerie')!;
    expect(clean(studio.querySelector('h2')!)).toBe('Le studio');
    expect(clean(studio)).toContain('Du lundi au vendredi');
    expect(clean(studio)).toContain('Sur rendez-vous');
    expect(clean(studio)).toContain('Le premier appel est gratuit');
    expect(clean(studio)).toContain('Nous appeler');
    expect(clean(studio)).toContain('Nous écrire');
    expect(
      clean(studio.querySelector('a[href="tel:+33662728799"]')!),
    ).toContain(CRYSTELLE.phoneDisplay);
    expect(
      clean(studio.querySelector('a[href="mailto:ct@jukkai.fr"]')!),
    ).toContain(CRYSTELLE.email);

    expect(clean(gallery.querySelector('h2')!)).toBe('La Galerie');
    expectGalleryHours(gallery);
    const address = clean(gallery.querySelector('address')!);
    const directions = gallery.querySelector('[data-maps-link]')!;
    for (const part of [
      CRYSTELLE.address.street,
      CRYSTELLE.address.postalCode,
      CRYSTELLE.address.locality,
    ]) {
      expect(address).toContain(part);
      for (const attribute of ['href', 'data-apple-maps-url']) {
        expect(directions.getAttribute(attribute)).toContain(
          encodeURIComponent(part),
        );
      }
    }
    expect(document.querySelector('footer > dl, footer address')).toBeNull();
    expect(clean(document.querySelector('footer details')!)).toContain(
      'Julie Brichet',
    );
    page.window.close();
  });

  it.each(['index.html', 'projets/index.html'])(
    'preserves both studio names in the description of %s during the transition',
    async (file) => {
      const page = new JSDOM(await published(file));
      const head = page.window.document.head;
      const description = head
        .querySelector('meta[name="description"]')
        ?.getAttribute('content');
      expect(description).toContain('Jukkai by Crystelle Terrasson');
      expect(description).toContain('anciennement Studio Crystelle Terrasson');
      expect(
        head
          .querySelector('meta[property="og:description"]')
          ?.getAttribute('content'),
      ).toBe(description);
      page.window.close();
    },
  );

  it.each([
    ['index.html', ['Architecture', 'd’intérieur', '& Galerie', 'd’art']],
    ['projets/index.html', ['Réalisations']],
    ['galerie/index.html', ['La', 'Galerie']],
  ] as const)(
    'publishes the full title before the letter animation on %s',
    async (file, lines) => {
      const page = new JSDOM(await published(file));
      const title = page.window.document.querySelector(
        'h1[data-voyage-heading="intro"]',
      )!;
      expect(
        [...title.querySelectorAll('[data-voyage-line]')].map(clean),
      ).toEqual(lines);
      expect(title.hasAttribute('hidden')).toBe(false);
      page.window.close();
    },
  );

  it('routes both sides of the homepage without requiring motion or a booking widget', async () => {
    const page = new JSDOM(await published('index.html'));
    const document = page.window.document;
    expect(clean(document.querySelector('h1')!)).toBe(
      'Architecture d’intérieur & Galerie d’art',
    );
    const cue = document.querySelector('[data-home-film] a[href="#about"]')!;
    expect(cue.getAttribute('aria-label')).toBe('Découvrir Jukkai');
    const introduction = document.querySelector(cue.getAttribute('href')!)!;
    expect(introduction.getAttribute('tabindex')).toBe('-1');
    const text = clean(introduction);
    expect(text).toContain('Crystelle Terrasson');
    expect(text).toContain('studio d’architecture intérieure');
    expect(text).toContain('galerie d’art');
    expect(text.match(/Studio Terrasson/g)).toHaveLength(1);
    const slides = document.querySelectorAll('#architecture [data-slide]');
    expect(slides).toHaveLength(7);
    const destinations = Array.from(slides, (slide) =>
      slide.querySelector('figcaption a')!.getAttribute('href'),
    );
    expect(new Set(destinations).size).toBe(slides.length);
    for (const href of destinations) expect(projectPaths).toContain(href);
    const visit = document.querySelector('[data-visit]')!;
    expect(visit.getAttribute('href')).toBe(destinations[0]);
    expect(visit.querySelector('[data-title]')).not.toBeNull();
    expect(clean(visit)).not.toContain('Voir le projet');
    expect(
      clean(
        document.querySelector(
          '#architecture figcaption a[href="/projets/restaurant-le-capri-fougeres/"]',
        )!,
      ),
    ).toBe('Une trattoria');
    const credits = document.querySelector('footer details')!;
    expect(credits.textContent).toContain('C. Ablain');
    expect(credits.textContent).toContain('Julie Brichet');
    // The film and carousel share projects. Only the lacquer pendant is film-only.
    expect(credits.querySelectorAll('dt')).toHaveLength(slides.length + 1);
    for (const slide of slides) {
      const title = slide.querySelector('figcaption')!.textContent.trim();
      expect(title).not.toContain('©');
      expect(credits.textContent).toContain(title);
      expect(slide.querySelector('img')!.getAttribute('alt')).toBeTruthy();
      expect(slide.querySelector('img')!.getAttribute('srcset')).toBeTruthy();
    }
    expect(
      document.querySelector('#architecture a[href="/projets/"]'),
    ).not.toBeNull();
    const invitation = document.querySelector(
      '#architecture #invitation[data-invitation]',
    )!;
    expect(clean(invitation.querySelector('h3')!)).toBe('Et chez vous ?');
    expect(clean(invitation.querySelector('p')!)).toBe(
      'Pas besoin d’avoir tout décidé. Racontez-nous ce que vous aimeriez changer.',
    );
    expect(
      invitation.querySelector('a[href="/contact/#appel"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('#galerie, #ouverture, [data-walk]'),
    ).toBeNull();
    expect(document.querySelector('footer a[href="/galerie/"]')).not.toBeNull();
    page.window.close();
  });

  it('invites both audiences to call after explaining responsibilities and before the FAQ', async () => {
    const page = new JSDOM(await published('index.html'));
    const main = page.window.document.querySelector('main')!;
    // querySelectorAll returns matches in reading order, independent of selector order.
    const journey = [
      ...main.querySelectorAll(
        '#pourquoi, #missions, #budget, blockquote, a[href="/contact/#appel"], #questions',
      ),
    ];
    expect(journey).toHaveLength(7 + homeReviews.length);
    const [invitation, why, scopeCall, process, budget] = journey;
    const [closing, questions] = journey.slice(-2);
    for (const call of [invitation, scopeCall, closing]) {
      expect(call.getAttribute('href')).toBe('/contact/#appel');
      expect(call.getAttribute('aria-label')).toBe(
        'Faire connaissance gratuitement',
      );
      expect(call.closest('[inert]')).toBeNull();
    }
    expect(why.id).toBe('pourquoi');
    expect(clean(why.querySelector('h2')!)).toBe(
      'Pourquoi faire appel à Jukkai ?',
    );
    expect([...why.querySelectorAll('h3')].map(clean)).toEqual([
      'Rester ou vendre ?',
      'Une table de plus ?',
      'Du jeu à la sieste ?',
    ]);
    expect(clean(why)).toContain('À la maison');
    expect(clean(why)).toContain('Les enfants ont quitté la maison');
    expect(clean(why)).toContain('Au restaurant');
    expect(clean(why)).toContain('À la crèche');
    expect(clean(why)).toContain('Formée à la neuroarchitecture, Crystelle');
    expect(clean(why)).toContain('crèche de Cesson-Sévigné');
    expect(clean(why)).toContain('espaces de jeu et de repos');
    expect(clean(why)).toContain('Votre question est peut-être tout autre.');
    expect(clean(why)).toContain('lettre de mission précise');
    expect(clean(why)).toContain('attestation d’assurance décennale');
    expect(why.contains(scopeCall)).toBe(true);
    expect(process.id).toBe('missions');
    expect(process.querySelectorAll('h3')).toHaveLength(4);
    expect([...process.querySelectorAll('.ring-count')].map(clean)).toEqual([
      '01',
      '02',
      '03',
      '04',
    ]);
    const details = [
      ...process.querySelectorAll('figure img[srcset]:not([alt=""])'),
    ];
    expect(
      new Set(details.map((image) => image.getAttribute('src'))).size,
    ).toBe(4);
    expect(process.querySelector('figcaption')).toBeNull();
    for (const image of details)
      expect(image.getAttribute('data-credit')).toBeTruthy();
    expect(clean(process)).not.toContain('SECIB');
    expect(clean(process)).toContain('Parlez‑nous de ce qui vous plaît');
    expect(clean(process)).toContain('lettre de mission');
    expect(clean(process)).toContain('budget prévu pour les travaux');
    expect(clean(process)).toContain('vues en 3D');
    expect(clean(process)).toContain('plans techniques cotés');
    expect(clean(process)).toContain('comptes rendus hebdomadaires');
    expect(budget.id).toBe('budget');
    expect(budget.querySelector('figcaption')).toBeNull();
    expect(
      budget.querySelector('img[data-credit]')?.getAttribute('alt'),
    ).toBeTruthy();
    expect(clean(budget)).not.toContain('Budget des travaux');
    expect(clean(budget)).toContain('îlot de six mètres');
    expect(clean(budget)).toContain(
      'chaque épaisseur, jusqu’à celle de la colle',
    );
    expect(clean(budget)).not.toContain('honoraires');
    expect(clean(budget)).not.toContain('12 à 16');
    const voices = main.querySelector('[aria-labelledby="voices-title"]');
    expect(voices?.querySelector('h2')?.textContent).toBe(
      homeReviews.length ? 'Les mots de nos clients' : undefined,
    );
    expect(main.textContent).not.toContain('Avis publiés sur Google');
    expect(main.querySelector('[aria-labelledby="voices-title"] a')).toBeNull();
    for (const [index, quote] of journey.slice(5, -2).entries()) {
      const { before, emphasis, after, author, project } = homeReviews[index];
      expect(quote.getAttribute('cite')).toBe(
        'https://www.google.com/maps/place//data=!4m4!3m3!1s0x480f27338aabc8af:0x84ba7ff07c868be!9m1!1b1',
      );
      expect(clean(quote)).toBe(`« ${before} ${emphasis} ${after} »`);
      expect(clean(quote.querySelector('em')!)).toBe(emphasis);
      const caption = quote.nextElementSibling!;
      expect(caption.localName).toBe('figcaption');
      expect(caption.querySelector('strong')?.textContent).toBe(author);
      expect(caption.textContent).toContain(project);
    }
    const contact = closing.closest('section')!;
    expect(clean(contact.querySelector('h2')!)).toContain(
      'Plus de 30 ans de métier.',
    );
    expect(clean(contact.querySelector('p')!)).toContain('Crystelle Terrasson');
    expect(clean(closing.previousElementSibling!)).toMatch(
      /au téléphone\. Selon vos besoins, elle pourra ensuite vous proposer un premier rendez‑vous gratuit chez vous\./,
    );
    const faq = [...questions.querySelectorAll('details')];
    expect(faq.map((item) => clean(item.querySelector('summary')!))).toEqual([
      'Comment se passe le premier échange ?',
      'Puis-je vous confier uniquement la conception ?',
      'Comment sont calculés vos honoraires ?',
      'Et si je n’ai qu’une pièce à repenser ?',
      'Travaillez-vous aussi pour les professionnels ?',
      'Mon architecte peut-il travailler avec vous ?',
    ]);
    expect(clean(faq[0])).toMatch(
      /Au téléphone, .*nous pouvons ensuite vous proposer un premier rendez-vous gratuit chez vous/,
    );
    expect(clean(faq[1])).not.toContain('organiser les travaux');
    expect(clean(faq[2])).toContain(
      'généralement 12 à 16 % du montant estimé des travaux hors taxes',
    );
    expect(clean(faq[2])).toContain('forfait');
    page.window.close();
  });

  it('introduces Jukkai in full before any script runs', async () => {
    const page = new JSDOM(await published('index.html'));
    const document = page.window.document;
    const introduction = document.querySelector('#about')!;
    expect(clean(introduction.querySelector('.section-label')!)).toBe(
      'Studio Terrasson devient Jukkai',
    );
    expect(clean(introduction.querySelector('h2')!)).toBe(
      'Le studio d’architecture intérieure de Crystelle Terrasson et la galerie d’art dont elle a toujours rêvé. À la même adresse.',
    );
    expect([...introduction.querySelectorAll('h2 em')].map(clean)).toEqual([
      'rêvé',
    ]);
    expect([...introduction.querySelectorAll('h3')].map(clean)).toEqual([
      'Crystelle Terrasson',
      'Au studio',
    ]);
    const portraits = introduction.querySelectorAll('[data-founder] img');
    expect(portraits).toHaveLength(1);
    expect(portraits[0].getAttribute('alt')).toContain('Crystelle Terrasson');
    expect(portraits[0].getAttribute('srcset')).toBeTruthy();

    // The first paragraph stays with Crystelle and the Galerie.
    const identity = introduction.querySelector('h3')!.parentElement!;
    expect(clean(identity.querySelector('p')!)).toBe(
      'Architecte d’intérieur et fondatrice de Jukkai',
    );
    const story = clean(identity.nextElementSibling!);
    expect(story).toContain('Crystelle a l’œil');
    expect(story).toContain('sa Galerie à Châteaugiron');
    expect(story).toContain('retrouver chaque matin');
    expect(story).not.toContain('Laura');

    // The pairings illustrate the text without introducing a second carousel.
    const pairs = introduction.querySelector('[data-pairs]')!;
    expect(pairs.getAttribute('role')).toBe('img');
    expect(pairs.getAttribute('aria-label')).toContain('œuvres');
    expect(introduction.querySelector('input, button, [aria-live]')).toBeNull();
    expect(pairs.children).toHaveLength(3);
    expect(clean(pairs.previousElementSibling!)).toBe(
      'Une même passion. Un même regard.',
    );
    const statements = pairs.previousElementSibling!.querySelectorAll(
      '[data-voyage-heading]',
    );
    expect(
      Array.from(statements, (statement) =>
        Array.from(statement.querySelectorAll('[data-voyage-line]'), clean),
      ),
    ).toEqual([
      ['Une même', 'passion.'],
      ['Un même', 'regard.'],
    ]);
    expect(
      Array.from(introduction.querySelectorAll('[data-pair-word]'), clean),
    ).toEqual(['passion.', 'regard.']);
    for (const pair of pairs.children) {
      expect(pair.querySelectorAll('img[alt=""][srcset]')).toHaveLength(2);
    }
    const practice = introduction.querySelector('[data-practice]')!;
    expect(clean(practice)).toContain('architectes d’intérieur diplômées');
    expect(clean(practice)).toContain('À Rennes et dans sa région');
    expect(clean(practice)).toContain('un appartement');
    expect(clean(practice)).toContain('une maison');
    expect(clean(practice)).toContain('un hôtel');
    expect(clean(practice)).toContain('Membre qualifiée de l’UNAID');
    expect(clean(practice)).toContain(
      'Chaque contrainte est un terrain de jeu',
    );
    expect(clean(practice)).toContain('un plateau à la main');
    // The founding year stays hers, and the last words lead to her career.
    const handoff = practice.querySelector('p:last-child')!;
    expect(clean(handoff)).toContain('Crystelle a fondé son studio en 2012.');
    expect(clean(handoff)).toMatch(/Sa carrière a commencé bien avant\.$/);
    // Laura is introduced by name in the paragraph her photograph follows.
    const team = practice.querySelector('figure')!;
    expect(clean(team.previousElementSibling!)).toContain('Crystelle et Laura');
    expect(clean(team)).toContain('Laura et Rio');
    const photos = team.querySelectorAll('img[srcset]');
    expect(photos).toHaveLength(2);
    expect(photos[0].getAttribute('alt')).toContain('Laura');
    expect(photos[1].getAttribute('alt')).toContain('Rio');

    // The standalone number refers to Crystelle's career, not the studio's age.
    const dive = introduction.nextElementSibling!;
    expect(clean(dive)).toContain(
      'Crystelle Terrasson, plus de 30 ans de métier',
    );
    expect(clean(dive.querySelector('[data-count]')!)).toBe('30+');
    // The ring is decoration, drawn in full before any script runs.
    const badge = dive.querySelector('[data-badge]')!;
    expect(clean(badge)).toMatch(/30\+ ans de métier$/);
    expect(
      badge.querySelector('svg[aria-hidden="true"] [data-ring]'),
    ).not.toBeNull();
    const studio = dive.nextElementSibling!;
    expect(studio.id).toBe('architecture');
    expect(studio.querySelector('h2 + [data-projects]')).not.toBeNull();
    page.window.close();
  });

  it('offers photos and an index pointing to the same thirteen visits', async () => {
    const page = new JSDOM(await published('projets/index.html'));
    const main = page.window.document.querySelector('main')!;
    const toggle = main.querySelector(
      'input[type="checkbox"][aria-controls="realisations"]',
    )!;
    expect(toggle.hasAttribute('checked')).toBe(false);
    expect(main.querySelectorAll('#realisations article')).toHaveLength(13);
    expect(projectPaths).toHaveLength(13);
    expect(new Set(projectPaths).size).toBe(projectPaths.length);
    for (const project of main.querySelectorAll('article')) {
      expect(project.querySelector('h2')?.textContent).toBeTruthy();
      expect(project.querySelector('img[srcset]:not([alt=""])')).not.toBeNull();
      const frame = project.querySelector<HTMLElement>('[data-preview]')!;
      for (const path of [
        frame.dataset.preview,
        frame.dataset.depth,
        frame.dataset.cutDepth,
      ]) {
        expect(await exists(path!.slice(1))).toBe(true);
      }
    }
    expectProjectInvitation(main);
    page.window.close();
  });

  it('publishes the whole photo essay without scripting and loops to the next project', async () => {
    for (const [index, path] of projectPaths.entries()) {
      expect(path).toMatch(/^\/projets\/[a-z0-9-]+\/$/);
      const page = new JSDOM(await published(path.slice(1) + 'index.html'));
      const doc = page.window.document;
      expect(doc.querySelectorAll('h1')).toHaveLength(1);
      expect(
        doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ).toBe('https://jukkai.fr' + path);
      expect(
        doc.querySelector('[data-next-project]')?.getAttribute('href'),
      ).toBe(projectPaths[(index + 1) % projectPaths.length]);
      const photos = doc.querySelectorAll('a[data-photo]');
      expect(photos.length).toBeGreaterThanOrEqual(4);
      expect(doc.querySelector('main')?.textContent).toMatch(
        /Photographies (©|des archives)/,
      );
      for (const photo of photos) {
        expect(
          photo.querySelector('img[srcset]')?.getAttribute('alt'),
        ).toBeTruthy();
        expect(await exists(photo.getAttribute('href')!.slice(1))).toBe(true);
      }
      expectProjectInvitation(doc.querySelector('main')!);
      page.window.close();
    }
  });

  it('matches each card and next-project photograph to its opening crop', async () => {
    const portfolio = new JSDOM(await published('projets/index.html'));
    const frames = portfolio.window.document.querySelectorAll('[data-preview]');
    const home = new JSDOM(await published('index.html'));
    for (const slide of home.window.document.querySelectorAll('[data-slide]')) {
      const path = slide.querySelector('figcaption a')!.getAttribute('href')!;
      const card = frames[projectPaths.indexOf(path)];
      expect(slide.getAttribute('data-hero-srcset')).toBe(
        card.querySelector('img')!.srcset,
      );
      expect(slide.getAttribute('data-hero-sizes')).toBe(
        card.getAttribute('data-hero-sizes'),
      );
      expect(slide.getAttribute('data-portrait')).toBe(
        card.getAttribute('data-portrait'),
      );
    }
    home.window.close();
    for (const [index, path] of projectPaths.entries()) {
      const page = new JSDOM(await published(path.slice(1) + 'index.html'));
      const doc = page.window.document;
      const opening = doc.querySelector('[data-photo]')!;
      const card = frames[index];
      const next = doc.querySelector('[data-next-project]')!;
      const nextCard = frames[(index + 1) % frames.length];
      expect(opening.getAttribute('style')).toContain(
        card.getAttribute('data-preview'),
      );
      expect(opening.querySelector('img')!.sizes).toBe(
        card.getAttribute('data-hero-sizes'),
      );
      expect(next.getAttribute('data-hero-sizes')).toBe(
        nextCard.getAttribute('data-hero-sizes'),
      );
      for (const [a, b] of [
        [opening, card],
        [next, nextCard],
      ]) {
        expect(a.getAttribute('data-portrait')).toBe(
          b.getAttribute('data-portrait'),
        );
        expect(a.querySelector('img')!.srcset).toBe(
          b.querySelector('img')!.srcset,
        );
      }
      page.window.close();
    }
    portfolio.window.close();
  });

  it('keeps the glass navigation blurred in Safari before version 18', async () => {
    const page = new JSDOM(await published('index.html'));
    const sheets = [
      ...page.window.document.querySelectorAll(
        'link[rel="stylesheet"][href^="/_astro/"]',
      ),
    ].map((link) => published(link.getAttribute('href')!.slice(1)));
    const css = (await Promise.all(sheets)).join('');
    const standard = css.match(/[;{]backdrop-filter:/g) ?? [];
    expect(standard.length).toBeGreaterThan(0);
    expect(css.match(/[;{]-webkit-backdrop-filter:/g)).toHaveLength(
      standard.length,
    );
    page.window.close();
  });

  it('opens the homepage on a photograph that a film can replace', async () => {
    const page = new JSDOM(await published('index.html'));
    const hero = page.window.document.querySelector('[data-home-film]')!;
    const opening = hero.querySelector('img')!;
    expect(opening.getAttribute('loading')).toBe('eager');
    expect(opening.getAttribute('alt')).toBeTruthy();
    expect(hero.textContent.replace(/\s+/g, ' ')).toContain(
      'Jukkai by Crystelle Terrasson, à Châteaugiron',
    );
    const shots = JSON.parse(
      hero.querySelector('canvas')!.getAttribute('data-shots')!,
    ) as { src: string; srcset: string; depth: string }[];
    expect(shots.length).toBeGreaterThan(1);
    for (const { src, srcset, depth } of shots) {
      const photos = srcset.split(', ').map((entry) => entry.split(' ')[0]);
      for (const path of [src, depth, ...photos])
        expect(await exists(path.slice(1))).toBe(true);
    }
    page.window.close();
  });

  it.each([
    ['index.html', '/contact/#appel'],
    ['projets/index.html', '/contact/#appel'],
    ['galerie/index.html', '#ouverture'],
    ['contact/index.html', '#appel'],
  ])(
    'keeps both activities and the page action in the header of %s',
    async (file, action) => {
      const page = new JSDOM(await published(file));
      const links = page.window.document.querySelectorAll('header nav a');
      expect([...links].map((link) => link.getAttribute('href'))).toEqual([
        '/',
        '/projets/',
        '/galerie/',
        action,
      ]);
      page.window.close();
    },
  );

  it('resolves every editorial page link and fragment', async () => {
    const pages = new Map<string, JSDOM>();
    for (const path of [
      '/',
      '/projets/',
      '/galerie/',
      '/contact/',
      ...projectPaths,
    ]) {
      const url = new URL(path, 'https://jukkai.fr/');
      pages.set(
        path,
        new JSDOM(await published(path.slice(1) + 'index.html'), {
          url: url.href,
        }),
      );
    }
    const broken: string[] = [];
    for (const page of pages.values()) {
      for (const link of page.window.document.querySelectorAll<HTMLAnchorElement>(
        'a[href]',
      )) {
        const { origin, pathname, hash } = new URL(link.href);
        if (origin !== 'https://jukkai.fr' || pathname.startsWith('/_astro/'))
          continue;
        const target = pages.get(pathname)?.window.document;
        if (!target || (hash && !target.getElementById(hash.slice(1))))
          broken.push(link.href);
      }
    }
    expect(broken).toEqual([]);
    pages.forEach((page) => page.window.close());
  });

  it('publishes the redirect and header rules Cloudflare Pages reads', async () => {
    expect(await published('_redirects')).toMatch(
      /^\/c\/crystelle\s+\/contact\/crystelle\/\s+302\s*$/m,
    );
    expect(await published('_headers')).toContain(CRYSTELLE_VCARD_PATH);
  });

  it('publishes the vCard at the path the card page links to', async () => {
    expect(await published(CRYSTELLE_VCARD_PATH.slice(1))).toBe(
      CRYSTELLE_VCARD,
    );
  });

  it('reserves contact saving for Crystelle’s QR contact page', async () => {
    const publicPage = new JSDOM(await published('contact/index.html'));
    const cardPage = new JSDOM(await published('contact/crystelle/index.html'));
    const selector = `a[href="${CRYSTELLE_VCARD_PATH}"]`;
    expect(publicPage.window.document.querySelector(selector)).toBeNull();
    expect(cardPage.window.document.querySelector(selector)).not.toBeNull();
    publicPage.window.close();
    cardPage.window.close();
  });

  it('publishes the contact-card styles and links them from the page', async () => {
    const page = await published(
      `${CRYSTELLE_CONTACT_PATH.slice(1)}/index.html`,
    );
    const cssPath = page.match(/href="\/(_astro\/[^"]+\.css)"/)?.[1];

    expect(cssPath).toBeDefined();

    const css = await published(cssPath!);
    expect(css).toContain('--field:#eae2d2');
    expect(css).toContain('--ink:#1d1d1b');
  });

  it('leaves the card page out of the generated sitemap', async () => {
    // While the card is the only page there is no sitemap to read at all.
    // Once indexable pages exist, this reads the real thing.
    const sitemaps = await Promise.all(
      ['sitemap-index.xml', 'sitemap-0.xml'].map((name) =>
        published(name).catch(() => ''),
      ),
    );

    expect(sitemaps.join('\n')).not.toContain(CRYSTELLE_CONTACT_PATH);
    expect(await exists(`${CRYSTELLE_CONTACT_PATH.slice(1)}/index.html`)).toBe(
      true,
    );
  });
});
