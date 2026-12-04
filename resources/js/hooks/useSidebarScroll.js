import { useCallback, useEffect, useRef } from 'react';

export function useSidebarScroll(storageKey) {
    const cleanupRef = useRef(null);

    const restoreScroll = useCallback(
        (el) => {
            if (!el || el.offsetParent === null) return;

            const saved = sessionStorage.getItem(storageKey);
            const prevBehavior = el.style.scrollBehavior;
            el.style.scrollBehavior = 'auto';

            if (saved !== null) {
                el.scrollTop = Number(saved);
            } else {
                const activeItem = el.querySelector('[aria-current="page"], [data-active="true"]');
                if (activeItem) {
                    activeItem.scrollIntoView({ block: 'nearest' });
                }
            }

            requestAnimationFrame(() => {
                if (saved !== null && el.offsetParent !== null) {
                    el.scrollTop = Number(saved);
                }
                el.style.scrollBehavior = prevBehavior;
            });
        },
        [storageKey]
    );

    const navRef = useCallback(
        (el) => {
            if (cleanupRef.current) {
                cleanupRef.current();
                cleanupRef.current = null;
            }

            if (!el) return;

            restoreScroll(el);

            const handleScroll = () => {
                if (el.offsetParent !== null) {
                    sessionStorage.setItem(storageKey, String(el.scrollTop));
                }
            };

            el.addEventListener('scroll', handleScroll, { passive: true });
            cleanupRef.current = () => {
                el.removeEventListener('scroll', handleScroll);
            };
        },
        [restoreScroll, storageKey]
    );

    useEffect(() => {
        return () => {
            if (cleanupRef.current) {
                cleanupRef.current();
                cleanupRef.current = null;
            }
        };
    }, []);

    return navRef;
}
