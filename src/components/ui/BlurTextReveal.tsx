import { m } from 'motion/react';

interface BlurTextRevealProps {
  text: string;
  highlightWords?: string[];
  highlightClassName?: string;
  className?: string;
  delay?: number;
}

export function BlurTextReveal({
  text,
  highlightWords = [],
  highlightClassName = 'text-mia-orange',
  className = '',
  delay = 0.08,
}: BlurTextRevealProps) {
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <span className={className}>
      {words.map((word, index) => {
        const clean = word.replace(/[.,;:!?]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);

        return (
          <m.span
            key={`${word}-${index}`}
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.85,
              delay: delay + index * 0.065,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`inline-block mr-[0.26em] last:mr-0 ${
              isHighlighted ? highlightClassName : ''
            }`}
          >
            {word}
          </m.span>
        );
      })}
    </span>
  );
}
