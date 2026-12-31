// The Mauliv "V" mark, shared with the main site.
export function LogoMark({ light = false }: { light?: boolean }) {
  return (
    <svg className="logomark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M2 5h8l6 13L22 5h8L16 29z" fill={light ? "#b9a9ff" : "#6650e1"} />
      {!light && <path d="M10 5h6l3 7-3 6z" fill="#aa98ff" />}
    </svg>
  );
}
