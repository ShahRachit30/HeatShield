/**
 * Warm stone canvas with an architectural micro-grid and three slowly
 * drifting blurred orbs. Pure CSS transforms (translate3d), so it stays on
 * the compositor and the frosted panels above visibly refract it.
 */
export function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-orb ambient-orb--solar" />
      <div className="ambient-orb ambient-orb--amber" />
      <div className="ambient-orb ambient-orb--mist" />
      <div className="ambient-grid" />
    </div>
  );
}
