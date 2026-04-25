import { useCallback, useRef } from 'react';

interface Options {
    delay?: number;
    shouldPreventDefault?: boolean;
    threshold?: number;
}

export const useLongPress = (
    onLongPress: (e: any) => void,
    onClick?: () => void,
    { delay = 700, shouldPreventDefault = true, threshold = 10 }: Options = {}
) => {
    const timeout = useRef<ReturnType<typeof setTimeout>>();
    const isLongPressActive = useRef(false);
    const startPos = useRef<{ x: number, y: number } | null>(null);

    const start = useCallback(
        (event: any) => {
            const x = event.touches ? event.touches[0].clientX : event.clientX;
            const y = event.touches ? event.touches[0].clientY : event.clientY;
            startPos.current = { x, y };

            isLongPressActive.current = false;
            timeout.current = setTimeout(() => {
                onLongPress(event);
                isLongPressActive.current = true;
            }, delay);
        },
        [onLongPress, delay]
    );

    const clear = useCallback(
        (_event: any, shouldTriggerClick = true) => {
            timeout.current && clearTimeout(timeout.current);
            if (shouldTriggerClick && !isLongPressActive.current && onClick) {
                onClick();
            }
            isLongPressActive.current = false;
            startPos.current = null;
        },
        [onClick]
    );

    const move = useCallback(
        (event: any) => {
            if (!startPos.current) return;

            const x = event.touches ? event.touches[0].clientX : event.clientX;
            const y = event.touches ? event.touches[0].clientY : event.clientY;

            const dist = Math.sqrt(
                Math.pow(x - startPos.current.x, 2) + 
                Math.pow(y - startPos.current.y, 2)
            );

            if (dist > threshold) {
                timeout.current && clearTimeout(timeout.current);
            }
        },
        [threshold]
    );

    return {
        onMouseDown: (e: any) => start(e),
        onTouchStart: (e: any) => start(e),
        onMouseMove: (e: any) => move(e),
        onTouchMove: (e: any) => move(e),
        onMouseUp: (e: any) => clear(e),
        onMouseLeave: (e: any) => clear(e, false),
        onTouchEnd: (e: any) => clear(e),
    };
};
