/**
 * Breakpoints Constants
 * Responsive design breakpoints
 */

export const BREAKPOINTS = {
  MOBILE: 600,
  TABLET: 768,
  LAPTOP: 1024,
  DESKTOP: 1440,
};

export const MEDIA_QUERIES = {
  mobile: `(max-width: ${BREAKPOINTS.MOBILE}px)`,
  tablet: `(max-width: ${BREAKPOINTS.TABLET}px)`,
  laptop: `(max-width: ${BREAKPOINTS.LAPTOP}px)`,
  desktop: `(max-width: ${BREAKPOINTS.DESKTOP}px)`,
  mobileUp: `(min-width: ${BREAKPOINTS.MOBILE + 1}px)`,
  tabletUp: `(min-width: ${BREAKPOINTS.TABLET + 1}px)`,
  laptopUp: `(min-width: ${BREAKPOINTS.LAPTOP + 1}px)`,
};

export default BREAKPOINTS;
