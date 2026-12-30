import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Edit3,
  Lock,
  Megaphone,
  Milestone,
  PlusCircle,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ProjectStatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Select } from '../../components/common/Select';
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import {
  closeAdminProject,
  createAdminAnnouncement,
  createAdminContribution,
  createAdminMilestone,
  createAdminProgressUpdate,
  deleteAdminAnnouncement,
  deleteAdminMilestone,
  fetchAdminProjectLifecycle,
  updateAdminAnnouncement,
  updateAdminContribution,
  updateAdminMilestone,
} from '../../services/lifecycle.service';
import {
  MILESTONE_STATUS_LABELS,
  type AdminProjectLifecycleData,
  type MilestoneStatus,
  type ProjectAnnouncementRecord,
  type VolunteerContributionRecord,
} from '../../types';

type TabKey = 'progress' | 'announcements' | 'contributions' | 'closure';

const toDateInput = (value: string | null | undefined): string =>
  value ? value.slice(0, 10) : new Date().toISOString().slice(0, 10);

export function AdminProjectLifecyclePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AdminProjectLifecycleData | null>(null);
  const [tab, setTab] = useState<TabKey>('progress');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Progress update form
  const [progTitle, setProgTitle] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [progPct, setProgPct] = useState('0');
  const [progCompleted, setProgCompleted] = useState('');
  const [progOngoing, setProgOngoing] = useState('');
  const [progChallenges, setProgChallenges] = useState('');
  const [progDate, setProgDate] = useState(toDateInput(null));

  // Milestone form
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msDueDate, setMsDueDate] = useState('');
  const [msStatus, setMsStatus] = useState<MilestoneStatus>('UPCOMING');

  // Announcement form & edit
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [editingAnn, setEditingAnn] = useState<ProjectAnnouncementRecord | null>(null);

  // Contribution form & edit
  const [contVolunteerId, setContVolunteerId] = useState('');
  const [contTitle, setContTitle] = useState('');
  const [contDesc, setContDesc] = useState('');
  const [contDate, setContDate] = useState(toDateInput(null));
  const [editingCont, setEditingCont] = useState<VolunteerContributionRecord | null>(null);

  // Closure form
  const [closureSummary, setClosureSummary] = useState('');
  const [objectivesAchieved, setObjectivesAchieved] = useState('');
  const [finalOutcomes, setFinalOutcomes] = useState('');
  const [outstandingTasks, setOutstandingTasks] = useState('');
  const [additionalRemarks, setAdditionalRemarks] = useState('');
  const [completionDate, setCompletionDate] = useState(toDateInput(null));
  const [objectivesVerified, setObjectivesVerified] = useState(false);
  const [acknowledgeOutstanding, setAcknowledgeOutstanding] = useState(false);

  const loadLifecycle = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdminProjectLifecycle(id);
      setData(result);
      setProgPct(String(result.project.progressPercentage));
      if (result.assignments.length > 0 && !contVolunteerId) {
        setContVolunteerId(result.assignments[0].volunteerId);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load project lifecycle data.'));
    } finally {
      setLoading(false);
    }
  }, [id, contVolunteerId]);

  useEffect(() => {
    void loadLifecycle();
  }, [loadLifecycle]);

  const isClosed = data?.project.status === 'COMPLETED';

  // ---- Handlers ----
  const handleAddProgress = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setBusyKey('progress');
    setError(null);
    setFeedback(null);
    try {
      await createAdminProgressUpdate(id, {
        title: progTitle.trim(),
        description: progDesc.trim(),
        progressPercentage: Number(progPct),
        completedActivities: progCompleted.trim() || undefined,
        ongoingWork: progOngoing.trim() || undefined,
        challenges: progChallenges.trim() || undefined,
        updateDate: progDate || undefined,
      });
      setProgTitle('');
      setProgDesc('');
      setProgCompleted('');
      setProgOngoing('');
      setProgChallenges('');
      setFeedback('Progress update published and active volunteers notified.');
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to publish progress update.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddMilestone = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setBusyKey('milestone');
    setError(null);
    setFeedback(null);
    try {
      await createAdminMilestone(id, {
        title: msTitle.trim(),
        description: msDesc.trim() || undefined,
        dueDate: msDueDate || undefined,
        status: msStatus,
      });
      setMsTitle('');
      setMsDesc('');
      setMsDueDate('');
      setMsStatus('UPCOMING');
      setFeedback('Milestone created.');
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to create milestone.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleMilestoneStatus = async (milestoneId: string, status: MilestoneStatus) => {
    if (!id) return;
    setBusyKey(`ms-${milestoneId}`);
    setError(null);
    setFeedback(null);
    try {
      await updateAdminMilestone(id, milestoneId, { status });
      setFeedback(
        status === 'COMPLETED'
          ? 'Milestone marked completed and volunteers notified.'
          : 'Milestone status updated.'
      );
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to update milestone.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteMilestone = async (milestoneId: string) => {
    if (!id || !window.confirm('Delete this milestone?')) return;
    setBusyKey(`del-ms-${milestoneId}`);
    setError(null);
    try {
      await deleteAdminMilestone(id, milestoneId);
      setFeedback('Milestone deleted.');
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to delete milestone.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setBusyKey('announcement');
    setError(null);
    setFeedback(null);
    try {
      if (editingAnn) {
        await updateAdminAnnouncement(id, editingAnn.id, {
          title: annTitle.trim(),
          content: annContent.trim(),
        });
        setFeedback('Announcement updated.');
        setEditingAnn(null);
      } else {
        await createAdminAnnouncement(id, {
          title: annTitle.trim(),
          content: annContent.trim(),
        });
        setFeedback('Announcement published and active volunteers notified.');
      }
      setAnnTitle('');
      setAnnContent('');
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to save announcement.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteAnnouncement = async (annId: string) => {
    if (!id || !window.confirm('Delete this announcement?')) return;
    setBusyKey(`del-ann-${annId}`);
    setError(null);
    try {
      await deleteAdminAnnouncement(id, annId);
      setFeedback('Announcement deleted.');
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to delete announcement.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveContribution = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setBusyKey('contribution');
    setError(null);
    setFeedback(null);
    try {
      if (editingCont) {
        await updateAdminContribution(editingCont.id, {
          title: contTitle.trim(),
          description: contDesc.trim(),
          contributionDate: contDate,
        });
        setFeedback('Contribution record updated.');
        setEditingCont(null);
      } else {
        await createAdminContribution(id, {
          volunteerId: contVolunteerId,
          title: contTitle.trim(),
          description: contDesc.trim(),
          contributionDate: contDate,
        });
        setFeedback('Verified volunteer contribution recorded.');
      }
      setContTitle('');
      setContDesc('');
      setContDate(toDateInput(null));
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to save contribution record.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleCloseProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!objectivesVerified) {
      setError('You must check the verification box confirming project objectives are fulfilled.');
      return;
    }

    const needsAck =
      Boolean(data?.reviewSummary.hasOutstandingMilestones) ||
      Boolean(outstandingTasks.trim());
    if (needsAck && !acknowledgeOutstanding) {
      setError(
        'Outstanding milestones or tasks remain. Please acknowledge why closing the project is still appropriate.'
      );
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to formally close this project? This sets status to COMPLETED, blocks new applications/allocations, releases active assignments (keeping all history), and notifies assigned volunteers.'
    );
    if (!confirmed) return;

    setBusyKey('close');
    setError(null);
    setFeedback(null);
    try {
      const result = await closeAdminProject(id, {
        completionSummary: closureSummary.trim(),
        objectivesAchieved: objectivesAchieved.trim(),
        finalOutcomes: finalOutcomes.trim(),
        outstandingTasks: outstandingTasks.trim() || undefined,
        additionalRemarks: additionalRemarks.trim() || undefined,
        completionDate,
        objectivesVerified: true,
        acknowledgeOutstanding,
      });
      setFeedback(
        `Project formally closed. Released ${result.releasedAssignmentsCount} active assignment(s) and preserved all historical records.`
      );
      await loadLifecycle();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to close project.'));
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project lifecycle..." />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            to={id ? `/admin/projects/${id}` : '/admin/projects'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Project Details
          </Link>
          {data && (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ProjectStatusBadge status={data.project.status} />
                <Badge tone="teal">{data.project.progressPercentage}% complete</Badge>
                {isClosed && <Badge tone="emerald">Closed Historical Record</Badge>}
              </div>
              <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                {data.project.title} — Lifecycle
              </h1>
            </>
          )}
        </div>
        {id && (
          <Link to={`/admin/teams?projectId=${id}`}>
            <Button variant="outline">Teams &amp; Allocation</Button>
          </Link>
        )}
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {data && (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { key: 'progress' as TabKey, label: 'Progress & Milestones', icon: TrendingUp },
              { key: 'announcements' as TabKey, label: `Announcements (${data.announcements.length})`, icon: Megaphone },
              { key: 'contributions' as TabKey, label: `Contributions (${data.contributions.length})`, icon: Award },
              { key: 'closure' as TabKey, label: isClosed ? 'Completion Record' : 'Completion & Closure', icon: Lock },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  tab === key
                    ? 'bg-hope-700 text-white shadow-sm'
                    : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: PROGRESS & MILESTONES */}
          {tab === 'progress' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                {!isClosed && (
                  <form onSubmit={handleAddProgress} className="card-padded space-y-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      Add Progress Update
                    </h2>
                    <Input
                      label="Update title"
                      required
                      value={progTitle}
                      onChange={(e) => setProgTitle(e.target.value)}
                      placeholder="e.g. Week 3 Community Outreach Complete"
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Overall progress (%)"
                        type="number"
                        min={0}
                        max={100}
                        required
                        value={progPct}
                        onChange={(e) => setProgPct(e.target.value)}
                        hint="Reaching 100% never auto-closes the project."
                      />
                      <Input
                        label="Update date"
                        type="date"
                        value={progDate}
                        onChange={(e) => setProgDate(e.target.value)}
                      />
                    </div>
                    <Textarea
                      label="Summary description"
                      required
                      rows={3}
                      value={progDesc}
                      onChange={(e) => setProgDesc(e.target.value)}
                    />
                    <Textarea
                      label="Completed activities (optional)"
                      rows={2}
                      value={progCompleted}
                      onChange={(e) => setProgCompleted(e.target.value)}
                    />
                    <Textarea
                      label="Ongoing work (optional)"
                      rows={2}
                      value={progOngoing}
                      onChange={(e) => setProgOngoing(e.target.value)}
                    />
                    <Textarea
                      label="Challenges (optional)"
                      rows={2}
                      value={progChallenges}
                      onChange={(e) => setProgChallenges(e.target.value)}
                    />
                    <Button type="submit" isLoading={busyKey === 'progress'}>
                      Publish Progress Update
                    </Button>
                  </form>
                )}

                <div className="card-padded space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Progress History ({data.progressUpdates.length})
                  </h2>
                  {data.progressUpdates.length === 0 ? (
                    <p className="text-sm text-slate-500">No updates yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.progressUpdates.map((u) => (
                        <article key={u.id} className="rounded-xl border border-slate-200 p-4 space-y-1.5 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-slate-900">{u.title}</p>
                            <div className="flex items-center gap-2">
                              <Badge tone="teal">{u.progressPercentage}%</Badge>
                              <span className="text-xs text-slate-500">
                                {new Date(u.updateDate).toLocaleDateString('en-GB')}
                              </span>
                            </div>
                          </div>
                          <p className="whitespace-pre-line text-slate-700">{u.description}</p>
                          {u.completedActivities && (
                            <p className="text-xs text-emerald-700">
                              <strong>Completed:</strong> {u.completedActivities}
                            </p>
                          )}
                          {u.ongoingWork && (
                            <p className="text-xs text-sky-700">
                              <strong>Ongoing:</strong> {u.ongoingWork}
                            </p>
                          )}
                          {u.challenges && (
                            <p className="text-xs text-amber-700">
                              <strong>Challenges:</strong> {u.challenges}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-6">
                {!isClosed && (
                  <form onSubmit={handleAddMilestone} className="card-padded space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                      <Milestone className="h-4 w-4 text-hope-700" aria-hidden="true" />
                      Add Milestone
                    </h2>
                    <Input
                      label="Milestone title"
                      required
                      value={msTitle}
                      onChange={(e) => setMsTitle(e.target.value)}
                      placeholder="e.g. Volunteer Induction Completed"
                    />
                    <Textarea
                      label="Description (optional)"
                      rows={2}
                      value={msDesc}
                      onChange={(e) => setMsDesc(e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Target date (optional)"
                        type="date"
                        value={msDueDate}
                        onChange={(e) => setMsDueDate(e.target.value)}
                      />
                      <Select
                        label="Status"
                        value={msStatus}
                        onChange={(e) => setMsStatus(e.target.value as MilestoneStatus)}
                        options={[
                          { value: 'UPCOMING', label: 'Upcoming' },
                          { value: 'IN_PROGRESS', label: 'In Progress' },
                          { value: 'COMPLETED', label: 'Completed' },
                        ]}
                      />
                    </div>
                    <Button type="submit" isLoading={busyKey === 'milestone'}>
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      Create Milestone
                    </Button>
                  </form>
                )}

                <div className="card-padded space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Milestones ({data.milestones.length})
                  </h2>
                  {data.milestones.length === 0 ? (
                    <p className="text-sm text-slate-500">No milestones yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {data.milestones.map((m) => (
                        <li key={m.id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-slate-900">{m.title}</p>
                              {m.description && (
                                <p className="mt-0.5 text-xs text-slate-600">{m.description}</p>
                              )}
                              {m.dueDate && (
                                <p className="mt-1 text-[11px] text-slate-500">
                                  Due: {new Date(m.dueDate).toLocaleDateString('en-GB')}
                                </p>
                              )}
                            </div>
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

                          {!isClosed && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <select
                                value={m.status}
                                disabled={busyKey === `ms-${m.id}`}
                                onChange={(e) =>
                                  handleMilestoneStatus(
                                    m.id,
                                    e.target.value as MilestoneStatus
                                  )
                                }
                                aria-label={`Status for ${m.title}`}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                              >
                                <option value="UPCOMING">Upcoming</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteMilestone(m.id)}
                                disabled={busyKey === `del-ms-${m.id}`}
                                className="ml-auto rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                                aria-label={`Delete ${m.title}`}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANNOUNCEMENTS */}
          {tab === 'announcements' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form onSubmit={handleSaveAnnouncement} className="card-padded space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  {editingAnn ? 'Edit Announcement' : 'Publish Team Announcement'}
                </h2>
                <Input
                  label="Announcement title"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Saturday Briefing Schedule"
                />
                <Textarea
                  label="Message"
                  required
                  rows={5}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Share meeting schedules, instructions, or timeline updates for assigned volunteers."
                />
                <div className="flex gap-2">
                  <Button type="submit" isLoading={busyKey === 'announcement'}>
                    {editingAnn ? 'Save Changes' : 'Publish & Notify Team'}
                  </Button>
                  {editingAnn && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditingAnn(null);
                        setAnnTitle('');
                        setAnnContent('');
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>

              <div className="card-padded space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Announcement History ({data.announcements.length})
                </h2>
                {data.announcements.length === 0 ? (
                  <p className="text-sm text-slate-500">No announcements yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.announcements.map((a) => (
                      <li key={a.id} className="rounded-xl border border-warm-200/80 bg-warm-50/40 p-4 space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-900">{a.title}</p>
                            <p className="text-[11px] text-slate-500">
                              Published {new Date(a.publishedAt).toLocaleString('en-GB')}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAnn(a);
                                setAnnTitle(a.title);
                                setAnnContent(a.content);
                              }}
                              className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-800"
                              aria-label={`Edit ${a.title}`}
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAnnouncement(a.id)}
                              disabled={busyKey === `del-ann-${a.id}`}
                              className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                              aria-label={`Delete ${a.title}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="whitespace-pre-line text-slate-700">{a.content}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: CONTRIBUTIONS */}
          {tab === 'contributions' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form onSubmit={handleSaveContribution} className="card-padded space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  {editingCont ? 'Edit Contribution Record' : 'Record Verified Contribution'}
                </h2>
                {data.assignments.length === 0 ? (
                  <Alert variant="info">
                    No volunteers have been allocated to this project yet. Allocate an
                    approved volunteer first under Teams &amp; Allocation.
                  </Alert>
                ) : (
                  <>
                    {!editingCont && (
                      <Select
                        label="Volunteer"
                        required
                        value={contVolunteerId}
                        onChange={(e) => setContVolunteerId(e.target.value)}
                        options={data.assignments.map((a) => ({
                          value: a.volunteerId,
                          label: `${a.volunteer.volunteerProfile?.fullName || a.volunteer.email} (${a.status})`,
                        }))}
                      />
                    )}
                    <Input
                      label="Contribution title"
                      required
                      value={contTitle}
                      onChange={(e) => setContTitle(e.target.value)}
                      placeholder="e.g. Coordinated food parcel packing shift"
                    />
                    <Input
                      label="Contribution date"
                      type="date"
                      required
                      value={contDate}
                      onChange={(e) => setContDate(e.target.value)}
                    />
                    <Textarea
                      label="Description"
                      required
                      rows={4}
                      value={contDesc}
                      onChange={(e) => setContDesc(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" isLoading={busyKey === 'contribution'}>
                        {editingCont ? 'Save Changes' : 'Record Contribution'}
                      </Button>
                      {editingCont && (
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setEditingCont(null);
                            setContTitle('');
                            setContDesc('');
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </form>

              <div className="card-padded space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Recorded Contributions ({data.contributions.length})
                </h2>
                {data.contributions.length === 0 ? (
                  <p className="text-sm text-slate-500">No contributions recorded yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.contributions.map((c) => (
                      <li key={c.id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-900">{c.title}</p>
                            <p className="text-xs text-hope-700">
                              {c.volunteer?.volunteerProfile?.fullName ||
                                c.volunteer?.email}{' '}
                              · {new Date(c.contributionDate).toLocaleDateString('en-GB')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCont(c);
                              setContTitle(c.title);
                              setContDesc(c.description);
                              setContDate(toDateInput(c.contributionDate));
                            }}
                            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            aria-label={`Edit ${c.title}`}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="whitespace-pre-line text-xs text-slate-700">
                          {c.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: COMPLETION REVIEW & CLOSURE */}
          {tab === 'closure' && (
            <div className="space-y-6">
              {/* Review Summary Snapshot */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card-padded">
                  <p className="text-xs text-slate-500">Progress</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {data.project.progressPercentage}%
                  </p>
                </div>
                <div className="card-padded">
                  <p className="text-xs text-slate-500">Milestones Completed</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {data.reviewSummary.completedMilestones} /{' '}
                    {data.reviewSummary.totalMilestones}
                  </p>
                </div>
                <div className="card-padded">
                  <p className="text-xs text-slate-500">Volunteers (Active / Released)</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {data.reviewSummary.activeAssignments} /{' '}
                    {data.reviewSummary.releasedAssignments}
                  </p>
                </div>
                <div className="card-padded">
                  <p className="text-xs text-slate-500">Contributions Recorded</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {data.reviewSummary.totalContributions}
                  </p>
                </div>
              </div>

              <div className="card-padded space-y-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Original Project Objectives
                </h2>
                <p className="whitespace-pre-line text-sm text-slate-700">
                  {data.project.objectives}
                </p>
              </div>

              {isClosed && data.completionRecord ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    <div>
                      <h2 className="text-lg font-bold">
                        Project Formally Closed &amp; Completed
                      </h2>
                      <p className="text-xs text-emerald-800">
                        Approved by {data.completionRecord.closer?.email ?? 'Administrator'} on{' '}
                        {new Date(data.completionRecord.closedAt).toLocaleString('en-GB')}
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                        Completion Summary
                      </p>
                      <p className="mt-1 whitespace-pre-line text-emerald-950">
                        {data.completionRecord.completionSummary}
                      </p>
                    </div>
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
                    {data.completionRecord.outstandingTasks && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                          Documented Outstanding Tasks
                        </p>
                        <p className="mt-1 whitespace-pre-line text-emerald-950">
                          {data.completionRecord.outstandingTasks}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCloseProject} className="card-padded space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900">
                      Formal Project Completion &amp; Closure Approval
                    </h2>
                    <p className="text-sm text-slate-600">
                      Closing a project sets status to <strong>COMPLETED</strong>, blocks
                      new applications and allocations, releases active assignments
                      without deleting historical records, and notifies all assigned
                      volunteers.
                    </p>
                  </div>

                  {data.reviewSummary.hasOutstandingMilestones && (
                    <Alert variant="warning" title="Incomplete milestones remain">
                      <span className="inline-flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {data.reviewSummary.incompleteMilestones} milestone(s) are not yet
                        marked Completed. Resolve them first or document why closure is
                        still appropriate below.
                      </span>
                    </Alert>
                  )}

                  <Input
                    label="Completion date"
                    type="date"
                    required
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                  />
                  <Textarea
                    label="Completion summary"
                    required
                    rows={3}
                    value={closureSummary}
                    onChange={(e) => setClosureSummary(e.target.value)}
                  />
                  <Textarea
                    label="Objectives achieved"
                    required
                    rows={3}
                    value={objectivesAchieved}
                    onChange={(e) => setObjectivesAchieved(e.target.value)}
                  />
                  <Textarea
                    label="Final outcomes"
                    required
                    rows={3}
                    value={finalOutcomes}
                    onChange={(e) => setFinalOutcomes(e.target.value)}
                  />
                  <Textarea
                    label="Outstanding tasks or unresolved issues (optional)"
                    rows={2}
                    value={outstandingTasks}
                    onChange={(e) => setOutstandingTasks(e.target.value)}
                  />
                  <Textarea
                    label="Additional remarks (optional)"
                    rows={2}
                    value={additionalRemarks}
                    onChange={(e) => setAdditionalRemarks(e.target.value)}
                  />

                  <div className="space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
                    <label className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={objectivesVerified}
                        onChange={(e) => setObjectivesVerified(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-hope-700 focus:ring-hope-600"
                      />
                      <span>
                        I explicitly verify that the project objectives and outcomes
                        above have been reviewed and fulfilled.
                      </span>
                    </label>

                    {(data.reviewSummary.hasOutstandingMilestones ||
                      outstandingTasks.trim().length > 0) && (
                      <label className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={acknowledgeOutstanding}
                          onChange={(e) =>
                            setAcknowledgeOutstanding(e.target.checked)
                          }
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span>
                          I acknowledge that outstanding milestones or tasks remain and
                          confirm formal project closure is appropriate.
                        </span>
                      </label>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="danger"
                      isLoading={busyKey === 'close'}
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Approve &amp; Formally Close Project
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
