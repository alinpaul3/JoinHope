import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  GitCompare,
  Mail,
  MapPin,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ApplicationStatusBadge,
  Badge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CompatibilityBreakdown,
  CompatibilityScorePill,
} from '../../components/matching/CompatibilityBreakdown';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminProjectMatching } from '../../services/team.service';
import { listAdminProjects } from '../../services/project.service';
import type {
  AdminApplicantMatchRecord,
  AdminProjectMatchingResponse,
  ApplicationStatus,
  Project,
} from '../../types';

export function AdminMatchingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectId = searchParams.get('projectId') ?? '';

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');
  const [sortBy, setSortBy] = useState<'score' | 'appliedAt'>('score');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const [data, setData] = useState<AdminProjectMatchingResponse | null>(null);
  const [selectedApplicant, setSelectedApplicant] =
    useState<AdminApplicantMatchRecord | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const list = await listAdminProjects();
        if (!active) return;
        setProjects(list);
        if (!initialProjectId && list.length > 0) {
          setSelectedProjectId(list[0].id);
        }
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load projects.'));
        }
      } finally {
        if (active) setLoadingProjects(false);
      }
    }

    void loadProjects();
    return () => {
      active = false;
    };
  }, [initialProjectId]);

  const loadMatching = useCallback(async () => {
    if (!selectedProjectId) {
      setData(null);
      return;
    }

    setLoadingMatch(true);
    setError(null);
    try {
      const result = await fetchAdminProjectMatching(selectedProjectId, {
        status: statusFilter,
        sortBy,
        sortOrder,
      });
      setData(result);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to compute applicant matching scores.')
      );
    } finally {
      setLoadingMatch(false);
    }
  }, [selectedProjectId, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    void loadMatching();
  }, [loadMatching]);

  const handleProjectChange = (nextId: string) => {
    setSelectedProjectId(nextId);
    setSelectedApplicant(null);
    setSearchParams(nextId ? { projectId: nextId } : {}, { replace: true });
  };

  if (loadingProjects) {
    return <LoadingSpinner label="Loading projects..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <GitCompare className="h-4 w-4" aria-hidden="true" />
            Decision Support
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Applicant Matching Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare volunteer applicants against project requirements using transparent
            weighted compatibility scores. Scores do not automatically approve or reject
            applications.
          </p>
        </div>

        {selectedProjectId && (
          <div className="flex flex-wrap gap-2">
            <Link to={`/admin/applications?projectId=${selectedProjectId}`}>
              <Button variant="outline">Review Applications</Button>
            </Link>
            <Link to={`/admin/teams?projectId=${selectedProjectId}`}>
              <Button>
                Manage Teams &amp; Allocation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {projects.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No projects available"
          description="Create a volunteering project first to inspect applicant compatibility."
          action={
            <Link to="/admin/projects/new">
              <Button>Create Project</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Controls */}
          <div className="card p-4">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="md:col-span-2">
                <label
                  htmlFor="match-project"
                  className="mb-1 block text-xs font-medium text-slate-500"
                >
                  Select Project
                </label>
                <select
                  id="match-project"
                  value={selectedProjectId}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="match-status"
                  className="mb-1 block text-xs font-medium text-slate-500"
                >
                  Application Status
                </label>
                <select
                  id="match-status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as ApplicationStatus | '')
                  }
                  className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
                >
                  <option value="">All statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="WITHDRAWN">Withdrawn</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="match-sort"
                  className="mb-1 block text-xs font-medium text-slate-500"
                >
                  Sort Applicants
                </label>
                <select
                  id="match-sort"
                  value={`${sortBy}:${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split(':') as [
                      'score' | 'appliedAt',
                      'asc' | 'desc',
                    ];
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
                >
                  <option value="score:desc">Highest match score first</option>
                  <option value="score:asc">Lowest match score first</option>
                  <option value="appliedAt:desc">Newest application first</option>
                  <option value="appliedAt:asc">Oldest application first</option>
                </select>
              </div>
            </div>
          </div>

          {data && (
            <div className="card-padded flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ProjectStatusBadge status={data.project.status} />
                  <Badge tone="slate">{data.project.category}</Badge>
                  <span className="text-xs text-slate-500">
                    {data.project.location}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {data.project.title}
                </h2>
                <p className="text-xs text-slate-600">
                  Required skills:{' '}
                  {data.project.requiredSkills.length > 0
                    ? data.project.requiredSkills.join(', ')
                    : 'None specified'}
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-hope-50 px-4 py-3 text-center">
                <p className="text-xs font-medium text-hope-800">Allocation</p>
                <p className="font-display text-xl font-bold text-hope-900">
                  {data.project.assignedCount} / {data.project.volunteerCapacity}
                </p>
                <p className="text-[11px] text-hope-700">
                  {data.project.remainingCapacity} remaining
                </p>
              </div>
            </div>
          )}

          {loadingMatch ? (
            <LoadingSpinner label="Evaluating applicant compatibility..." />
          ) : !data || data.applicants.length === 0 ? (
            <EmptyState
              icon={GitCompare}
              title="No matching applicants found"
              description={
                statusFilter
                  ? 'No applicants match the selected application status filter.'
                  : 'No volunteers have applied to this project yet.'
              }
            />
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Applicant</th>
                      <th className="px-5 py-3.5">Score</th>
                      <th className="px-5 py-3.5">Matching Skills</th>
                      <th className="px-5 py-3.5">Missing Skills</th>
                      <th className="px-5 py-3.5">App Status</th>
                      <th className="px-5 py-3.5">Allocation</th>
                      <th className="px-5 py-3.5 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {data.applicants.map((applicant) => (
                      <tr key={applicant.applicationId} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {applicant.volunteer.profile?.fullName ||
                              'Profile not completed'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {applicant.volunteer.email}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <CompatibilityScorePill
                            score={applicant.match.compatibilityScore}
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          {applicant.match.matchingSkills.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {applicant.match.matchingSkills.map((s) => (
                                <Badge key={s} tone="emerald">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {applicant.match.missingSkills.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {applicant.match.missingSkills.map((s) => (
                                <Badge key={s} tone="rose">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-emerald-700">None</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <ApplicationStatusBadge
                            status={applicant.applicationStatus}
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          {applicant.isAllocated ? (
                            <Badge tone="teal">
                              {applicant.assignment?.teamName || 'Assigned (No team)'}
                            </Badge>
                          ) : (
                            <span className="text-xs text-slate-500">Unassigned</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedApplicant(applicant)}
                          >
                            Breakdown
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Breakdown Modal */}
      {selectedApplicant && data && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CompatibilityScorePill
                    score={selectedApplicant.match.compatibilityScore}
                  />
                  <ApplicationStatusBadge
                    status={selectedApplicant.applicationStatus}
                  />
                  {selectedApplicant.isAllocated && (
                    <Badge tone="teal">Allocated</Badge>
                  )}
                </div>
                <h2
                  id="match-modal-title"
                  className="mt-1.5 text-lg font-bold text-slate-900"
                >
                  {selectedApplicant.volunteer.profile?.fullName ||
                    selectedApplicant.volunteer.email}
                </h2>
                <p className="text-xs text-slate-500">
                  Compared against {data.project.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApplicant(null)}
                aria-label="Close compatibility modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                <UserCircle2 className="h-10 w-10 shrink-0 text-hope-700" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-slate-700">
                    <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {selectedApplicant.volunteer.email}
                  </p>
                  {selectedApplicant.volunteer.profile ? (
                    <>
                      <p className="flex items-center gap-1.5 text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {selectedApplicant.volunteer.profile.location}
                        {selectedApplicant.volunteer.profile.preferredLocation
                          ? ` (Preferred: ${selectedApplicant.volunteer.profile.preferredLocation})`
                          : ''}
                      </p>
                      <p className="text-xs text-slate-600">
                        Availability:{' '}
                        <strong>
                          {selectedApplicant.volunteer.profile.availability}
                        </strong>
                      </p>
                      {selectedApplicant.volunteer.profile.skills.length > 0 && (
                        <p className="text-xs text-slate-600">
                          Volunteer skills:{' '}
                          {selectedApplicant.volunteer.profile.skills.join(', ')}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-amber-700">
                      This volunteer has not completed their profile yet.
                    </p>
                  )}
                </div>
              </div>

              <CompatibilityBreakdown match={selectedApplicant.match} />

              {selectedApplicant.motivation && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Application Motivation Statement
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                    {selectedApplicant.motivation}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                <Link
                  to={`/admin/applications?projectId=${data.project.id}`}
                >
                  <Button variant="outline">Open in Applications</Button>
                </Link>
                {selectedApplicant.applicationStatus === 'APPROVED' &&
                  !selectedApplicant.isAllocated && (
                    <Link to={`/admin/teams?projectId=${data.project.id}`}>
                      <Button>Go to Volunteer Allocation</Button>
                    </Link>
                  )}
                <Button
                  variant="ghost"
                  onClick={() => setSelectedApplicant(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
