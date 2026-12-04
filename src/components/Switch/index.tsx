export default function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={[
        'flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-hover-colour ease-hover-colour',
        checked ? 'justify-end bg-primary' : 'justify-start bg-paper-shadow-deep',
      ].join(' ')}
    >
      <span
        className={['h-5 w-5 rounded-full', checked ? 'bg-on-primary' : 'bg-surface-raised'].join(
          ' ',
        )}
      />
    </button>
  );
}
