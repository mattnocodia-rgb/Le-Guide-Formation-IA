/**
 * Large decorative icons drawn faintly behind a card's text ("filigrane").
 * The parent card must be `relative isolate overflow-hidden`.
 */

const base =
  "pointer-events-none absolute -right-6 -bottom-8 -z-10 h-[190px] w-[190px] select-none";

/** WhatsApp logo, for the "Rejoindre la communauté" card. */
export function WhatsAppWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${base} text-[#25D366] opacity-[0.16]`}
    >
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

/** A person wearing a headset with a microphone, for the "Parler à un conseiller" card. */
export function AdvisorWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${base} text-accent opacity-[0.14]`}
    >
      {/* head and shoulders */}
      <circle cx="32" cy="24" r="11" fill="currentColor" stroke="none" />
      <path d="M11 64c0-11.5 9.4-18 21-18s21 6.5 21 18" fill="currentColor" stroke="none" />
      {/* headband */}
      <path d="M17.5 25a14.5 14.5 0 0 1 29 0" />
      {/* ear cups */}
      <rect x="13" y="21" width="7" height="11" rx="3" fill="currentColor" stroke="none" />
      <rect x="44" y="21" width="7" height="11" rx="3" fill="currentColor" stroke="none" />
      {/* microphone boom */}
      <path d="M16.5 32c0 6 4.5 9.5 11.5 9.5" />
      <circle cx="29.5" cy="41.5" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
