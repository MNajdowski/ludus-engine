import { useCallback, useRef } from 'react';

interface Options {
    delay?: number;
    shouldPreventDefault?: boolean;
}

export const useLongPress = (
    onLongPress: (e: any) => void,
    onClick?: () => void,
    { delay = 500, shouldPreventDefault = true }: Options = {}
) => {
    const timeout = useRef<ReturnType<typeof setTimeout>>();
    const isLongPressActive = useRef(false);

    const start = useCallback(
        (event: any) => {
            if (shouldPreventDefault && event.target) {
                // Prevent scrolling/context menu while starting long press
                // event.target.addEventListener('touchend', preventDefault, { once: true });
            }
            isLongPressActive.current = false;
            timeout.current = setTimeout(() => {
                onLongPress(event);
                isLongPressActive.current = true;
            }, delay);
        },
        [onLongPress, delay, shouldPreventDefault]
    );

    const clear = useCallback(
        (_event: any, shouldTriggerClick = true) => {
            timeout.current && clearTimeout(timeout.current);
            if (shouldTriggerClick && !isLongPressActive.current && onClick) {
                onClick();
            }
            isLongPressActive.current = false;
        },
        [onClick]
    );

    return {
        onMouseDown: (e: any) => start(e),
        onTouchStart: (e: any) => start(e),
        onMouseUp: (e: any) => clear(e),
        onMouseLeave: (e: any) => clear(e, false),
        onTouchEnd: (e: any) => clear(e),
    };
};
