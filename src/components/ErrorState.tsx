/**
 * Per Technical Architecture spec section 9: never expose raw API responses,
 * stack traces, credentials, or internal URLs here — message must always be
 * human-readable (PRD section 14 examples: "Player not found",
 * "Data temporarily unavailable").
 */
export function ErrorState({ message }: { message: string }) {
  return (
    <div className="border border-danger/40 bg-danger/10 rounded-lg p-16 text-danger text-sm">
      {message}
    </div>
  );
}
