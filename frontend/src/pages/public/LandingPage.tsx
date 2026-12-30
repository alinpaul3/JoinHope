import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bot,
  FolderKanban,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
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
              JoinHope is Hope Foundation&apos;s AI-assisted volunteer engagement and
              project management platform. Discover tailored opportunities, collaborate
              with dedicated teams, track your impact, and earn verifiable
              certificates.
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

      {/* Platform Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Everything volunteers and coordinators need in one place
          </h2>
          <p className="mt-3 text-base text-slate-600">
            From discovering the right project to recognising completed community
            impact, JoinHope brings clarity and care to every step.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hope-50 text-hope-700">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Volunteer Profiles &amp; Applications
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Build your profile with skills, interests, location, and availability.
              Browse open opportunities, apply directly, and track application status
              in real time.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warm-50 text-warm-700">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Smart Volunteer Matching
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Receive transparent, weighted project recommendations aligned to your
              skills, interests, schedule, location, and participation preferences.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Teams &amp; Project Tracking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Organise volunteers into teams, share announcements and milestones,
              monitor official progress, and manage project completion responsibly.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              AI Virtual Assistant
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Discover open volunteering projects using natural language and get
              instant answers grounded in Hope Foundation&apos;s published FAQs and
              guidance.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Contributions &amp; Certificates
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Keep a verified record of your volunteering contributions, share
              project feedback, and download publicly verifiable PDF certificates.
            </p>
          </div>

          <div className="card-padded">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Secure &amp; Transparent
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Protected by Firebase Authentication and backend-enforced role-based
              access control so volunteer records and administrative actions stay
              safeguarded.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-hope-50 p-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-hope-700">
                Get Involved
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Ready to make a difference with Hope Foundation (UK)?
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Create your volunteer account to explore open projects, get
                personalised recommendations, and start contributing to communities
                near you or remotely.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {!user && (
                <Link to="/register">
                  <Button>Create Volunteer Account</Button>
                </Link>
              )}
              <Link to="/verify-certificate">
                <Button variant="outline">Verify a Certificate</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
