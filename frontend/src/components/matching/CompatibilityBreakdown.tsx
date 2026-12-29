import type { MatchBreakdown, MatchFactorStatus } from '../../types';
import { Badge } from '../common/Badge';

const factorStatusMeta: Record<
  MatchFactorStatus,
  { label: string; tone: 'emerald' | 'amber' | 'rose' | 'slate'; bar: string }
> = {
  MATCH: { label: 'Compatible', tone: 'emerald', bar: 'bg-emerald-500' },
  PARTIAL: { label: 'Partial Match', tone: 'amber', bar: 'bg-amber-500' },
  MISMATCH: { label: 'Mismatch', tone: 'rose', bar: 'bg-rose-500' },
  UNAVAILABLE: {
    label: 'Info Unavailable (Neutral)',
    tone: 'slate',
    bar: 'bg-slate-400',
  },
};

export function CompatibilityScorePill({ score }: { score: number }) {
  const tone =
    score >= 75
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
      : score >= 50
        ? 'bg-hope-50 text-hope-800 ring-hope-200'
        : 'bg-slate-100 text-slate-700 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${tone}`}
    >
      {score}% match
    </span>
  );
}

export function CompatibilityBreakdown({
  match,
  showMissingSkills = true,
}: {
  match: MatchBreakdown;
  showMissingSkills?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Estimated Compatibility (Rule-based)
          </p>
          <p className="mt-1 text-sm text-slate-700">{match.summary}</p>
        </div>
        <div className="text-right">
          <span className="font-display text-2xl font-bold text-slate-900">
            {match.compatibilityScore}
          </span>
          <span className="text-sm text-slate-500">/100</span>
        </div>
      </div>

      {/* Factor breakdown */}
      <div className="space-y-3">
        {match.factors.map((factor) => {
          const meta = factorStatusMeta[factor.status];
          return (
            <div
              key={factor.key}
              className="rounded-xl border border-slate-200/80 bg-white p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {factor.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({factor.weight}% weight)
                  </span>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {factor.score}/100
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${meta.bar}`}
                  style={{ width: `${factor.score}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-600">{factor.summary}</p>
            </div>
          );
        })}
      </div>

      {/* Skill & Interest Highlights */}
      {(match.matchingSkills.length > 0 ||
        (showMissingSkills && match.missingSkills.length > 0) ||
        match.matchingInterests.length > 0) && (
        <div className="grid gap-4 rounded-xl border border-slate-200/80 bg-white p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Matching Skills
            </p>
            {match.matchingSkills.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.matchingSkills.map((skill) => (
                  <Badge key={skill} tone="emerald">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">No direct skill matches</p>
            )}

            {showMissingSkills && match.missingSkills.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Unmatched Required Skills
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {match.missingSkills.map((skill) => (
                    <Badge key={skill} tone="rose">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Matching Interests
            </p>
            {match.matchingInterests.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.matchingInterests.map((interest) => (
                  <Badge key={interest} tone="amber">
                    {interest}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                No direct interest overlaps
              </p>
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-slate-500">
        Note: This score is a transparent, rule-based guide calculated from current
        profile and project fields. It is not a guarantee of placement or an automated
        application decision.
      </p>
    </div>
  );
}
