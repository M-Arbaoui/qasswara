/**
 * Per the Design System (section 17), item images must be official WarEra
 * artwork, never redrawn/filtered/distorted — and per the Game Data Map
 * (§12), the official image CDN/URL pattern is UNKNOWN. Until an
 * EquipmentDTO with a real image field is available, this renders a neutral
 * placeholder rather than a wiki screenshot (which would violate the
 * "official artwork only" rule) or a fabricated icon.
 */
export function EquipmentImage({
  officialUrl,
  slot,
}: {
  officialUrl: string | null;
  slot: string;
}) {
  if (officialUrl) {
    return (
      <img
        src={officialUrl}
        alt={slot}
        className="w-48 h-48 rounded-sm bg-surface-elevated object-contain"
      />
    );
  }

  return (
    <div
      className="w-48 h-48 rounded-sm bg-surface-elevated flex items-center justify-center text-muted text-[10px] uppercase text-center px-4"
      aria-label={`${slot} artwork unavailable`}
    >
      {slot}
    </div>
  );
}
