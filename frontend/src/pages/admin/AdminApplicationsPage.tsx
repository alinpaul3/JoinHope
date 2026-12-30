import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Mail,
  MapPin,
  Phone,
  UserCircle2,
  X,
  XCircle,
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
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import {
  decideAdminApplication,
  fetchAdminApplications,
  fetchAdminApplicationStats,
} from '../../services/admin.service';
import type {
  AdminApplicationRecord,
  AdminApplicationStats,
  ApplicationStatus,
} from '../../types';

export function AdminApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectId = searchParams.get('projectId') ?? '';
  const initialStatus = (searchParams.get('status') ?? '') as ApplicationStatus | '';

  const [applications, setApplications] = useState<AdminApplicationRecord[]>([]);
  const [stats, setStats] = useState<AdminApplicationStats | null>(null);
  const [projectIdFilter, setProjectIdFilter] = useState(initialProjectId);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>(initialStatus);

  const [selectedApplication, setSelectedApplication] =
    useState<AdminApplicationRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);

  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [appList, appStats] = await Promise.all([
        fetchAdminApplications({
          projectId: projectIdFilter,
          status: statusFilter,
        }),
        fetchAdminApplicationStats(),
      ]);
      setApplications(appList);
      setStats(appStats);

      // Keep open modal in sync if still present
      setSelectedApplication((current) =>
        current ? (appList.find((a) => a.id === current.id) ?? current) : null
      );
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load applications data.')
      );
    } finally {
      setLoading(false);
    }
  }, [projectIdFilter, statusFilter]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleFilterChange = (
    nextProjectId: string,
    nextStatus: ApplicationStatus | ''
  ) => {
    setProjectIdFilter(nextProjectId);
    setStatusFilter(nextStatus);
    const params: Record<string, string> = {};
    if (nextProjectId) params.projectId = nextProjectId;
    if (nextStatus) params.status = nextStatus;
    setSearchParams(params, { replace: true });
  };

  const openApplication = (app: AdminApplicationRecord) => {
    setSelectedApplication(app);
    setRejectionReason(app.rejectionReason ?? '');
    setShowRejectBox(false);
    setError(null);
    setFeedback(null);
  };

  const closeModal = () => {
    setSelectedApplication(null);
    setRejectionReason('');
    setShowRejectBox(false);
  };

  const handleDecision = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!selectedApplication) return;

    setDeciding(true);
    setError(null);
    setFeedback(null);

    try {
      const updated = await decideAdminApplication(
        selectedApplication.id,
        decision,
        decision === 'REJECTED' ? rejectionReason : undefined
      );
      setSelectedApplication(updated);
      setShowRejectBox(false);
      setFeedback(
        `Application from ${updated.volunteer.volunteerProfile?.fullName || updated.volunteer.email} has been ${decision.toLowerCase()}.`
      );
      await loadAll();
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to record application decision.')
      );
    } finally {
      setDeciding(false);
    }
  };

  const kpiCards = [
    {
      label: 'Total Applications',
      value: stats?.totalApplications ?? 0,
      icon: ClipboardList,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending Review',
      value: stats?.pendingApplications ?? 0,
      icon: Clock3,
      accent: 'bg-warm-50 text-warm-700',
    },
    {
      label: 'Approved',
      value: stats?.approvedApplications ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Rejected',
      value: stats?.rejectedApplications ?? 0,
      icon: XCircle,
      accent: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-hope-700">Hope Foundation UK</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Application Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review volunteer applications, inspect profiles, and approve or reject
          submissions. Approval does not automatically assign volunteers to project
          teams.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="card-padded flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-slate-600">{label}</p>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-slate-900">
              {value}
            </p>
          </div>
        ))}
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && !selectedApplication && <Alert variant="error">{error}</Alert>}

      {/* Filters */}
      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label
              htmlFor="admin-app-project"
              className="mb-1 block text-xs font-medium text-slate-500"
            >
              Filter by project
            </label>
            <select
              id="admin-app-project"
              value={projectIdFilter}
              onChange={(e) => handleFilterChange(e.target.value, statusFilter)}
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            >
              <option value="">All projects</option>
              {(stats?.byProject ?? []).map((row) => (
                <option key={row.projectId} value={row.projectId}>
                  {row.projectTitle} ({row.total})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="admin-app-status"
              className="mb-1 block text-xs font-medium text-slate-500"
            >
              Filter by status
            </label>
            <select
              id="admin-app-status"
              value={statusFilter}
              onChange={(e) =>
                handleFilterChange(
                  projectIdFilter,
                  e.target.value as ApplicationStatus | ''
                )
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
        </div>
      </div>

      {/* Applications Table */}
      {loading ? (
        <LoadingSpinner label="Loading volunteer applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description={
            projectIdFilter || statusFilter
              ? 'No applications match the selected project or status filter.'
              : 'Submitted volunteer applications will appear here once volunteers apply to open projects.'
          }
          action={
            projectIdFilter || statusFilter ? (
              <Button
                variant="outline"
                onClick={() => handleFilterChange('', '')}
              >
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Applied Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {app.volunteer.volunteerProfile?.fullName ||
                          'Profile not completed'}
                      </p>
                      <p className="text-xs text-slate-500">{app.volunteer.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/admin/projects/${app.project.id}`}
                        className="font-medium text-slate-900 hover:text-hope-700"
                      >
                        {app.project.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {app.project.category} · {app.project.location}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {new Date(app.appliedAt).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-5 py-3.5">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant={app.status === 'PENDING' ? 'primary' : 'outline'}
                        onClick={() => openApplication(app)}
                      >
                        {app.status === 'PENDING' ? 'Review' : 'View Details'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Applications Grouped by Project */}
      {stats && stats.byProject.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Applications by Project
          </h2>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Project</th>
                    <th className="px-5 py-3.5">Project Status</th>
                    <th className="px-5 py-3.5 text-center">Total</th>
                    <th className="px-5 py-3.5 text-center">Pending</th>
                    <th className="px-5 py-3.5 text-center">Approved</th>
                    <th className="px-5 py-3.5 text-center">Rejected</th>
                    <th className="px-5 py-3.5 text-center">Withdrawn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {stats.byProject.map((row) => (
                    <tr key={row.projectId} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        <button
                          type="button"
                          onClick={() =>
                            handleFilterChange(row.projectId, statusFilter)
                          }
                          className="text-left hover:text-hope-700"
                        >
                          {row.projectTitle}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <ProjectStatusBadge status={row.projectStatus} />
                      </td>
                      <td className="px-5 py-3.5 text-center font-semibold text-slate-900">
                        {row.total}
                      </td>
                      <td className="px-5 py-3.5 text-center text-amber-700">
                        {row.pending}
                      </td>
                      <td className="px-5 py-3.5 text-center text-emerald-700">
                        {row.approved}
                      </td>
                      <td className="px-5 py-3.5 text-center text-rose-700">
                        {row.rejected}
                      </td>
                      <td className="px-5 py-3.5 text-center text-slate-500">
                        {row.withdrawn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Applicant Profile & Review Modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationStatusBadge status={selectedApplication.status} />
                  <span className="text-xs text-slate-500">
                    Applied{' '}
                    {new Date(selectedApplication.appliedAt).toLocaleString('en-GB')}
                  </span>
                </div>
                <h2
                  id="review-modal-title"
                  className="mt-1.5 text-lg font-bold text-slate-900"
                >
                  {selectedApplication.volunteer.volunteerProfile?.fullName ||
                    selectedApplication.volunteer.email}
                </h2>
                <p className="text-sm text-slate-600">
                  For: <strong>{selectedApplication.project.title}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close application review modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {error && <Alert variant="error">{error}</Alert>}

              {/* Applicant Profile */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-start gap-3">
                  {selectedApplication.volunteer.volunteerProfile?.profileImage ? (
                    <img
                      src={selectedApplication.volunteer.volunteerProfile.profileImage}
                      alt={selectedApplication.volunteer.volunteerProfile.fullName}
                      className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-hope-50 text-hope-700">
                      <UserCircle2 className="h-7 w-7" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1 text-sm">
                    <p className="font-semibold text-slate-900">
                      {selectedApplication.volunteer.volunteerProfile?.fullName ||
                        'Volunteer profile not yet completed'}
                    </p>
                    <p className="flex items-center gap-1.5 break-all text-slate-600">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      {selectedApplication.volunteer.email}
                    </p>
                    {selectedApplication.volunteer.volunteerProfile?.phone && (
                      <p className="flex items-center gap-1.5 text-slate-600">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        {selectedApplication.volunteer.volunteerProfile.phone}
                      </p>
                    )}
                    {selectedApplication.volunteer.volunteerProfile && (
                      <>
                        <p className="flex items-center gap-1.5 text-slate-600">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          {selectedApplication.volunteer.volunteerProfile.location}
                        </p>
                        <p className="flex items-center gap-1.5 text-slate-600">
                          <CalendarClock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          {selectedApplication.volunteer.volunteerProfile.availability}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {selectedApplication.volunteer.volunteerProfile && (
                  <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
                    {selectedApplication.volunteer.volunteerProfile.skills.length >
                      0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Skills
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {selectedApplication.volunteer.volunteerProfile.skills.map(
                            (skill) => (
                              <Badge key={skill} tone="teal">
                                {skill}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}
                    {selectedApplication.volunteer.volunteerProfile.interests.length >
                      0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Areas of Interest
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {selectedApplication.volunteer.volunteerProfile.interests.map(
                            (interest) => (
                              <Badge key={interest} tone="amber">
                                {interest}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}
                    {selectedApplication.volunteer.volunteerProfile.background && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Background
                        </p>
                        <p className="mt-1 whitespace-pre-line text-slate-700">
                          {selectedApplication.volunteer.volunteerProfile.background}
                        </p>
                      </div>
                    )}
                    {selectedApplication.volunteer.volunteerProfile.bio && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Biography
                        </p>
                        <p className="mt-1 whitespace-pre-line text-slate-700">
                          {selectedApplication.volunteer.volunteerProfile.bio}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Motivation */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Motivation Statement
                </h3>
                <p className="mt-1.5 whitespace-pre-line rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
                  {selectedApplication.motivation ||
                    'No motivation statement was provided.'}
                </p>
              </div>

              {/* Existing Review Outcome */}
              {selectedApplication.status !== 'PENDING' && (
                <Alert
                  variant={
                    selectedApplication.status === 'APPROVED'
                      ? 'success'
                      : selectedApplication.status === 'REJECTED'
                        ? 'error'
                        : 'info'
                  }
                  title={`Status: ${selectedApplication.status}`}
                >
                  {selectedApplication.status === 'WITHDRAWN' ? (
                    <p>
                      This application was withdrawn by the volunteer and cannot be
                      reviewed.
                    </p>
                  ) : (
                    <>
                      <p>
                        Reviewed by{' '}
                        <strong>
                          {selectedApplication.reviewer?.email ?? 'Administrator'}
                        </strong>
                        {selectedApplication.reviewedAt
                          ? ` on ${new Date(selectedApplication.reviewedAt).toLocaleString('en-GB')}`
                          : ''}
                        .
                      </p>
                      {selectedApplication.status === 'REJECTED' &&
                        selectedApplication.rejectionReason && (
                          <p className="mt-1.5">
                            Reason: {selectedApplication.rejectionReason}
                          </p>
                        )}
                    </>
                  )}
                </Alert>
              )}

              {/* Decision Controls (only when PENDING) */}
              {selectedApplication.status === 'PENDING' && (
                <div className="space-y-4 border-t border-slate-200 pt-5">
                  {showRejectBox && (
                    <Textarea
                      label="Rejection reason (optional)"
                      rows={3}
                      maxLength={1000}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Optionally share brief, constructive feedback with the volunteer."
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={closeModal}
                      disabled={deciding}
                    >
                      Cancel
                    </Button>

                    {!showRejectBox ? (
                      <>
                        <Button
                          variant="danger"
                          onClick={() => setShowRejectBox(true)}
                          disabled={deciding}
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          Reject
                        </Button>
                        <Button
                          isLoading={deciding}
                          onClick={() => handleDecision('APPROVED')}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Approve Application
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => setShowRejectBox(false)}
                          disabled={deciding}
                        >
                          Back
                        </Button>
                        <Button
                          variant="danger"
                          isLoading={deciding}
                          onClick={() => handleDecision('REJECTED')}
                        >
                          Confirm Rejection
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
