'use client';

import { useState, useRef, useEffect } from 'react';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

export default function HackerText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [scrambled, setScrambled] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleMouseOver = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let iteration = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setScrambled(
        text
          .split('')
          .map((letter, index) => {
            if (index < iteration) return text[index];
            if (letter === ' ' || letter === '\n') return letter;
            return LETTERS[Math.floor(Math.random() * LETTERS.length)];
          })
          .join('')
      );

      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setScrambled(null);
      }

      iteration += 0.4;
    }, 28);
  };

  return (
    <span onMouseOver={handleMouseOver} className={className}>
      {scrambled ?? text}
    </span>
  );
}
