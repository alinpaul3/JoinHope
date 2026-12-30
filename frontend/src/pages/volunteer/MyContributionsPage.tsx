import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarDays } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ProjectStatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchMyContributions } from '../../services/lifecycle.service';
import type { VolunteerContributionRecord } from '../../types';

export function MyContributionsPage() {
  const [contributions, setContributions] = useState<
    VolunteerContributionRecord[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchMyContributions();
        if (active) setContributions(result);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load contribution history.')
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
    return <LoadingSpinner label="Loading your contribution history..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Award className="h-4 w-4" aria-hidden="true" />
            Administrator Verified
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Contribution History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Verified contributions recorded by Hope Foundation administrators across
            active and completed projects.
          </p>
        </div>
        <Link to="/volunteer/projects">
          <Button variant="outline">My Projects</Button>
        </Link>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {contributions.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No verified contributions recorded yet"
          description="Your contributions will appear here once an administrator records and verifies them on a project you participate in."
        />
      ) : (
        <div className="space-y-4">
          {contributions.map((c) => (
            <article key={c.id} className="card-padded space-y-3">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {c.project && (
                      <ProjectStatusBadge status={c.project.status} />
                    )}
                    {c.project && <Badge tone="slate">{c.project.category}</Badge>}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Date(c.contributionDate).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    {c.title}
                  </h2>
                  {c.project && (
                    <Link
                      to={`/volunteer/projects/${c.project.id}`}
                      className="text-sm font-medium text-hope-700 hover:underline"
                    >
                      Project: {c.project.title}
                    </Link>
                  )}
                </div>
                <Badge tone="emerald">Verified</Badge>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {c.description}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
