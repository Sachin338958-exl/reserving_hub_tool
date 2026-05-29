/**
 * useCurrentRoute Hook
 * Get current route from window location
 */

import { useState, useEffect } from 'react';
import { getCurrentRoute } from '../utils/reactUtils';

export const useCurrentRoute = () => {
  const [currentRoute, setCurrentRoute] = useState(getCurrentRoute());

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(getCurrentRoute());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return currentRoute;
};

export default useCurrentRoute;
