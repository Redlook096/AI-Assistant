import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Detect whether the current device is likely low-spec, so we can
 * aggressively reduce effects/animations and heavy visuals.
 *
 * Signals used (any true → low-spec):
 * - navigator.deviceMemory <= 4
 * - navigator.hardwareConcurrency <= 4
 * - prefers-reduced-motion: reduce
 */
export function isLowSpecDevice(): boolean {
  // Default to false on SSR or environments without window
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }

  try {
    // deviceMemory is not supported everywhere; assume higher if missing
    const memory = (navigator as any)?.deviceMemory ?? 8
    const cores = navigator.hardwareConcurrency ?? 8
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    return (typeof memory === 'number' && memory <= 4) ||
      (typeof cores === 'number' && cores <= 4) ||
      !!prefersReduced
  } catch {
    return false
  }
}
