/**
 * Animation Constants
 * Transition durations and easing functions
 */

export const ANIMATIONS = {
  DURATION_FAST: '0.18s',
  DURATION_NORMAL: '0.28s',
  DURATION_SLOW: '0.5s',

  EASING_EASE: 'ease',
  EASING_EASE_IN: 'ease-in',
  EASING_EASE_OUT: 'ease-out',
  EASING_EASE_IN_OUT: 'ease-in-out',
};

export const TRANSITIONS = {
  FAST: `${ANIMATIONS.DURATION_FAST} ${ANIMATIONS.EASING_EASE}`,
  NORMAL: `${ANIMATIONS.DURATION_NORMAL} ${ANIMATIONS.EASING_EASE}`,
  SLOW: `${ANIMATIONS.DURATION_SLOW} ${ANIMATIONS.EASING_EASE}`,
};

export default ANIMATIONS;
