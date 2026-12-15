import { useEffect, useRef } from 'react';

export const useFormResetGuard = () => {
  const resettingRef = useRef(false);

  useEffect(() => {
    const start = () => {
      resettingRef.current = true;
    };

    const end = () => {
      resettingRef.current = false;
    };

    document.addEventListener('reset', start, true);
    document.addEventListener('reset', end);

    return () => {
      document.removeEventListener('reset', start, true);
      document.removeEventListener('reset', end);
    };
  }, []);

  return resettingRef;
};
