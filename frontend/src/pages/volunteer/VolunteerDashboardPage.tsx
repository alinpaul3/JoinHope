import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileText,
  MailCheck,
  MapPin,
  RefreshCw,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import {
  ApplicationStatusBadge,
  Badge,
  ParticipationBadge,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { CompatibilityScorePill } from '../../components/matching/CompatibilityBreakdown';
import { useAuth } from '../../hooks/useAuth';
import { extractApiErrorMessage } from '../../services/api';
import {
  listMyApplications,
  withdrawMyApplication,
} from '../../services/application.service';
import { fetchMyRecommendations } from '../../services/matching.service';
import { getMyVolunteerProfile } from '../../services/volunteer.service';
import type {
  RecommendedOpportunity,
  VolunteerApplication,
  VolunteerProfile,
} from '../../types';

export function VolunteerDashboardPage() {
  const { user, firebaseUser, resendVerificationEmail, refreshUser } = useAuth();
  const [profile, setProfile] = useState<VolunteerProfile | null>(null);
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appFeedback, setAppFeedback] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [verificationMsg, setVerificationMsg] = useState<string | null>(null);
  const [verificationErr, setVerificationErr] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [profileData, applicationData, recData] = await Promise.all([
          getMyVolunteerProfile(),
          listMyApplications(),
          fetchMyRecommendations(),
        ]);
        if (active) {
          setProfile(profileData);
          setApplications(applicationData);
          setRecommendations(recData.recommendations.slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load your dashboard.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleWithdraw = async (app: VolunteerApplication) => {
    const confirmed = window.confirm(
      `Withdraw your application for "${app.project.title}"?`
    );
    if (!confirmed) return;

    setWithdrawingId(app.id);
    setError(null);
    setAppFeedback(null);
    try {
      const updated = await withdrawMyApplication(app.id);
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setAppFeedback(`Application for "${updated.project.title}" withdrawn.`);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to withdraw your application.')
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  const handleResend = async () => {
    setVerificationMsg(null);
    setVerificationErr(null);
    setResending(true);
    try {
      await resendVerificationEmail();
      setVerificationMsg('Verification email sent. Please check your inbox.');
    } catch (err) {
      setVerificationErr(
        err instanceof Error ? err.message : 'Unable to send verification email.'
      );
    } finally {
      setResending(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerificationMsg(null);
    setVerificationErr(null);
    setRefreshing(true);
    try {
      const updated = await refreshUser();
      if (updated?.emailVerified) {
        setVerificationMsg('Thank you — your email address is verified.');
      } else {
        setVerificationErr(
          'Your email is not verified yet. Please click the link in your email first.'
        );
      }
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your volunteer dashboard..." />;
  }

  const displayName =
    profile?.fullName || firebaseUser?.displayName || user?.email || 'Volunteer';

  const pendingCount = applications.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-hope-700">Volunteer Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore open Hope Foundation opportunities, track applications, and keep
            your profile up to date.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/volunteer/opportunities">
            <Button>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Browse Opportunities
            </Button>
          </Link>
          <Link to="/volunteer/profile/edit">
            <Button variant="outline">
              {profile ? 'Edit Profile' : 'Complete Profile'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Email verification notice */}
      {user && !user.emailVerified && (
        <Alert variant="warning" title="Please verify your email address">
          <p className="text-sm">
            We sent a verification link to <strong>{user.email}</strong>. Verifying
            your email helps Hope Foundation reach you about your applications.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleResend}
              isLoading={resending}
            >
              <MailCheck className="h-4 w-4" aria-hidden="true" />
              Resend Verification Email
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleRefreshVerification}
              isLoading={refreshing}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              I&apos;ve verified my email
            </Button>
          </div>
          {verificationMsg && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {verificationMsg}
            </p>
          )}
          {verificationErr && (
            <p className="mt-2 text-xs font-medium text-rose-700">
              {verificationErr}
            </p>
          )}
        </Alert>
      )}

      {appFeedback && <Alert variant="success">{appFeedback}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {/* Status Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="card-padded">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Profile Status</span>
            {profile ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            ) : (
              <UserCircle2 className="h-5 w-5 text-warm-600" aria-hidden="true" />
            )}
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900">
            {profile ? 'Saved & Active' : 'Not Created Yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {profile
              ? `Last updated ${new Date(profile.updatedAt).toLocaleDateString('en-GB')}`
              : 'Complete your profile so coordinators can learn about you.'}
          </p>
        </div>

        <div className="card-padded">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              My Applications
            </span>
            <FileText className="h-5 w-5 text-hope-700" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900">
            {applications.length} Submitted
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {pendingCount} pending review
          </p>
        </div>

        <div className="card-padded">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Availability</span>
            <CalendarClock className="h-5 w-5 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900">
            {profile?.availability || '—'}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {profile?.location || 'Add your location in your profile'}
          </p>
        </div>
      </div>

      {/* Recommended Opportunities Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Sparkles className="h-5 w-5 text-hope-700" aria-hidden="true" />
              Recommended Opportunities
            </h2>
            <p className="text-xs text-slate-500">
              Ranked from your profile skills, interests, availability, location &amp; experience.
            </p>
          </div>
          <Link
            to="/volunteer/recommendations"
            className="inline-flex items-center gap-1 text-sm font-medium text-hope-700 hover:text-hope-800"
          >
            View all matches
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!profile && (
          <Alert variant="warning" title="Complete your volunteer profile for better matches">
            You haven&apos;t filled out your profile yet, so compatibility scores currently
            use a neutral baseline.{' '}
            <Link
              to="/volunteer/profile/edit"
              className="font-semibold underline underline-offset-2"
            >
              Complete your profile
            </Link>{' '}
            to add your skills, interests, availability, and preferences.
          </Alert>
        )}

        {recommendations.length === 0 ? (
          <div className="card-padded text-sm text-slate-600">
            No unapplied open recommendations right now.{' '}
            <Link
              to="/volunteer/opportunities"
              className="font-medium text-hope-700 hover:underline"
            >
              Browse all opportunities
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {recommendations.map(({ project, match }) => (
              <article
                key={project.id}
                className="card flex h-full flex-col p-5 transition-colors hover:border-hope-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <CompatibilityScorePill score={match.compatibilityScore} />
                  <ParticipationBadge type={project.participationType} />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {project.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {match.summary}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {project.location} · Apply by{' '}
                  {new Date(project.applicationDeadline).toLocaleDateString('en-GB')}
                </p>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                  <Link to={`/volunteer/opportunities/${project.id}`}>
                    <Button size="sm" variant="outline" className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Link to={`/volunteer/opportunities/${project.id}#apply`}>
                    <Button size="sm" className="w-full">
                      Apply
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* My Applications Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">My Applications</h2>
          {applications.length > 0 && (
            <Link
              to="/volunteer/applications"
              className="inline-flex items-center gap-1 text-sm font-medium text-hope-700 hover:text-hope-800"
            >
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {applications.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No applications submitted yet"
            description="Browse currently open Hope Foundation projects and apply for opportunities that match your availability."
            action={
              <Link to="/volunteer/opportunities">
                <Button>Browse Opportunities</Button>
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
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Applied Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {applications.slice(0, 5).map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        <Link
                          to={`/volunteer/opportunities/${app.project.id}`}
                          className="hover:text-hope-700"
                        >
                          {app.project.title}
                        </Link>
                        <p className="text-xs font-normal text-slate-500">
                          {app.project.category}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {app.project.location}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {new Date(app.appliedAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-5 py-3.5">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/volunteer/opportunities/${app.project.id}`}>
                            <Button size="sm" variant="ghost">
                              View
                            </Button>
                          </Link>
                          {app.status === 'PENDING' && (
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={withdrawingId === app.id}
                              onClick={() => handleWithdraw(app)}
                            >
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Profile Highlights or Completion Callout */}
      {profile ? (
        <div className="card-padded">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Your Profile Highlights
            </h2>
            <Link
              to="/volunteer/profile"
              className="text-sm font-medium text-hope-700 hover:text-hope-800"
            >
              View full profile
            </Link>
          </div>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Skills
              </h3>
              {profile.skills.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge key={skill} tone="teal">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No skills added yet.</p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Areas of Interest
              </h3>
              {profile.interests.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <Badge key={interest} tone="amber">
                      {interest}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No interests added yet.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-hope-200 bg-hope-50/70 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Finish setting up your volunteer profile
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-700">
            Adding your location, skills, areas of interest, and availability helps
            administrators understand your suitability when reviewing your applications.
          </p>
          <Link to="/volunteer/profile/edit" className="mt-4 inline-block">
            <Button>Create My Profile</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
