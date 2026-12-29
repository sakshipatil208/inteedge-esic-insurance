import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const RouterContext = createContext(null);

const USE_HASH =
  typeof window !== 'undefined' &&
  (/\.github\.io$/i.test(window.location.hostname) ||
    window.location.protocol === 'file:' ||
    import.meta.env.VITE_HASH_ROUTER === 'true');

function readCurrentPath() {
  if (USE_HASH) {
    const raw = window.location.hash.replace(/^#/, '') || '/';
    return raw.split('?')[0] || '/';
  }
  return window.location.pathname || '/';
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(readCurrentPath);

  useEffect(() => {
    const handler = () => setPath(readCurrentPath());
    window.addEventListener(USE_HASH ? 'hashchange' : 'popstate', handler);
    return () => window.removeEventListener(USE_HASH ? 'hashchange' : 'popstate', handler);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const cleanPath = to.split('?')[0] || '/';
    if (USE_HASH) {
      const target = `#${to.startsWith('/') ? to : `/${to}`}`;
      if (replace) {
        window.history.replaceState({}, '', target);
      } else {
        window.location.hash = target;
      }
      setPath(cleanPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (to === window.location.pathname + window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPath(cleanPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}
