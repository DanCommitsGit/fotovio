/** False when the user turned animations off or the system asks for reduced motion. */
export function animationsEnabled(animationsSetting: boolean): boolean {
  return (
    animationsSetting &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
