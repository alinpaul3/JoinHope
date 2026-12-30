import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FolderKanban,
  FolderOpen,
  PlusCircle,
  Users,
  XCircle,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminDashboard } from '../../services/admin.service';
import type { AdminDashboardData } from '../../types';

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchAdminDashboard();
        if (active) setData(result);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load dashboard statistics.')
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
    return <LoadingSpinner label="Loading administrator dashboard..." />;
  }

  const stats = data?.stats ?? {
    totalVolunteers: 0,
    totalProjects: 0,
    openProjects: 0,
    ongoingProjects: 0,
    completedProjects: 0,
    draftProjects: 0,
    cancelledProjects: 0,
  };

  const appStats = data?.applicationStats ?? {
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    withdrawnApplications: 0,
  };

  const statCards = [
    {
      label: 'Total Registered Volunteers',
      value: stats.totalVolunteers,
      icon: Users,
      accent: 'bg-hope-50 text-hope-700',
    },
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      icon: FolderKanban,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Open Projects',
      value: stats.openProjects,
      icon: FolderOpen,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Ongoing Projects',
      value: stats.ongoingProjects,
      icon: Activity,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Completed Projects',
      value: stats.completedProjects,
      icon: CheckCircle2,
      accent: 'bg-warm-50 text-warm-700',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-hope-700">Hope Foundation UK</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Administrator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live overview of registered volunteers and volunteering projects from PostgreSQL.
          </p>
        </div>
        <Link to="/admin/projects/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Project
          </Button>
        </Link>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* KPI Grid (strictly database counts) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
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

      {/* Application Statistics (live from PostgreSQL) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Application Overview
          </h2>
          <Link
            to="/admin/applications"
            className="text-sm font-medium text-hope-700 hover:text-hope-800"
          >
            Manage applications
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Applications',
              value: appStats.totalApplications,
              icon: ClipboardList,
              accent: 'bg-slate-100 text-slate-700',
            },
            {
              label: 'Pending Applications',
              value: appStats.pendingApplications,
              icon: Clock3,
              accent: 'bg-warm-50 text-warm-700',
            },
            {
              label: 'Approved Applications',
              value: appStats.approvedApplications,
              icon: CheckCircle2,
              accent: 'bg-emerald-50 text-emerald-700',
            },
            {
              label: 'Rejected Applications',
              value: appStats.rejectedApplications,
              icon: XCircle,
              accent: 'bg-rose-50 text-rose-700',
            },
          ].map(({ label, value, icon: Icon, accent }) => (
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
      </section>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/admin/projects/new"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Create New Project
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Define objectives, required skills, capacity, and participation format.
          </p>
        </Link>

        <Link
          to="/admin/projects"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Manage Projects
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Edit details, publish or unpublish drafts, and update project statuses.
            {stats.draftProjects > 0 && ` (${stats.draftProjects} draft)`}
          </p>
        </Link>

        <Link
          to="/admin/matching"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Applicant Matching
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Compare applicants with weighted compatibility scores and skill breakdowns.
          </p>
        </Link>

        <Link
          to="/admin/teams"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Teams &amp; Allocation
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Manually allocate approved volunteers within capacity and manage teams.
          </p>
        </Link>

        <Link
          to="/admin/analytics"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Analytics &amp; Reports
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore volunteer, project, application, and contribution charts.
          </p>
        </Link>

        <Link
          to="/admin/faqs"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              FAQ Knowledge Base
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Manage published FAQs used by volunteers and the AI Assistant.
          </p>
        </Link>

        <Link
          to="/admin/feedback"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Project Feedback
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Review ratings and improvement suggestions for completed projects.
          </p>
        </Link>

        <Link
          to="/admin/certificates"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Certificates
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Issue, download, and revoke verifiable PDF volunteer certificates.
          </p>
        </Link>

        <Link
          to="/admin/volunteers"
          className="card-padded group transition-colors hover:border-hope-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Volunteer Management
            </span>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-hope-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Review registered volunteer accounts and profile readiness.
          </p>
        </Link>
      </div>

      {/* Recent project activity */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Recent Project Activity
          </h2>
          {data && data.recentProjects.length > 0 && (
            <Link
              to="/admin/projects"
              className="text-sm font-medium text-hope-700 hover:text-hope-800"
            >
              View all projects
            </Link>
          )}
        </div>

        {!data || data.recentProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects created yet"
            description="Once you create volunteering projects, recent updates and statuses will appear here."
            action={
              <Link to="/admin/projects/new">
                <Button>Create Your First Project</Button>
              </Link>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Project</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Format</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Capacity</th>
                    <th className="px-5 py-3.5">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {data.recentProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        <Link
                          to={`/admin/projects/${project.id}`}
                          className="hover:text-hope-700"
                        >
                          {project.title}
                        </Link>
                        <p className="text-xs font-normal text-slate-500">
                          {project.location}
                        </p>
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
                      <td className="px-5 py-3.5 text-slate-500">
                        {new Date(project.updatedAt).toLocaleDateString('en-GB')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
