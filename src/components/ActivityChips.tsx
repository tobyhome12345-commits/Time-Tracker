import { CATEGORIES, CATEGORY_GROUPS } from '../data/categories';
import { tap } from '../native/platform';

/** Pick-one activity chips, split into Outdoors / Indoors. Tapping the selected chip clears it. */
export function ActivityChips({ value, onChange }: { value?: string; onChange: (id: string | undefined) => void }) {
  return (
    <div className="activity-groups">
      {CATEGORY_GROUPS.map((g) => (
        <div key={g.id} className="activity-group" role="group" aria-label={g.label}>
          <span className="activity-group-label">
            <span aria-hidden>{g.emoji}</span> {g.label}
          </span>
          <div className="chips">
            {CATEGORIES.filter((c) => c.group === g.id).map((c) => (
              <button
                key={c.id}
                className="chip"
                aria-pressed={value === c.id}
                onClick={() => {
                  tap();
                  onChange(value === c.id ? undefined : c.id);
                }}
              >
                <span aria-hidden>{c.emoji}</span> {c.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
