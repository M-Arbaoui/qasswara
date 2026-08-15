export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs px-8 py-4 rounded-sm bg-surface-elevated text-muted">
      {children}
    </span>
  );
}
