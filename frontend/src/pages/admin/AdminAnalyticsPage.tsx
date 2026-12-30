import { useCallback, useEffect, useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import {
  BarChartCard,
  DonutChartCard,
  LineTrendCard,
} from '../../components/analytics/AnalyticsCharts';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminAnalytics } from '../../services/analytics.service';
import type { AdminAnalyticsData, ProjectStatus } from '../../types';

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<ProjectStatus | ''>('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdminAnalytics({
        startDate,
        endDate,
        projectId,
        category,
        status,
      });
      setData(result);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load analytics data.'));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, projectId, category, status]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const hasFilters = Boolean(startDate || endDate || projectId || category || status);
  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setProjectId('');
    setCategory('');
    setStatus('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Live PostgreSQL Aggregations
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analytics &amp; Reporting
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time insights into volunteer engagement, projects, applications,
            contributions, and feedback.
          </p>
        </div>
        {hasFilters && (
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="an-start" className="mb-1 block text-xs font-medium text-slate-500">
            Start Date
          </label>
          <input
            id="an-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="an-end" className="mb-1 block text-xs font-medium text-slate-500">
            End Date
          </label>
          <input
            id="an-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />
        </div>
        <div>
          <label htmlFor="an-project" className="mb-1 block text-xs font-medium text-slate-500">
            Project
          </label>
          <select
            id="an-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All projects</option>
            {(data?.filterOptions.projects ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="an-category" className="mb-1 block text-xs font-medium text-slate-500">
            Category
          </label>
          <select
            id="an-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All categories</option>
            {(data?.filterOptions.categories ?? []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="an-status" className="mb-1 block text-xs font-medium text-slate-500">
            Project Status
          </label>
          <select
            id="an-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus | '')}
            className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="OPEN">Open</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading || !data ? (
        <LoadingSpinner label="Aggregating platform analytics..." />
      ) : (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Registered Volunteers', value: data.volunteers.totalRegistered },
              { label: 'Active Volunteers', value: data.volunteers.activeVolunteers },
              { label: 'Total Projects', value: data.projects.total },
              { label: 'Total Applications', value: data.applications.total },
              { label: 'Recorded Contributions', value: data.contributions.total },
            ].map((kpi) => (
              <div key={kpi.label} className="card-padded">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="mt-2 font-display text-3xl font-bold text-slate-900">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Secondary KPIs */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card-padded">
              <p className="text-xs text-slate-500">Completed Project Participants</p>
              <p className="mt-1 font-display text-2xl font-bold text-hope-800">
                {data.volunteers.completedProjectParticipants}
              </p>
            </div>
            <div className="card-padded">
              <p className="text-xs text-slate-500">Feedback Responses</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                {data.feedback.totalResponses}
              </p>
            </div>
            <div className="card-padded">
              <p className="text-xs text-slate-500">Average Feedback Rating</p>
              <p className="mt-1 font-display text-2xl font-bold text-warm-700">
                {data.feedback.totalResponses > 0
                  ? `${data.feedback.averageRating} / 5`
                  : '—'}
              </p>
            </div>
          </div>

          {/* Doughnut charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DonutChartCard
              title="Projects by Status"
              items={[
                { label: 'Open', count: data.projects.byStatus.OPEN },
                { label: 'Ongoing', count: data.projects.byStatus.ONGOING },
                { label: 'Completed', count: data.projects.byStatus.COMPLETED },
                { label: 'Draft', count: data.projects.byStatus.DRAFT },
                { label: 'Cancelled', count: data.projects.byStatus.CANCELLED },
              ]}
            />
            <DonutChartCard
              title="Applications by Status"
              items={[
                { label: 'Pending', count: data.applications.byStatus.PENDING },
                { label: 'Approved', count: data.applications.byStatus.APPROVED },
                { label: 'Rejected', count: data.applications.byStatus.REJECTED },
                { label: 'Withdrawn', count: data.applications.byStatus.WITHDRAWN },
              ]}
            />
          </div>

          {/* Trend line charts */}
          <div className="grid gap-6 lg:grid-cols-3">
            <LineTrendCard
              title="Volunteer Registrations Trend"
              points={data.volunteers.registrationTrend}
              color="#0F766E"
            />
            <LineTrendCard
              title="Application Approvals Trend"
              points={data.applications.approvalTrend}
              color="#0284C7"
            />
            <LineTrendCard
              title="Project Completions Trend"
              points={data.projects.completionTrend}
              color="#059669"
            />
          </div>

          {/* Bar charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <BarChartCard
              title="Participation by Project"
              items={data.projects.participationByProject}
              color="#0F766E"
            />
            <BarChartCard
              title="Contributions by Project"
              items={data.contributions.byProject}
              color="#D97706"
            />
            <BarChartCard
              title="Top Volunteer Skills"
              items={data.volunteers.topSkills}
              color="#0284C7"
            />
            <BarChartCard
              title="Top Volunteer Interests"
              items={data.volunteers.topInterests}
              color="#059669"
            />
          </div>
        </div>
      )}
    </div>
  );
}
