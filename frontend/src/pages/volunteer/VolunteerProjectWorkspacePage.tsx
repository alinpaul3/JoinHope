import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Megaphone,
  Milestone,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  Badge,
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchVolunteerProjectWorkspace } from '../../services/lifecycle.service';
import {
  MILESTONE_STATUS_LABELS,
  type VolunteerProjectWorkspaceData,
} from '../../types';

export function VolunteerProjectWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<VolunteerProjectWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError('Invalid project identifier.');
        setLoading(false);
        return;
      }

      try {
        const result = await fetchVolunteerProjectWorkspace(id);
        if (active) setData(result);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load project workspace.')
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
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading project workspace..." />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/volunteer/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Projects
        </Link>

        {data && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectStatusBadge status={data.project.status} />
              <ParticipationBadge type={data.project.participationType} />
              <Badge tone={data.assignment.status === 'ACTIVE' ? 'emerald' : 'slate'}>
                Assignment: {data.assignment.status === 'ACTIVE' ? 'Active' : 'Released'}
              </Badge>
              {data.assignment.team && (
                <Badge tone="teal">
                  <Users className="mr-1 inline h-3 w-3" aria-hidden="true" />
                  {data.assignment.team.name}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {data.project.title}
            </h1>
            <p className="text-sm text-slate-600">
              {data.project.category} · {data.project.location}
            </p>
          </div>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {data && (
        <div className="space-y-6">
          {/* Completion Record Banner (if closed) */}
          {data.completionRecord && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold">
                  Project Formally Completed —{' '}
                  {new Date(
                    data.completionRecord.completionDate
                  ).toLocaleDateString('en-GB')}
                </h2>
              </div>
              <p className="text-sm text-emerald-950">
                {data.completionRecord.completionSummary}
              </p>
              <div className="grid gap-4 pt-2 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Objectives Achieved
                  </p>
                  <p className="mt-1 whitespace-pre-line text-emerald-950">
                    {data.completionRecord.objectivesAchieved}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Final Outcomes
                  </p>
                  <p className="mt-1 whitespace-pre-line text-emerald-950">
                    {data.completionRecord.finalOutcomes}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Overall Progress Card */}
          <div className="card-padded space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-hope-700" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-slate-900">
                  Official Project Progress
                </h2>
              </div>
              <span className="font-display text-2xl font-bold text-hope-800">
                {data.project.progressPercentage}%
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  data.project.status === 'COMPLETED'
                    ? 'bg-emerald-600'
                    : 'bg-hope-600'
                }`}
                style={{ width: `${data.project.progressPercentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              Official project progress is managed by Hope Foundation administrators
              (read-only for volunteers).
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Milestones */}
            <section className="card-padded space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Milestone className="h-4 w-4 text-hope-700" aria-hidden="true" />
                Milestones ({data.milestones.length})
              </h2>

              {data.milestones.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No milestones have been posted for this project yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {data.milestones.map((m) => (
                    <li
                      key={m.id}
                      className="rounded-xl border border-slate-200/80 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900">{m.title}</p>
                        <Badge
                          tone={
                            m.status === 'COMPLETED'
                              ? 'emerald'
                              : m.status === 'IN_PROGRESS'
                                ? 'sky'
                                : 'slate'
                          }
                        >
                          {MILESTONE_STATUS_LABELS[m.status]}
                        </Badge>
                      </div>
                      {m.description && (
                        <p className="mt-1 text-xs text-slate-600">
                          {m.description}
                        </p>
                      )}
                      {m.dueDate && (
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          Target:{' '}
                          {new Date(m.dueDate).toLocaleDateString('en-GB')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Announcements */}
            <section className="card-padded space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Megaphone className="h-4 w-4 text-warm-600" aria-hidden="true" />
                Team Announcements ({data.announcements.length})
              </h2>

              {data.announcements.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No announcements have been published yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {data.announcements.map((a) => (
                    <li
                      key={a.id}
                      className="rounded-xl border border-warm-200/70 bg-warm-50/40 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900">{a.title}</p>
                        <span className="text-[11px] text-slate-500">
                          {new Date(a.publishedAt).toLocaleDateString('en-GB')}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {a.content}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Progress Updates History */}
          <section className="card-padded space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Progress Updates ({data.progressUpdates.length})
            </h2>

            {data.progressUpdates.length === 0 ? (
              <p className="text-sm text-slate-500">
                No progress updates have been recorded yet.
              </p>
            ) : (
              <div className="space-y-4">
                {data.progressUpdates.map((u) => (
                  <article
                    key={u.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">{u.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge tone="teal">{u.progressPercentage}%</Badge>
                        <span className="text-xs text-slate-500">
                          {new Date(u.updateDate).toLocaleDateString('en-GB')}
                        </span>
                      </div>
                    </div>
                    <p className="whitespace-pre-line text-sm text-slate-700">
                      {u.description}
                    </p>
                    {(u.completedActivities || u.ongoingWork || u.challenges) && (
                      <div className="grid gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-3">
                        {u.completedActivities && (
                          <div>
                            <p className="font-semibold text-emerald-700">
                              Completed Activities
                            </p>
                            <p className="mt-0.5 whitespace-pre-line text-slate-600">
                              {u.completedActivities}
                            </p>
                          </div>
                        )}
                        {u.ongoingWork && (
                          <div>
                            <p className="font-semibold text-sky-700">
                              Ongoing Work
                            </p>
                            <p className="mt-0.5 whitespace-pre-line text-slate-600">
                              {u.ongoingWork}
                            </p>
                          </div>
                        )}
                        {u.challenges && (
                          <div>
                            <p className="font-semibold text-amber-700">
                              Challenges
                            </p>
                            <p className="mt-0.5 whitespace-pre-line text-slate-600">
                              {u.challenges}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* My Verified Contributions on This Project */}
          <section className="card-padded space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Award className="h-4 w-4 text-hope-700" aria-hidden="true" />
              My Verified Contributions ({data.myContributions.length})
            </h2>

            {data.myContributions.length === 0 ? (
              <p className="text-sm text-slate-500">
                No verified contributions have been recorded for you on this project
                yet. Contributions are added and verified by Hope Foundation
                administrators.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.myContributions.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl border border-hope-200 bg-hope-50/40 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{c.title}</p>
                      <span className="text-xs text-slate-500">
                        {new Date(c.contributionDate).toLocaleDateString('en-GB')}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-xs text-slate-700">
                      {c.description}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
