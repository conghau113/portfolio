/** Renders heading lines ready for the wipe animation. */
export default function Lines({ lines, serifFrom }: { lines: string[]; serifFrom?: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className={`l${serifFrom !== undefined && i >= serifFrom ? ' serif' : ''}`}>
          <span className="lt">{line}</span>
          <i className="wb" aria-hidden="true" />
        </span>
      ))}
    </>
  );
}
