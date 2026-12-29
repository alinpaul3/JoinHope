import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, PlusCircle, Search } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import {
  listAdminProjects,
  updateAdminProjectStatus,
} from '../../services/project.service';
import type { ParticipationType, Project, ProjectStatus } from '../../types';

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<ParticipationType | ''>('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminProjects({
        search,
        status: statusFilter,
        participationType: typeFilter,
      });
      setProjects(result);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProjects();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const handleStatusChange = async (id: string, nextStatus: ProjectStatus) => {
    setBusyId(id);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminProjectStatus(id, nextStatus);
      setProjects((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setFeedback(
        `"${updated.title}" updated to ${nextStatus.charAt(0) + nextStatus.slice(1).toLowerCase()}.`
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to update project status.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, publish, and track all Hope Foundation volunteering projects.
          </p>
        </div>
        <Link to="/admin/projects/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Project
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, category, or location..."
              aria-label="Search projects"
              className="block w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | '')}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="OPEN">Open</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as ParticipationType | '')
            }
            aria-label="Filter by participation type"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          >
            <option value="">All participation types</option>
            <option value="ON_SITE">On-site</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
          </select>
        </div>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No matching projects found"
          description={
            search || statusFilter || typeFilter
              ? 'Try clearing your filters or search query to see other projects.'
              : 'Create your first volunteering project to start organising Hope Foundation initiatives.'
          }
          action={
            <Link to="/admin/projects/new">
              <Button>Create Project</Button>
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Title &amp; Location</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Format</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Volunteers</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/admin/projects/${project.id}`}
                        className="font-semibold text-slate-900 hover:text-hope-700"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-slate-500">{project.location}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{project.category}</td>
                    <td className="px-5 py-3.5">
                      <ParticipationBadge type={project.participationType} />
                    </td>
                    <td className="px-5 py-3.5">
                      <ProjectStatusBadge status={project.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {project.volunteerCapacity}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {new Date(project.applicationDeadline).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {project.status === 'DRAFT' && (
                          <Button
                            size="sm"
                            variant="outline"
                            isLoading={busyId === project.id}
                            onClick={() => handleStatusChange(project.id, 'OPEN')}
                          >
                            Publish
                          </Button>
                        )}
                        {project.status === 'OPEN' && (
                          <Button
                            size="sm"
                            variant="outline"
                            isLoading={busyId === project.id}
                            onClick={() => handleStatusChange(project.id, 'DRAFT')}
                          >
                            Unpublish
                          </Button>
                        )}
                        <Link to={`/admin/projects/${project.id}`}>
                          <Button size="sm" variant="ghost">
                            View
                          </Button>
                        </Link>
                        <Link to={`/admin/projects/${project.id}/edit`}>
                          <Button size="sm" variant="ghost">
                            Edit
                          </Button>
                        </Link>
                      </div>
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
