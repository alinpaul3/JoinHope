import { useCallback, useEffect, useState } from 'react';
import { MessageSquareHeart, Star } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminFeedback } from '../../services/feedback.service';
import type { AdminFeedbackOverview } from '../../types';

export function AdminFeedbackPage() {
  const [data, setData] = useState<AdminFeedbackOverview | null>(null);
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdminFeedback(projectId || undefined);
      setData(result);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load project feedback.'));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
            Completed Project Reviews
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Volunteer Feedback
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review ratings, reflections, and improvement suggestions submitted by
            volunteers on completed projects.
          </p>
        </div>

        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          aria-label="Filter feedback by project"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">All completed projects</option>
          {(data?.completedProjects ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading || !data ? (
        <LoadingSpinner label="Loading feedback..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card-padded">
              <p className="text-xs text-slate-500">Total Responses</p>
              <p className="mt-1 font-display text-3xl font-bold text-slate-900">
                {data.summary.totalResponses}
              </p>
            </div>
            <div className="card-padded">
              <p className="text-xs text-slate-500">Average Rating</p>
              <p className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-slate-900">
                <Star className="h-6 w-6 fill-amber-400 text-amber-500" aria-hidden="true" />
                {data.summary.totalResponses > 0
                  ? `${data.summary.averageRating} / 5`
                  : '—'}
              </p>
            </div>
          </div>

          {data.projectRatings.length > 0 && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Completed Project</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3 text-center">Responses</th>
                      <th className="px-5 py-3 text-center">Average Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {data.projectRatings.map((row) => (
                      <tr key={row.projectId}>
                        <td className="px-5 py-3 font-medium text-slate-900">
                          {row.projectTitle}
                        </td>
                        <td className="px-5 py-3 text-slate-600">{row.category}</td>
                        <td className="px-5 py-3 text-center">{row.responseCount}</td>
                        <td className="px-5 py-3 text-center font-semibold text-warm-700">
                          {row.averageRating} / 5
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.entries.length === 0 ? (
            <EmptyState
              icon={MessageSquareHeart}
              title="No feedback submitted yet"
              description="Once volunteers submit feedback for completed projects, their reviews and suggestions will appear here."
            />
          ) : (
            <div className="space-y-4">
              {data.entries.map((entry) => (
                <article key={entry.id} className="card-padded space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="amber">{entry.rating} / 5</Badge>
                      <span className="text-sm font-semibold text-slate-900">
                        {entry.title}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {new Date(entry.createdAt).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  <p className="text-xs text-hope-700">
                    {entry.project?.title} ·{' '}
                    {entry.volunteer?.volunteerProfile?.fullName ||
                      entry.volunteer?.email}
                  </p>
                  <p className="whitespace-pre-line text-sm text-slate-700">
                    {entry.description}
                  </p>
                  {entry.suggestions && (
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <strong className="text-slate-900">Suggestions: </strong>
                      {entry.suggestions}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
