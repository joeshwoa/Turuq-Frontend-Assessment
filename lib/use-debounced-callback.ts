"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Delays invoking `callback` until `delay` ms have passed without another
 * call — the standard "wait for the user to stop typing" debounce. Used by
 * the product search so fast typing doesn't fire a server request (and a
 * URL/history entry) on every keystroke, only once typing settles.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number
) {
  const callbackRef = useRef(callback);
  // Refs may only be written outside of render (effects, handlers) — this
  // keeps the ref pointing at the latest callback after each commit, so the
  // timeout below never fires a stale closure.
  useEffect(() => {
    callbackRef.current = callback;
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return useCallback(
    (...args: Args) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => callbackRef.current(...args), delay);
    },
    [delay]
  );
}
