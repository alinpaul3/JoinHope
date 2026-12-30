import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Compass,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ParticipationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CompatibilityBreakdown,
  CompatibilityScorePill,
} from '../../components/matching/CompatibilityBreakdown';
import { extractApiErrorMessage } from '../../services/api';
import { fetchMyRecommendations } from '../../services/matching.service';
import type {
  MatchingWeightsConfig,
  ParticipationType,
  RecommendedOpportunity,
} from '../../types';

export function RecommendedOpportunitiesPage() {
  const [items, setItems] = useState<RecommendedOpportunity[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [hasProfile, setHasProfile] = useState(true);
  const [weights, setWeights] = useState<MatchingWeightsConfig | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [participationType, setParticipationType] = useState<ParticipationType | ''>('');
  const [minScore, setMinScore] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasFilters = Boolean(
    search.trim() || category || participationType || minScore > 0
  );

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchMyRecommendations({
        search,
        category,
        participationType,
        minScore,
      });
      setItems(result.recommendations);
      setCategories(result.categories);
      setHasProfile(result.hasProfile);
      setWeights(result.weights);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load project recommendations.')
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, participationType, minScore]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRecommendations();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRecommendations]);

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setParticipationType('');
    setMinScore(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Smart Matching
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Recommended Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Open volunteering projects ranked using our transparent weighted matching
            score. Projects you have already applied to are excluded.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void loadRecommendations()}
            isLoading={loading}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
          <Link to="/volunteer/opportunities">
            <Button variant="outline">
              <Compass className="h-4 w-4" aria-hidden="true" />
              All Opportunities
            </Button>
          </Link>
        </div>
      </div>

      {!hasProfile && (
        <Alert variant="warning" title="Complete your profile for stronger matches">
          You have not created a volunteer profile yet, so missing factors currently
          receive a neutral baseline score.{' '}
          <Link
            to="/volunteer/profile/edit"
            className="font-semibold underline underline-offset-2"
          >
            Complete your profile
          </Link>{' '}
          to personalise your recommendations.
        </Alert>
      )}

      {weights && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-hope-200/80 bg-hope-50/60 px-4 py-2.5 text-xs text-hope-950">
          <span className="font-semibold">Matching Weights:</span>
          <span>Skills {weights.skills}%</span>
          <span>·</span>
          <span>Interests {weights.interests}%</span>
          <span>·</span>
          <span>Availability {weights.availability}%</span>
          <span>·</span>
          <span>Location &amp; Format {weights.locationParticipation}%</span>
          <span>·</span>
          <span>Experience {weights.experience}%</span>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or description..."
              aria-label="Search recommendations"
              className="block w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={participationType}
            onChange={(e) =>
              setParticipationType(e.target.value as ParticipationType | '')
            }
            aria-label="Filter by participation type"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          >
            <option value="">All formats</option>
            <option value="ON_SITE">On-site</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
          </select>

          <select
            value={String(minScore)}
            onChange={(e) => setMinScore(Number(e.target.value))}
            aria-label="Minimum compatibility score"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-hope-600 focus:outline-none focus:ring-2 focus:ring-hope-100"
          >
            <option value="0">Any score (0%+)</option>
            <option value="50">50%+ compatibility</option>
            <option value="70">70%+ compatibility</option>
            <option value="85">85%+ compatibility</option>
          </select>
        </div>

        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-hope-700 hover:text-hope-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <LoadingSpinner label="Calculating compatibility scores..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={
            hasFilters
              ? 'No recommendations match your filters'
              : 'No unapplied open opportunities right now'
          }
          description={
            hasFilters
              ? 'Try lowering the minimum score or clearing filters — you can still browse and apply to any open opportunity.'
              : 'All currently open projects have already received your application, or none are open at the moment.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={handleReset}>
                Clear Filters
              </Button>
            ) : (
              <Link to="/volunteer/opportunities">
                <Button variant="outline">Browse All Opportunities</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map(({ project, match }) => {
            const isExpanded = expandedId === project.id;
            const availabilityFactor = match.factors.find(
              (f) => f.key === 'availability'
            );

            return (
              <article key={project.id} className="card-padded space-y-4">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <CompatibilityScorePill score={match.compatibilityScore} />
                      <ParticipationBadge type={project.participationType} />
                      <Badge tone="slate">{project.category}</Badge>
                    </div>

                    <h2 className="text-xl font-bold text-slate-900">
                      <Link
                        to={`/volunteer/opportunities/${project.id}`}
                        className="hover:text-hope-700"
                      >
                        {project.title}
                      </Link>
                    </h2>

                    <p className="line-clamp-2 text-sm text-slate-600">
                      {project.description}
                    </p>

                    <p className="text-sm text-hope-800">{match.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {project.location}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-warm-700">
                        <CalendarDays className="h-3.5 w-3.5 text-warm-600" aria-hidden="true" />
                        Apply by{' '}
                        {new Date(project.applicationDeadline).toLocaleDateString(
                          'en-GB'
                        )}
                      </span>
                      {availabilityFactor && (
                        <span>
                          Availability:{' '}
                          <strong className="text-slate-800">
                            {availabilityFactor.status === 'UNAVAILABLE'
                              ? 'Neutral (info missing)'
                              : availabilityFactor.status === 'MATCH'
                                ? 'Compatible'
                                : availabilityFactor.status === 'PARTIAL'
                                  ? 'Partial'
                                  : 'Possible conflict'}
                          </strong>
                        </span>
                      )}
                    </div>

                    {(match.matchingSkills.length > 0 ||
                      match.matchingInterests.length > 0) && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {match.matchingSkills.map((skill) => (
                          <Badge key={`s-${skill}`} tone="emerald">
                            Skill: {skill}
                          </Badge>
                        ))}
                        {match.matchingInterests.map((interest) => (
                          <Badge key={`i-${interest}`} tone="amber">
                            Interest: {interest}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col lg:items-stretch">
                    <Link to={`/volunteer/opportunities/${project.id}#apply`}>
                      <Button className="w-full">
                        Apply
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                    <Link to={`/volunteer/opportunities/${project.id}`}>
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : project.id)
                      }
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          Hide Breakdown
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          Why Recommended?
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 pt-4">
                    <CompatibilityBreakdown match={match} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="text-center text-xs text-slate-500">
        Recommendations are suggestions only and do not guarantee placement or
        application approval.{' '}
        <Link
          to="/volunteer/opportunities"
          className="font-medium text-hope-700 hover:underline"
        >
          Browse all open opportunities
        </Link>
        .
      </p>
    </div>
  );
}
