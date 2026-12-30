import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Edit3,
  MapPin,
  Tag,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  Badge,
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import {
  getAdminProjectById,
  updateAdminProjectStatus,
} from '../../services/project.service';
import {
  PROJECT_STATUS_LABELS,
  type Project,
  type ProjectStatus,
} from '../../types';

const STATUS_CHOICES: ProjectStatus[] = [
  'DRAFT',
  'OPEN',
  'ONGOING',
  'COMPLETED',
  'CANCELLED',
];

export function AdminProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus>('DRAFT');
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError('Invalid project identifier.');
        setLoading(false);
        return;
      }

      try {
        const result = await getAdminProjectById(id);
        if (active) {
          setProject(result);
          setSelectedStatus(result.status);
        }
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load project details.'));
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

  const handleStatusUpdate = async (nextStatus: ProjectStatus) => {
    if (!project) return;
    setUpdatingStatus(true);
    setError(null);
    setFeedback(null);

    try {
      const updated = await updateAdminProjectStatus(project.id, nextStatus);
      setProject(updated);
      setSelectedStatus(updated.status);
      setFeedback(
        `Project status updated to ${PROJECT_STATUS_LABELS[updated.status]}.`
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to update project status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project details..." />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Projects
          </Link>
          {project && (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ProjectStatusBadge status={project.status} />
                <ParticipationBadge type={project.participationType} />
              </div>
              <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                {project.title}
              </h1>
            </>
          )}
        </div>

        {project && (
          <div className="flex flex-wrap gap-2">
            {project.status === 'DRAFT' && (
              <Button
                variant="secondary"
                isLoading={updatingStatus}
                onClick={() => handleStatusUpdate('OPEN')}
              >
                Publish Project
              </Button>
            )}
            {project.status === 'OPEN' && (
              <Button
                variant="outline"
                isLoading={updatingStatus}
                onClick={() => handleStatusUpdate('DRAFT')}
              >
                Unpublish
              </Button>
            )}
            <Link to={`/admin/applications?projectId=${project.id}`}>
              <Button variant="outline">Applications</Button>
            </Link>
            <Link to={`/admin/matching?projectId=${project.id}`}>
              <Button variant="outline">Matching</Button>
            </Link>
            <Link to={`/admin/teams?projectId=${project.id}`}>
              <Button variant="outline">Teams &amp; Allocation</Button>
            </Link>
            <Link to={`/admin/projects/${project.id}/lifecycle`}>
              <Button variant="secondary">Lifecycle &amp; Closure</Button>
            </Link>
            <Link to={`/admin/projects/${project.id}/edit`}>
              <Button>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit Project
              </Button>
            </Link>
          </div>
        )}
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {project && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main description column */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Project Description
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {project.description}
              </p>
            </div>

            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Objectives</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {project.objectives}
              </p>
            </div>

            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Required Skills
              </h2>
              {project.requiredSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.requiredSkills.map((skill) => (
                    <Badge key={skill} tone="teal">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No specific skills listed for this project.
                </p>
              )}
            </div>
          </div>

          {/* Metadata & status column */}
          <div className="space-y-6">
            <div className="card-padded space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Key Information
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Category</dt>
                    <dd className="font-medium text-slate-900">{project.category}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-900">{project.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Volunteers Required</dt>
                    <dd className="font-medium text-slate-900">
                      {project.volunteerCapacity}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Start Date</dt>
                    <dd className="font-medium text-slate-900">
                      {new Date(project.startDate).toLocaleDateString('en-GB')}
                    </dd>
                  </div>
                </div>
                {project.endDate && (
                  <div className="flex items-start gap-2.5">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500">End Date</dt>
                      <dd className="font-medium text-slate-900">
                        {new Date(project.endDate).toLocaleDateString('en-GB')}
                      </dd>
                    </div>
                  </div>
                )}
                {project.expectedDuration && (
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500">Expected Duration</dt>
                      <dd className="font-medium text-slate-900">
                        {project.expectedDuration}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-warm-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Application Deadline</dt>
                    <dd className="font-medium text-slate-900">
                      {new Date(project.applicationDeadline).toLocaleDateString('en-GB')}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
                <p>Created by: {project.creator.email}</p>
                <p className="mt-1">
                  Created: {new Date(project.createdAt).toLocaleString('en-GB')}
                </p>
                <p className="mt-1">
                  Last updated: {new Date(project.updatedAt).toLocaleString('en-GB')}
                </p>
              </div>
            </div>

            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Update Project Status
              </h2>
              <p className="text-xs text-slate-500">
                Update the project status manually. To formally complete and close
                a project with verification and team release, use{' '}
                <Link
                  to={`/admin/projects/${project.id}/lifecycle`}
                  className="font-medium text-hope-700 hover:underline"
                >
                  Lifecycle &amp; Closure
                </Link>
                .
              </p>
              <select
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as ProjectStatus)
                }
                aria-label="Select project status"
                className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
              >
                {STATUS_CHOICES.map((status) => (
                  <option key={status} value={status}>
                    {PROJECT_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <Button
                className="w-full"
                variant="outline"
                disabled={selectedStatus === project.status}
                isLoading={updatingStatus}
                onClick={() => handleStatusUpdate(selectedStatus)}
              >
                Apply Status Change
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
