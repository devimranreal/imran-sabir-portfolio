import { useEffect, useRef, useState } from 'react';

export function useNearViewport<T extends HTMLElement>(eager = false) {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(eager);

  useEffect(() => {
    if (near || !ref.current) return;
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: '140px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  return { ref, near };
}
