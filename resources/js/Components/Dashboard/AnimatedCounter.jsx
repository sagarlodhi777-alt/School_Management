import { useEffect, useState } from 'react';

/**
 * Lightweight animated number counter using requestAnimationFrame.
 * Respects `prefers-reduced-motion: reduce` and uses tabular numerals
 * to prevent layout shifts during animation.
 */
export default function AnimatedCounter({
    value = 0,
    duration = 650,
    decimals = 0,
    prefix = '',
    suffix = '',
    formatter,
}) {
    const target = Number(value) || 0;
    const [displayValue, setDisplayValue] = useState(target);

    useEffect(() => {
        if (typeof window === 'undefined') {
            setDisplayValue(target);
            return;
        }

        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || duration <= 0) {
            setDisplayValue(target);
            return;
        }

        let rafId = null;
        const startTime = performance.now();

        const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(target * eased);

            if (progress < 1) {
                rafId = requestAnimationFrame(tick);
            } else {
                setDisplayValue(target);
            }
        };

        rafId = requestAnimationFrame(tick);

        return () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [target, duration]);

    const formatted = formatter
        ? formatter(displayValue)
        : decimals > 0
            ? displayValue.toLocaleString(undefined, {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
            })
            : Math.round(displayValue).toLocaleString();

    return (
        <span className="tabular-nums">
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}
