import './quick-filters.css';

type Props = {
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
  label?: string;
};

export function QuickFilters({ value, options, onChange, label = 'Filtrar por estado' }: Props) {
  return (
    <div className="document-quick-filters" role="group" aria-label={label}>
      {Object.entries(options).map(([key, text]) => (
        <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}
