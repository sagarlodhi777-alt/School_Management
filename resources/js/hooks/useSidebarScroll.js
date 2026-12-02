import { useLayoutEffect, useRef } from 'react';

export function useSidebarScroll(storageKey) {
    const navRef = useRef(null);

    useLayoutEffect(() => {
        const el = navRef.current;
        if (!el) return;

        const saved = sessionStorage.getItem(storageKey);
        if (saved !== null) {
            el.scrollTop = Number(saved);
        }

        const handleScroll = () => {
            sessionStorage.setItem(storageKey, String(el.scrollTop));
        };

        el.addEventListener('scroll', handleScroll, { passive: true });
        return () => el.removeEventListener('scroll', handleScroll);
    }, [storageKey]);

    return navRef;
}

