import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

/** The one easing curve used for routine transitions (160ms to 220ms). */
export const EASE_CRISP = [0.16, 1, 0.3, 1] as const;

/** Spring used by every shared-element (layoutId) gliding pill. */
export const PILL_SPRING = { type: 'spring', stiffness: 460, damping: 36, mass: 0.9 } as const;

/** Staggered entrance for a row of KPI cards. */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

export const riseChild = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.32, ease: EASE_CRISP } },
};

interface CountUpProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

/** Numeric count-up that re-animates from the previous value whenever `value` changes. */
export function CountUp({ value, decimals = 0, suffix = '', className }: CountUpProps) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => `${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    const controls = animate(mv, value, {
      duration: reduce ? 0 : 0.9,
      ease: EASE_CRISP as unknown as [number, number, number, number],
    });
    return () => controls.stop();
  }, [mv, value, reduce]);

  return <motion.span className={className}>{text}</motion.span>;
}

/** Audio-wave equalizer bars: put it wherever a voice state is live. Inherits text colour. */
export function EqualizerBars({ className = '' }: { className?: string }) {
  return (
    <span className={`eq-bars ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}
