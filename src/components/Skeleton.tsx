/** Design System section 13: skeletons, not spinners, as the primary loading state. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-surface-elevated rounded ${className}`} />;
}
