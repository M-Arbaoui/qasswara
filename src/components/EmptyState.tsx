/**
 * Per PRD section 15: empty states must explain what's missing, why it
 * matters, and what the user should do.
 */
export function EmptyState({
  what,
  why,
  action,
}: {
  what: string;
  why: string;
  action?: string;
}) {
  return (
    <div className="border border-dashed border-white/15 rounded-lg p-32 text-center flex flex-col gap-8">
      <p className="text-text font-medium">{what}</p>
      <p className="text-muted text-sm">{why}</p>
      {action && <p className="text-primary text-sm">{action}</p>}
    </div>
  );
}
