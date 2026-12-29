import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FolderKanban,
  HeartHandshake,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-hope-950 via-hope-900 to-hope-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-hope-200 ring-1 ring-inset ring-white/20">
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              Hope Foundation (UK)
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Connecting compassionate people with meaningful community impact.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-hope-100">
              JoinHope is Hope Foundation&apos;s centralised volunteer engagement and
              project management platform. Build your volunteer profile today while
              our administrators prepare upcoming community initiatives.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link
                  to={
                    user.role === 'ADMIN'
                      ? '/admin/dashboard'
                      : '/volunteer/dashboard'
                  }
                >
                  <Button size="lg" variant="secondary">
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" variant="secondary">
                      Register as a Volunteer
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                    >
                      Sign in
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Core Phase 1 Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            One platform for volunteers and coordinators
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Phase 1 establishes secure identity management, volunteer profiles, and
            structured project administration across the organisation.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hope-50 text-hope-700">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Volunteer Profiles
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Share your skills, areas of interest, location, and availability so
              Hope Foundation can connect you with suitable initiatives as projects
              launch.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warm-50 text-warm-700">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Project Management
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Administrators create, publish, and track on-site, remote, and hybrid
              volunteering projects with clear objectives, capacities, and deadlines.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Verified Access Control
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Secured with Firebase Authentication and backend-enforced role
              permissions protecting every volunteer profile and administrative action.
            </p>
          </div>
        </div>
      </section>

      {/* What's Next Roadmap */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-hope-50 p-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-hope-700">
                Coming in Upcoming Phases
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Opportunity discovery, smart matching &amp; AI guidance
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Create your volunteer profile now so you are ready when public project
                browsing, applications, team coordination, and the JoinHope Virtual
                Assistant roll out in future phases.
              </p>
            </div>
            {!user && (
              <Link to="/register" className="shrink-0">
                <Button>Create Volunteer Account</Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
