/**
 * React Utilities
 * Common React helper functions
 */

/**
 * Get current route from window location hash
 */
export const getCurrentRoute = () => {
  if (typeof window === 'undefined') return '';
  return window.location.hash.slice(1) || '/';
};

/**
 * Check if currently on a specific route
 */
export const isRouteActive = (routePath) => {
  return getCurrentRoute() === routePath;
};

/**
 * Check if on LDF Selection module
 */
export const isLdfSelectionModule = () => {
  return isRouteActive('/ldf-selection');
};

/**
 * Check if on Valuations module
 */
export const isValuationsModule = () => {
  return isRouteActive('/valuation');
};

export default {
  getCurrentRoute,
  isRouteActive,
  isLdfSelectionModule,
  isValuationsModule,
};
