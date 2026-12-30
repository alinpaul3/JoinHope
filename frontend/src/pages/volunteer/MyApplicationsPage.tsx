import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Compass,
  FileText,
  MapPin,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ApplicationStatusBadge,
  ParticipationBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import {
  listMyApplications,
  withdrawMyApplication,
} from '../../services/application.service';
import type { VolunteerApplication } from '../../types';

export function MyApplicationsPage() {
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await listMyApplications();
        if (active) setApplications(result);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load your applications.')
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

  const handleWithdraw = async (application: VolunteerApplication) => {
    const confirmed = window.confirm(
      `Withdraw your application for "${application.project.title}"? You will not be able to submit a duplicate application for this project.`
    );
    if (!confirmed) return;

    setWithdrawingId(application.id);
    setError(null);
    setFeedback(null);

    try {
      const updated = await withdrawMyApplication(application.id);
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setFeedback(
        `Your application for "${updated.project.title}" has been withdrawn.`
      );
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to withdraw your application.')
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your applications..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-hope-700">Volunteer Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track the status of every volunteering opportunity you have applied for.
          </p>
        </div>
        <Link to="/volunteer/opportunities">
          <Button>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Browse Opportunities
          </Button>
        </Link>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="You have not submitted any applications yet"
          description="Explore currently open Hope Foundation volunteering opportunities and apply to get started."
          action={
            <Link to="/volunteer/opportunities">
              <Button>Explore Opportunities</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <article key={app.id} className="card-padded space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <ApplicationStatusBadge status={app.status} />
                    <ParticipationBadge type={app.project.participationType} />
                    <span className="text-xs font-medium text-slate-500">
                      {app.project.category}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    <Link
                      to={`/volunteer/opportunities/${app.project.id}`}
                      className="hover:text-hope-700"
                    >
                      {app.project.title}
                    </Link>
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {app.project.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      Applied {new Date(app.appliedAt).toLocaleDateString('en-GB')}
                    </span>
                    {app.reviewedAt && (
                      <span>
                        Reviewed {new Date(app.reviewedAt).toLocaleDateString('en-GB')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link to={`/volunteer/opportunities/${app.project.id}`}>
                    <Button variant="outline" size="sm">
                      View Project
                    </Button>
                  </Link>
                  {app.status === 'PENDING' && (
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={withdrawingId === app.id}
                      onClick={() => handleWithdraw(app)}
                    >
                      Withdraw
                    </Button>
                  )}
                </div>
              </div>

              {app.motivation && (
                <div className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Motivation Statement
                  </p>
                  <p className="mt-1 whitespace-pre-line">{app.motivation}</p>
                </div>
              )}

              {app.status === 'REJECTED' && app.rejectionReason && (
                <Alert variant="error" title="Administrator Feedback">
                  {app.rejectionReason}
                </Alert>
              )}

              {app.status === 'APPROVED' && (
                <Alert variant="success" title="Application Approved">
                  Hope Foundation has approved your application for this project. An
                  administrator will allocate you to the project team and notify you
                  once you are assigned.
                </Alert>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
