interface SAGearMarkProps {
  className?: string;
}

export default function SAGearMark({ className = 'w-9 h-9' }: SAGearMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0A1B3B" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.5" />
      <circle
        cx="32"
        cy="32"
        r="23"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />
      <circle
        cx="32"
        cy="32"
        r="16.5"
        fill="#0D2550"
        stroke="#3B82F6"
        strokeWidth="1.6"
      />
      <text
        x="32"
        y="37.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="800"
        fontFamily="Outfit, sans-serif"
        letterSpacing="-0.5"
      >
        SA
      </text>
    </svg>
  );
}
