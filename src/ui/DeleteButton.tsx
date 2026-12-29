export function DeleteButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="delete" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 5.5h13M8 5.5V3.5h4v2M5 5.5l.7 11h8.6l.7-11M8.3 8.8v4.6M11.7 8.8v4.6" />
      </svg>
    </button>
  )
}
