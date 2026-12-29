import type { gsap as Gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';

/** Each line enters once when visible; scrolling never scrubs or reverses it. */
export function animateVoyageHeadings(gsap: typeof Gsap, speed: number) {
  const phrases = document.querySelectorAll<HTMLElement>(
    '[data-voyage-heading]',
  );
  gsap.registerPlugin(CustomEase, SplitText);
  const settle = CustomEase.create('voyage-letter', '0.2,0.75,0.35,1');
  const media = gsap.matchMedia();
  phrases.forEach((phrase) => {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = phrase.dataset.voyageHeading === 'intro';
      const root = document.documentElement;
      const waitForCurtain = intro && root.dataset.pageTransition === 'reveal';
      // Deep links and restored positions should arrive at readable text immediately.
      if (
        phrase.dataset.voyageRevealed ||
        (intro
          ? !root.hasAttribute('data-letter-intro')
          : phrase.getBoundingClientRect().top < innerHeight * 0.82)
      ) {
        phrase.dataset.voyageRevealed = 'true';
        return;
      }
      const lines = [
        ...phrase.querySelectorAll<HTMLElement>('[data-voyage-line]'),
      ];
      const entrances = lines.map((line, lineIndex) => {
        const split = SplitText.create(line, {
          type: 'words,chars',
          tag: 'span',
          aria: line.closest('[aria-hidden]') ? 'none' : 'auto',
        });
        // Measure while the spans still share natural kerning. Preserve those
        // advances in em units so splitting and restoring do not move the letters.
        const fontSize = Number.parseFloat(getComputedStyle(line).fontSize);
        const advances = split.chars.map(
          (char) => `${char.getBoundingClientRect().width / fontSize}em`,
        );
        gsap.set(split.words, { display: 'inline-block' });
        // Span wrappers need a transformable box. Set every initial state before
        // the stagger starts, so late letters cannot flash in their final position.
        gsap.set(split.chars, {
          display: 'inline-block',
          width: (index) => advances[index],
          opacity: 0,
          x: '0.25em',
          y: '-1em',
          scale: 2,
          skewX: 15,
          skewY: 30,
          filter: 'blur(0.05em)',
          transformOrigin: '50% 50%',
        });
        const tween = gsap.to(split.chars, {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          skewX: 0,
          skewY: 0,
          filter: 'blur(0em)',
          duration: 1.3 / speed,
          ease: settle,
          // Scale the scatter and line offset with the letter movement.
          // Neighbouring letters must remain at visibly different stages.
          stagger: (index) =>
            ((index * 7 + lineIndex * 3) % 11) * (0.065 / speed),
          paused: waitForCurtain,
          delay: intro ? lineIndex * (0.1 / speed) : 0,
          scrollTrigger: intro
            ? undefined
            : {
                trigger: line,
                start: 'top 82%',
                once: true,
              },
          onStart: () => {
            phrase.dataset.voyageRevealed = 'true';
          },
          // Natural typesetting resumes independently, as each line settles.
          onComplete: () => split.revert(),
        });
        return { split, tween };
      });
      const play = () => {
        for (const { tween } of entrances) void tween.play();
      };
      if (waitForCurtain)
        document.addEventListener('jukkai:transition-end', play, {
          once: true,
        });
      return () => {
        document.removeEventListener('jukkai:transition-end', play);
        entrances.forEach(({ split, tween }) => {
          tween.kill();
          split.revert();
        });
      };
    });
  });
  delete document.documentElement.dataset.letterIntro;
}
