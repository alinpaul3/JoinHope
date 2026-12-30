import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarDays } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ProjectStatusBadge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminContributions } from '../../services/lifecycle.service';
import type { VolunteerContributionRecord } from '../../types';

export function AdminContributionsPage() {
  const [contributions, setContributions] = useState<
    VolunteerContributionRecord[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchAdminContributions();
        if (active) setContributions(result);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load contribution records.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading volunteer contributions..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
          <Award className="h-4 w-4" aria-hidden="true" />
          Verified Records
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Volunteer Contributions
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Historical record of all administrator-verified volunteer contributions
          across active and completed projects. To record or edit a contribution, open
          the project&apos;s Lifecycle page.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {contributions.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No contributions recorded yet"
          description="Open any project's Lifecycle page to record verified contributions for assigned volunteers."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Volunteer</th>
                  <th className="px-5 py-3.5">Contribution</th>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {contributions.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {c.volunteer?.volunteerProfile?.fullName ||
                          'Profile not completed'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {c.volunteer?.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{c.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                        {c.description}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      {c.project ? (
                        <div className="space-y-1">
                          <Link
                            to={`/admin/projects/${c.project.id}/lifecycle`}
                            className="font-medium text-hope-700 hover:underline"
                          >
                            {c.project.title}
                          </Link>
                          <div className="flex items-center gap-1.5">
                            <ProjectStatusBadge status={c.project.status} />
                            <Badge tone="slate">{c.project.category}</Badge>
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {new Date(c.contributionDate).toLocaleDateString('en-GB')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
