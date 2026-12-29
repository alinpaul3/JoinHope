import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';

interface TagInputProps {
  label: string;
  values: string[];
  onChange: (nextValues: string[]) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  maxItems?: number;
}

export function TagInput({
  label,
  values,
  onChange,
  placeholder = 'Type an item and press Enter',
  hint,
  error,
  maxItems = 25,
}: TagInputProps) {
  const [draft, setDraft] = useState('');
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const addTag = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (values.length >= maxItems) return;
    if (values.some((item) => item.toLowerCase() === cleaned.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...values, cleaned]);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(draft);
    }
  };

  const removeTag = (target: string) => {
    onChange(values.filter((item) => item !== target));
  };

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-hope-600 focus:ring-hope-100'
          }`}
        />
        <button
          type="button"
          onClick={() => addTag(draft)}
          disabled={!draft.trim() || values.length >= maxItems}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </button>
      </div>

      {values.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {values.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full bg-hope-50 px-3 py-1 text-xs font-medium text-hope-800 ring-1 ring-inset ring-hope-200"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="rounded-full p-0.5 text-hope-700 transition-colors hover:bg-hope-200/60"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
