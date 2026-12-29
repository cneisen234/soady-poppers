/** Something on or off, in a row of its own. */
export default function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-3 rounded-(--radius-field) border-2 border-border bg-paper px-3.5 py-2.5 text-left text-sm font-semibold">
      {label}
      <span className="switch" aria-hidden="true" />
    </button>
  );
}
