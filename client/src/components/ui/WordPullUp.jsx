import React from 'react';
import { motion } from 'framer-motion';

/**
 * WordPullUp animates each word upward with a snappy, smooth staggered reveal
 * on page load, reload, or tenant workspace switch.
 */
export function WordPullUp({
  words = '',
  as = 'h1',
  delay = 0,
  stagger = 0.032,
  className = '',
  style = {},
}) {
  const MotionTag = motion[as] || motion.h1;
  const wordList = String(words).split(' ');

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const wordVariants = {
    hidden: { y: 12, opacity: 0 },
    show: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.28,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <MotionTag
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={className}
      style={style}
    >
      {wordList.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          variants={wordVariants}
          style={{
            display: 'inline-block',
            marginRight: index < wordList.length - 1 ? '0.28em' : 0,
          }}
        >
          {word === '' ? '\u00A0' : word}
        </motion.span>
      ))}
    </MotionTag>
  );
}

export default WordPullUp;
