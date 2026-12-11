export default function Brand({ compact = false }) {
  return (
    <span className="brand-lockup">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" focusable="false">
          <path d="M10 29h9a5 5 0 0 0 0-10h-1a5 5 0 0 1 0-10h11" />
          <circle cx="10" cy="29" r="3" />
          <circle cx="29" cy="9" r="3" />
          <path d="m26 6 3 3-3 3" />
        </svg>
      </span>
      {!compact ? (
        <span className="brand-copy">
          <strong>Rumbo</strong>
          <span>Tu búsqueda, con dirección</span>
        </span>
      ) : null}
    </span>
  )
}
