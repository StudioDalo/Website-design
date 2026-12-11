export function RollingLabel({ text }: { text: string }) {
  return (
    <span className="roll-window">
      <span className="roll-track">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </span>
    </span>
  );
}
