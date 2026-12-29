import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Compass,
  MapPin,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ApplicationStatusBadge,
  Badge,
  ParticipationBadge,
  ProjectStatusBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { listAvailableOpportunities } from '../../services/opportunity.service';
import type { Opportunity, ParticipationType } from '../../types';

export function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [skill, setSkill] = useState('');
  const [participationType, setParticipationType] = useState<ParticipationType | ''>('');

  const hasActiveFilters = Boolean(
    search.trim() || category || location.trim() || skill.trim() || participationType
  );

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listAvailableOpportunities({
        search,
        category,
        location,
        skill,
        participationType,
      });
      setOpportunities(result.opportunities);
      setCategories(result.categories);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load volunteering opportunities.')
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, location, skill, participationType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOpportunities();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadOpportunities]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setLocation('');
    setSkill('');
    setParticipationType('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-hope-700">Hope Foundation UK</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Volunteering Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse currently open projects accepting volunteer applications.
          </p>
        </div>
        <Link to="/volunteer/applications">
          <Button variant="outline">View My Applications</Button>
        </Link>
      </div>

      {/* Search & Filter Panel */}
      <div className="card p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative md:col-span-2 lg:col-span-2">
            <label htmlFor="opp-search" className="sr-only">
              Search title or description
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="opp-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or description..."
              className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          <div>
            <label htmlFor="opp-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="opp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="opp-location" className="sr-only">
              Filter by location
            </label>
            <input
              id="opp-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location..."
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          <div>
            <label htmlFor="opp-skill" className="sr-only">
              Filter by required skill
            </label>
            <input
              id="opp-skill"
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="Required skill..."
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          <div>
            <label htmlFor="opp-type" className="sr-only">
              Filter by participation type
            </label>
            <select
              id="opp-type"
              value={participationType}
              onChange={(e) =>
                setParticipationType(e.target.value as ParticipationType | '')
              }
              className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            >
              <option value="">All formats</option>
              <option value="ON_SITE">On-site</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {loading
              ? 'Searching opportunities...'
              : `${opportunities.length} open ${opportunities.length === 1 ? 'opportunity' : 'opportunities'} available`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-medium text-hope-700 hover:text-hope-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <LoadingSpinner label="Loading volunteering opportunities..." />
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={
            hasActiveFilters
              ? 'No matching opportunities found'
              : 'No open opportunities right now'
          }
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your search filters to see other open projects.'
              : 'Hope Foundation does not currently have open projects with active deadlines. Please check back soon.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={handleResetFilters}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {opportunities.map((project) => (
            <article
              key={project.id}
              className="card flex h-full flex-col p-6 transition-colors hover:border-hope-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <ProjectStatusBadge status={project.status} />
                  <ParticipationBadge type={project.participationType} />
                </div>
                {project.myApplication && (
                  <ApplicationStatusBadge status={project.myApplication.status} />
                )}
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-hope-700">
                  {project.category}
                </p>
                <h2 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                  {project.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {project.description}
                </p>
              </div>

              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd className="truncate">{project.location}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd>
                    {new Date(project.startDate).toLocaleDateString('en-GB')}
                    {project.endDate
                      ? ` – ${new Date(project.endDate).toLocaleDateString('en-GB')}`
                      : project.expectedDuration
                        ? ` (${project.expectedDuration})`
                        : ' (Ongoing)'}
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd>{project.volunteerCapacity} volunteers needed</dd>
                </div>
                <div className="flex items-center gap-2 text-warm-700">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0 text-warm-600" aria-hidden="true" />
                  <dd className="font-medium">
                    Apply by{' '}
                    {new Date(project.applicationDeadline).toLocaleDateString('en-GB')}
                  </dd>
                </div>
              </dl>

              {project.requiredSkills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.requiredSkills.slice(0, 4).map((item) => (
                    <Badge key={item} tone="teal">
                      {item}
                    </Badge>
                  ))}
                  {project.requiredSkills.length > 4 && (
                    <Badge tone="slate">
                      +{project.requiredSkills.length - 4}
                    </Badge>
                  )}
                </div>
              )}

              <div className="mt-auto pt-5">
                <Link to={`/volunteer/opportunities/${project.id}`} className="block">
                  <Button variant="outline" className="w-full">
                    View Details
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
