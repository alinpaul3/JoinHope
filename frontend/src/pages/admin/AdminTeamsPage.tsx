import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  PlusCircle,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ProjectStatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { listAdminProjects } from '../../services/project.service';
import {
  addMemberToTeam,
  assignVolunteer,
  createTeam,
  deleteTeam,
  fetchProjectAllocationsOverview,
  reassignAssignmentTeam,
  removeAssignmentFromProject,
  removeMemberFromTeam,
  updateTeam,
} from '../../services/team.service';
import type {
  Project,
  ProjectAllocationsOverview,
  ProjectTeamRecord,
} from '../../types';

export function AdminTeamsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectId = searchParams.get('projectId') ?? '';

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);
  const [overview, setOverview] = useState<ProjectAllocationsOverview | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Team creation state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDescription, setNewTeamDescription] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);

  // Team editing state
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editTeamName, setEditTeamName] = useState('');
  const [editTeamDescription, setEditTeamDescription] = useState('');

  // Initial team dropdown when allocating an approved volunteer
  const [allocationTeamChoices, setAllocationTeamChoices] = useState<
    Record<string, string>
  >({});

  // Dropdown selection for adding unassigned allocated volunteer into a team
  const [addMemberChoices, setAddMemberChoices] = useState<Record<string, string>>(
    {}
  );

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

  const loadOverview = useCallback(async () => {
    if (!selectedProjectId) {
      setOverview(null);
      return;
    }

    setLoadingOverview(true);
    setError(null);
    try {
      const result = await fetchProjectAllocationsOverview(selectedProjectId);
      setOverview(result);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load project allocations and teams.')
      );
    } finally {
      setLoadingOverview(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleProjectChange = (nextId: string) => {
    setSelectedProjectId(nextId);
    setFeedback(null);
    setError(null);
    setEditingTeamId(null);
    setSearchParams(nextId ? { projectId: nextId } : {}, { replace: true });
  };

  const handleAllocate = async (volunteerId: string, label: string) => {
    if (!selectedProjectId) return;
    setBusyKey(`alloc-${volunteerId}`);
    setError(null);
    setFeedback(null);
    try {
      const chosenTeam = allocationTeamChoices[volunteerId] || null;
      await assignVolunteer(selectedProjectId, volunteerId, chosenTeam);
      setFeedback(`${label} has been allocated to this project.`);
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to allocate volunteer.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleReassignTeam = async (assignmentId: string, nextTeamId: string) => {
    if (!selectedProjectId) return;
    setBusyKey(`reassign-${assignmentId}`);
    setError(null);
    setFeedback(null);
    try {
      await reassignAssignmentTeam(
        selectedProjectId,
        assignmentId,
        nextTeamId || null
      );
      setFeedback('Team assignment updated.');
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to reassign volunteer team.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveAllocation = async (assignmentId: string, label: string) => {
    if (!selectedProjectId) return;
    const confirmed = window.confirm(
      `Remove ${label} from this project allocation? Their approved application record will be preserved.`
    );
    if (!confirmed) return;

    setBusyKey(`remove-${assignmentId}`);
    setError(null);
    setFeedback(null);
    try {
      await removeAssignmentFromProject(selectedProjectId, assignmentId);
      setFeedback(`${label} removed from project allocation.`);
      await loadOverview();
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to remove volunteer assignment.')
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleCreateTeam = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || newTeamName.trim().length < 2) {
      setError('Team name must be at least 2 characters.');
      return;
    }

    setCreatingTeam(true);
    setError(null);
    setFeedback(null);
    try {
      await createTeam(selectedProjectId, {
        name: newTeamName.trim(),
        description: newTeamDescription.trim() || undefined,
      });
      setNewTeamName('');
      setNewTeamDescription('');
      setFeedback('Project team created successfully.');
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to create team.'));
    } finally {
      setCreatingTeam(false);
    }
  };

  const startEditTeam = (team: ProjectTeamRecord) => {
    setEditingTeamId(team.id);
    setEditTeamName(team.name);
    setEditTeamDescription(team.description ?? '');
  };

  const handleSaveTeamEdit = async (teamId: string) => {
    if (!selectedProjectId || editTeamName.trim().length < 2) {
      setError('Team name must be at least 2 characters.');
      return;
    }

    setBusyKey(`edit-team-${teamId}`);
    setError(null);
    setFeedback(null);
    try {
      await updateTeam(selectedProjectId, teamId, {
        name: editTeamName.trim(),
        description: editTeamDescription.trim() || null,
      });
      setEditingTeamId(null);
      setFeedback('Team details updated.');
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to update team.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteTeam = async (team: ProjectTeamRecord) => {
    if (!selectedProjectId) return;
    const confirmed = window.confirm(
      `Delete team "${team.name}"? Members will stay allocated to the project without a team.`
    );
    if (!confirmed) return;

    setBusyKey(`del-team-${team.id}`);
    setError(null);
    setFeedback(null);
    try {
      await deleteTeam(selectedProjectId, team.id);
      setFeedback(`Team "${team.name}" deleted.`);
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to delete team.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddMemberToTeam = async (teamId: string) => {
    if (!selectedProjectId) return;
    const assignmentId = addMemberChoices[teamId];
    if (!assignmentId) return;

    setBusyKey(`add-member-${teamId}`);
    setError(null);
    setFeedback(null);
    try {
      await addMemberToTeam(selectedProjectId, teamId, assignmentId);
      setAddMemberChoices((prev) => ({ ...prev, [teamId]: '' }));
      setFeedback('Volunteer added to team.');
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to add member to team.'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveFromTeam = async (teamId: string, assignmentId: string) => {
    if (!selectedProjectId) return;
    setBusyKey(`rm-member-${assignmentId}`);
    setError(null);
    setFeedback(null);
    try {
      await removeMemberFromTeam(selectedProjectId, teamId, assignmentId);
      setFeedback('Member removed from team (still allocated to project).');
      await loadOverview();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to remove member from team.'));
    } finally {
      setBusyKey(null);
    }
  };

  if (loadingProjects) {
    return <LoadingSpinner label="Loading projects..." />;
  }

  const assignedPercent = overview
    ? Math.min(
        100,
        Math.round((overview.capacity.assigned / Math.max(1, overview.capacity.total)) * 100)
      )
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Users className="h-4 w-4" aria-hidden="true" />
            Administrator Controlled
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Volunteer Allocation &amp; Teams
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manually allocate approved volunteers within project capacity and organise
            them into teams. Application approval remains strictly separate from
            allocation.
          </p>
        </div>

        {selectedProjectId && (
          <Link to={`/admin/matching?projectId=${selectedProjectId}`}>
            <Button variant="outline">Open Matching Console</Button>
          </Link>
        )}
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {projects.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No projects available"
          description="Create a volunteering project first to allocate approved volunteers and form teams."
          action={
            <Link to="/admin/projects/new">
              <Button>Create Project</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Project selector */}
          <div className="card p-4">
            <label
              htmlFor="teams-project-select"
              className="mb-1 block text-xs font-medium text-slate-500"
            >
              Select Project
            </label>
            <select
              id="teams-project-select"
              value={selectedProjectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100 md:max-w-lg"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.status})
                </option>
              ))}
            </select>
          </div>

          {loadingOverview ? (
            <LoadingSpinner label="Loading allocations and teams..." />
          ) : overview ? (
            <div className="space-y-8">
              {/* Capacity Card */}
              <div className="card-padded space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <ProjectStatusBadge status={overview.project.status} />
                      <Badge tone="slate">{overview.project.category}</Badge>
                    </div>
                    <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                      {overview.project.title}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">
                      Project Capacity
                    </p>
                    <p className="font-display text-2xl font-bold text-slate-900">
                      {overview.capacity.assigned} / {overview.capacity.total}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        overview.capacity.isFull
                          ? 'text-rose-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {overview.capacity.isFull
                        ? 'Capacity reached'
                        : `${overview.capacity.remaining} spots remaining`}
                    </p>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      overview.capacity.isFull ? 'bg-rose-500' : 'bg-hope-600'
                    }`}
                    style={{ width: `${assignedPercent}%` }}
                  />
                </div>
              </div>

              {/* Approved Applicants Ready to Allocate */}
              <section className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Approved Applicants Ready to Allocate (
                    {overview.approvedUnassignedApplicants.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Only volunteers with APPROVED applications appear here. Pending,
                    rejected, and withdrawn applications cannot be allocated.
                  </p>
                </div>

                {overview.approvedUnassignedApplicants.length === 0 ? (
                  <div className="card-padded text-sm text-slate-600">
                    No unassigned approved applicants for this project.{' '}
                    <Link
                      to={`/admin/applications?projectId=${overview.project.id}&status=PENDING`}
                      className="font-medium text-hope-700 hover:underline"
                    >
                      Review pending applications
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-3">Volunteer</th>
                            <th className="px-5 py-3">Skills</th>
                            <th className="px-5 py-3">Availability</th>
                            <th className="px-5 py-3">Optional Initial Team</th>
                            <th className="px-5 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {overview.approvedUnassignedApplicants.map((app) => {
                            const displayName =
                              app.volunteer.volunteerProfile?.fullName ||
                              app.volunteer.email;
                            return (
                              <tr key={app.id}>
                                <td className="px-5 py-3.5">
                                  <p className="font-semibold text-slate-900">
                                    {displayName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {app.volunteer.email}
                                  </p>
                                </td>
                                <td className="px-5 py-3.5">
                                  {app.volunteer.volunteerProfile?.skills?.length ? (
                                    <div className="flex flex-wrap gap-1">
                                      {app.volunteer.volunteerProfile.skills
                                        .slice(0, 3)
                                        .map((s) => (
                                          <Badge key={s} tone="teal">
                                            {s}
                                          </Badge>
                                        ))}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                  )}
                                </td>
                                <td className="px-5 py-3.5 text-xs text-slate-600">
                                  {app.volunteer.volunteerProfile?.availability ||
                                    '—'}
                                </td>
                                <td className="px-5 py-3.5">
                                  <select
                                    value={
                                      allocationTeamChoices[app.volunteerId] ?? ''
                                    }
                                    onChange={(e) =>
                                      setAllocationTeamChoices((prev) => ({
                                        ...prev,
                                        [app.volunteerId]: e.target.value,
                                      }))
                                    }
                                    aria-label={`Select initial team for ${displayName}`}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-hope-600 focus:outline-none"
                                  >
                                    <option value="">No team yet</option>
                                    {overview.teams.map((t) => (
                                      <option key={t.id} value={t.id}>
                                        {t.name}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <Button
                                    size="sm"
                                    disabled={overview.capacity.isFull}
                                    isLoading={
                                      busyKey === `alloc-${app.volunteerId}`
                                    }
                                    onClick={() =>
                                      handleAllocate(app.volunteerId, displayName)
                                    }
                                  >
                                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                                    Allocate
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              {/* Current Project Allocations */}
              <section className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Allocated Volunteers ({overview.assignments.length})
                </h2>

                {overview.assignments.length === 0 ? (
                  <div className="card-padded text-sm text-slate-600">
                    No volunteers have been allocated to this project yet.
                  </div>
                ) : (
                  <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-3">Volunteer</th>
                            <th className="px-5 py-3">Skills</th>
                            <th className="px-5 py-3">Team Assignment</th>
                            <th className="px-5 py-3">Allocated</th>
                            <th className="px-5 py-3 text-right">Remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {overview.assignments.map((assignment) => {
                            const label =
                              assignment.volunteer.volunteerProfile?.fullName ||
                              assignment.volunteer.email;
                            return (
                              <tr key={assignment.id}>
                                <td className="px-5 py-3.5">
                                  <p className="font-semibold text-slate-900">
                                    {label}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {assignment.volunteer.email}
                                  </p>
                                </td>
                                <td className="px-5 py-3.5">
                                  {assignment.volunteer.volunteerProfile?.skills
                                    ?.length ? (
                                    <div className="flex flex-wrap gap-1">
                                      {assignment.volunteer.volunteerProfile.skills
                                        .slice(0, 3)
                                        .map((s) => (
                                          <Badge key={s} tone="teal">
                                            {s}
                                          </Badge>
                                        ))}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                  )}
                                </td>
                                <td className="px-5 py-3.5">
                                  <select
                                    value={assignment.teamId ?? ''}
                                    disabled={
                                      busyKey === `reassign-${assignment.id}`
                                    }
                                    onChange={(e) =>
                                      handleReassignTeam(
                                        assignment.id,
                                        e.target.value
                                      )
                                    }
                                    aria-label={`Assign team for ${label}`}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-hope-600 focus:outline-none"
                                  >
                                    <option value="">Unassigned (no team)</option>
                                    {overview.teams.map((t) => (
                                      <option key={t.id} value={t.id}>
                                        {t.name}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-5 py-3.5 text-xs text-slate-500">
                                  {new Date(
                                    assignment.assignedAt
                                  ).toLocaleDateString('en-GB')}
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                                    isLoading={
                                      busyKey === `remove-${assignment.id}`
                                    }
                                    onClick={() =>
                                      handleRemoveAllocation(assignment.id, label)
                                    }
                                  >
                                    <UserMinus
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    Remove
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              {/* Project Teams Formation & Management */}
              <section className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Project Teams ({overview.teams.length})
                </h2>

                {/* Create Team Form */}
                <form
                  onSubmit={handleCreateTeam}
                  className="card-padded grid gap-4 md:grid-cols-5 md:items-end"
                >
                  <div className="md:col-span-2">
                    <Input
                      label="New team name"
                      required
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="e.g. Outreach Team A"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Input
                      label="Description (optional)"
                      value={newTeamDescription}
                      onChange={(e) => setNewTeamDescription(e.target.value)}
                      placeholder="Brief purpose or focus area"
                    />
                  </div>
                  <Button type="submit" isLoading={creatingTeam}>
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Create Team
                  </Button>
                </form>

                {overview.teams.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No teams created for this project"
                    description="Create named teams above to group allocated volunteers by role, shift, or area."
                  />
                ) : (
                  <div className="grid gap-5 lg:grid-cols-2">
                    {overview.teams.map((team) => {
                      const availableToJoin = overview.assignments.filter(
                        (a) => a.teamId !== team.id
                      );
                      const isEditing = editingTeamId === team.id;

                      return (
                        <div key={team.id} className="card-padded space-y-4">
                          {isEditing ? (
                            <div className="space-y-3">
                              <Input
                                label="Team name"
                                value={editTeamName}
                                onChange={(e) => setEditTeamName(e.target.value)}
                              />
                              <Input
                                label="Description"
                                value={editTeamDescription}
                                onChange={(e) =>
                                  setEditTeamDescription(e.target.value)
                                }
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingTeamId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  isLoading={busyKey === `edit-team-${team.id}`}
                                  onClick={() => handleSaveTeamEdit(team.id)}
                                >
                                  <CheckCircle2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  Save
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-bold text-slate-900">
                                    {team.name}
                                  </h3>
                                  <Badge tone="teal">
                                    {team.memberCount}{' '}
                                    {team.memberCount === 1 ? 'member' : 'members'}
                                  </Badge>
                                </div>
                                {team.description && (
                                  <p className="mt-1 text-xs text-slate-600">
                                    {team.description}
                                  </p>
                                )}
                              </div>
                              <div className="flex shrink-0 gap-1">
                                <button
                                  type="button"
                                  onClick={() => startEditTeam(team)}
                                  aria-label={`Edit ${team.name}`}
                                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                >
                                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTeam(team)}
                                  disabled={busyKey === `del-team-${team.id}`}
                                  aria-label={`Delete ${team.name}`}
                                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-800"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Members */}
                          {team.members.length === 0 ? (
                            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                              No volunteers assigned to this team yet.
                            </p>
                          ) : (
                            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                              {team.members.map((member) => {
                                const memberName =
                                  member.volunteer.volunteerProfile?.fullName ||
                                  member.volunteer.email;
                                return (
                                  <li
                                    key={member.id}
                                    className="flex items-start justify-between gap-2 p-3 text-sm"
                                  >
                                    <div className="min-w-0">
                                      <p className="font-medium text-slate-900">
                                        {memberName}
                                      </p>
                                      <p className="text-xs text-slate-500">
                                        {member.volunteer.email}
                                      </p>
                                      {member.volunteer.volunteerProfile?.skills
                                        ?.length ? (
                                        <div className="mt-1.5 flex flex-wrap gap-1">
                                          {member.volunteer.volunteerProfile.skills
                                            .slice(0, 4)
                                            .map((s) => (
                                              <Badge key={s} tone="slate">
                                                {s}
                                              </Badge>
                                            ))}
                                        </div>
                                      ) : null}
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      isLoading={
                                        busyKey === `rm-member-${member.id}`
                                      }
                                      onClick={() =>
                                        handleRemoveFromTeam(team.id, member.id)
                                      }
                                    >
                                      Remove
                                    </Button>
                                  </li>
                                );
                              })}
                            </ul>
                          )}

                          {/* Add allocated volunteer */}
                          {availableToJoin.length > 0 && (
                            <div className="flex gap-2 pt-1">
                              <select
                                value={addMemberChoices[team.id] ?? ''}
                                onChange={(e) =>
                                  setAddMemberChoices((prev) => ({
                                    ...prev,
                                    [team.id]: e.target.value,
                                  }))
                                }
                                aria-label={`Add allocated volunteer to ${team.name}`}
                                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-hope-600 focus:outline-none"
                              >
                                <option value="">
                                  Select allocated volunteer to add...
                                </option>
                                {availableToJoin.map((a) => (
                                  <option key={a.id} value={a.id}>
                                    {a.volunteer.volunteerProfile?.fullName ||
                                      a.volunteer.email}
                                    {a.team ? ` (currently in ${a.team.name})` : ''}
                                  </option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={!addMemberChoices[team.id]}
                                isLoading={busyKey === `add-member-${team.id}`}
                                onClick={() => handleAddMemberToTeam(team.id)}
                              >
                                Add
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
