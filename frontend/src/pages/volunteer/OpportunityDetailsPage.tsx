import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  Tag,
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
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import { submitVolunteerApplication } from '../../services/application.service';
import { getOpportunityById } from '../../services/opportunity.service';
import type { Opportunity } from '../../types';

export function OpportunityDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [motivation, setMotivation] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError('Invalid project identifier.');
        setLoading(false);
        return;
      }

      try {
        const data = await getOpportunityById(id);
        if (active) setOpportunity(data);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, 'Unable to load opportunity details.')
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
  }, [id]);

  const handleApply = async (event: FormEvent) => {
    event.preventDefault();
    if (!opportunity) return;

    setSubmitError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const created = await submitVolunteerApplication(opportunity.id, motivation);
      setOpportunity({
        ...opportunity,
        myApplication: {
          id: created.id,
          status: created.status,
          appliedAt: created.appliedAt,
          motivation: created.motivation,
          rejectionReason: created.rejectionReason,
          reviewedAt: created.reviewedAt,
        },
      });
      setMotivation('');
      setSuccessMessage('Your application has been submitted and is pending review.');
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, 'Unable to submit your application.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading opportunity details..." />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/volunteer/opportunities"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700 hover:text-hope-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Opportunities
        </Link>

        {opportunity && (
          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectStatusBadge status={opportunity.status} />
              <ParticipationBadge type={opportunity.participationType} />
              {opportunity.myApplication && (
                <ApplicationStatusBadge status={opportunity.myApplication.status} />
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              {opportunity.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-hope-700">
              {opportunity.category}
            </p>
          </div>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {successMessage && (
        <Alert variant="success" title="Application Submitted">
          {successMessage}{' '}
          <Link
            to="/volunteer/applications"
            className="font-semibold underline underline-offset-2"
          >
            View My Applications
          </Link>
        </Alert>
      )}

      {opportunity && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                About This Opportunity
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {opportunity.description}
              </p>
            </div>

            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Project Objectives
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {opportunity.objectives}
              </p>
            </div>

            <div className="card-padded space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Required Skills
              </h2>
              {opportunity.requiredSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {opportunity.requiredSkills.map((skill) => (
                    <Badge key={skill} tone="teal">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No specific skills required — enthusiasm and reliability welcome.
                </p>
              )}
            </div>

            {/* Application Form / Status Box */}
            <div className="card-padded space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Apply for This Opportunity
              </h2>

              {opportunity.myApplication ? (
                <div className="space-y-3">
                  <Alert
                    variant={
                      opportunity.myApplication.status === 'APPROVED'
                        ? 'success'
                        : opportunity.myApplication.status === 'REJECTED'
                          ? 'error'
                          : 'info'
                    }
                    title={
                      opportunity.myApplication.status === 'WITHDRAWN'
                        ? 'You previously withdrew your application'
                        : 'You have already applied for this project'
                    }
                  >
                    <p>
                      Submitted on{' '}
                      <strong>
                        {new Date(
                          opportunity.myApplication.appliedAt
                        ).toLocaleDateString('en-GB')}
                      </strong>
                      . Current status:{' '}
                      <strong className="uppercase">
                        {opportunity.myApplication.status}
                      </strong>
                      .
                    </p>
                    {opportunity.myApplication.status === 'REJECTED' &&
                      opportunity.myApplication.rejectionReason && (
                        <p className="mt-1.5">
                          Feedback: {opportunity.myApplication.rejectionReason}
                        </p>
                      )}
                  </Alert>

                  {opportunity.myApplication.motivation && (
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Your Motivation Statement
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                        {opportunity.myApplication.motivation}
                      </p>
                    </div>
                  )}

                  <Link to="/volunteer/applications" className="inline-block">
                    <Button variant="outline">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Manage in My Applications
                    </Button>
                  </Link>
                </div>
              ) : !opportunity.isAcceptingApplications ? (
                <Alert
                  variant="warning"
                  title={
                    opportunity.closureReason === 'DEADLINE_PASSED'
                      ? 'Application deadline has passed'
                      : 'Applications are closed'
                  }
                >
                  {opportunity.closureReason === 'DEADLINE_PASSED'
                    ? `The deadline for this opportunity was ${new Date(opportunity.applicationDeadline).toLocaleDateString('en-GB')}. It is no longer accepting applications.`
                    : `This project is currently marked as ${opportunity.status.toLowerCase()} and is no longer accepting new applications.`}
                </Alert>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  {submitError && <Alert variant="error">{submitError}</Alert>}

                  <Textarea
                    label="Motivation statement (optional)"
                    rows={4}
                    maxLength={2000}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Share why you are interested in this project and any relevant experience or skills you can bring."
                    hint={`${motivation.length}/2000 characters`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      Administrators will review your application and profile details.
                    </p>
                    <Button type="submit" isLoading={submitting}>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Submit Application
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Sidebar Metadata */}
          <aside className="space-y-6">
            <div className="card-padded space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Key Details
              </h2>
              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start gap-2.5">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Category</dt>
                    <dd className="font-medium text-slate-900">
                      {opportunity.category}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-900">
                      {opportunity.location}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Volunteer Capacity</dt>
                    <dd className="font-medium text-slate-900">
                      {opportunity.volunteerCapacity} volunteers
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Project Dates</dt>
                    <dd className="font-medium text-slate-900">
                      {new Date(opportunity.startDate).toLocaleDateString('en-GB')}
                      {opportunity.endDate
                        ? ` – ${new Date(opportunity.endDate).toLocaleDateString('en-GB')}`
                        : ' (Ongoing)'}
                    </dd>
                  </div>
                </div>
                {opportunity.expectedDuration && (
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500">Expected Duration</dt>
                      <dd className="font-medium text-slate-900">
                        {opportunity.expectedDuration}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-warm-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Application Deadline</dt>
                    <dd className="font-semibold text-warm-700">
                      {new Date(
                        opportunity.applicationDeadline
                      ).toLocaleDateString('en-GB')}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
