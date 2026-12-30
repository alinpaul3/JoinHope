import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  History,
  MapPin,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  Badge,
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchMyAssignedProjects } from '../../services/lifecycle.service';
import type { VolunteerAssignedProjectItem } from '../../types';

function ProjectLifecycleCard({ item }: { item: VolunteerAssignedProjectItem }) {
  const isReleased = item.status === 'RELEASED';
  return (
    <article className="card flex h-full flex-col p-6 transition-colors hover:border-hope-300">
      <div className="flex flex-wrap items-center gap-2">
        <ProjectStatusBadge status={item.project.status} />
        <ParticipationBadge type={item.project.participationType} />
        {isReleased && <Badge tone="slate">Historical</Badge>}
      </div>

      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-hope-700">
        {item.project.category}
      </p>
      <h3 className="mt-1 text-lg font-bold text-slate-900">
        {item.project.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
        {item.project.description}
      </p>

      {/* Progress Bar */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span>Official Progress</span>
          <span>{item.project.progressPercentage}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              item.project.status === 'COMPLETED' ? 'bg-emerald-600' : 'bg-hope-600'
            }`}
            style={{ width: `${item.project.progressPercentage}%` }}
          />
        </div>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <dd>{item.project.location}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <dd>{item.team ? `Team: ${item.team.name}` : 'No team assigned'}</dd>
        </div>
        <div className="text-[11px] text-slate-500">
          {item.project._count.progressUpdates} updates ·{' '}
          {item.project._count.milestones} milestones ·{' '}
          {item.project._count.announcements} announcements
        </div>
      </dl>

      {item.project.completionRecord && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          Completed{' '}
          {new Date(
            item.project.completionRecord.completionDate
          ).toLocaleDateString('en-GB')}
        </p>
      )}

      <div className="mt-auto pt-5">
        <Link to={`/volunteer/projects/${item.project.id}`} className="block">
          <Button variant="outline" className="w-full">
            {isReleased || item.project.status === 'COMPLETED'
              ? 'View Participation Record'
              : 'Open Project Workspace'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </article>
  );
}

export function MyProjectsPage() {
  const [activeProjects, setActiveProjects] = useState<
    VolunteerAssignedProjectItem[]
  >([]);
  const [completedProjects, setCompletedProjects] = useState<
    VolunteerAssignedProjectItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchMyAssignedProjects();
        if (active) {
          setActiveProjects(result.activeProjects);
          setCompletedProjects(result.completedProjects);
        }
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load your projects.'));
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
    return <LoadingSpinner label="Loading your projects..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-hope-700">Volunteer Workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Projects &amp; Participation History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track official progress, milestones, and team announcements for active
            projects, and access historical records from completed projects.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/volunteer/feedback">
            <Button variant="outline">Project Feedback</Button>
          </Link>
          <Link to="/volunteer/certificates">
            <Button variant="outline">My Certificates</Button>
          </Link>
          <Link to="/volunteer/contributions">
            <Button variant="outline">My Contributions</Button>
          </Link>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <FolderKanban className="h-5 w-5 text-hope-700" aria-hidden="true" />
          Active Projects ({activeProjects.length})
        </h2>

        {activeProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No active project assignments"
            description="Once an administrator approves your application and allocates you to a project, it will appear here with progress updates and announcements."
            action={
              <Link to="/volunteer/opportunities">
                <Button>Browse Opportunities</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {activeProjects.map((item) => (
              <ProjectLifecycleCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <History className="h-5 w-5 text-slate-600" aria-hidden="true" />
          Completed Projects &amp; History ({completedProjects.length})
        </h2>

        {completedProjects.length === 0 ? (
          <div className="card-padded flex items-center gap-3 text-sm text-slate-600">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            Completed or previously assigned projects will remain preserved here for
            your participation history.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {completedProjects.map((item) => (
              <ProjectLifecycleCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
