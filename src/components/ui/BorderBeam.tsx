interface BorderBeamProps {
  active?: boolean;
}

export function BorderBeam({ active = true }: BorderBeamProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
    >
      <div className="mia-border-beam" />
    </div>
  );
}
