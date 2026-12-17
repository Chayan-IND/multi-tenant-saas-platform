import React from 'react';
import { motion } from 'framer-motion';

/**
 * Snappy, GPU-composited pop-in and stagger primitives for pages, cards, and UI blocks.
 */
export function PopContainer({
  children,
  stagger = 0.04,
  delay = 0,
  style = {},
  className = '',
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function PopItem({ children, style = {}, className = '' }) {
  return (
    <motion.div
      className={className}
      style={style}
      variants={{
        hidden: { opacity: 0, y: 12, scale: 0.988 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.28,
            ease: [0.16, 1, 0.3, 1],
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function PopBlock({ children, delay = 0, style = {}, className = '' }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 12, scale: 0.988 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.28,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
