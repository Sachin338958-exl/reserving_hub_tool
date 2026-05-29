/**
 * Class Name Utility
 * Combines multiple class names safely
 */

export const cx = (...classes) => {
  return classes
    .filter(Boolean)
    .join(' ')
    .trim();
};

export const joinClasses = cx;

/**
 * Create CSS custom property object
 */
export const createCSSVars = (obj) => {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const cssKey = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    acc[cssKey] = value;
    return acc;
  }, {});
};

export default { cx, createCSSVars };
