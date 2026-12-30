import { useEffect, useState, type FormEvent } from 'react';
import { MessageSquareHeart, Star } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Textarea } from '../../components/common/Textarea';
import { extractApiErrorMessage } from '../../services/api';
import {
  fetchMyFeedbackOverview,
  submitVolunteerFeedback,
  updateMyVolunteerFeedback,
} from '../../services/feedback.service';
import type { FeedbackEligibleProject } from '../../types';

export function VolunteerFeedbackPage() {
  const [projects, setProjects] = useState<FeedbackEligibleProject[]>([]);
  const [selectedProject, setSelectedProject] =
    useState<FeedbackEligibleProject | null>(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [suggestions, setSuggestions] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyFeedbackOverview();
      setProjects(data.eligibleProjects);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load feedback options.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openForm = (project: FeedbackEligibleProject) => {
    setSelectedProject(project);
    setError(null);
    setFeedbackMsg(null);
    if (project.existingFeedback) {
      setRating(project.existingFeedback.rating);
      setTitle(project.existingFeedback.title);
      setDescription(project.existingFeedback.description);
      setSuggestions(project.existingFeedback.suggestions ?? '');
    } else {
      setRating(5);
      setTitle('');
      setDescription('');
      setSuggestions('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    setSaving(true);
    setError(null);
    setFeedbackMsg(null);
    try {
      if (selectedProject.existingFeedback) {
        await updateMyVolunteerFeedback(selectedProject.existingFeedback.id, {
          rating,
          title: title.trim(),
          description: description.trim(),
          suggestions: suggestions.trim() || null,
        });
        setFeedbackMsg('Your project feedback has been updated.');
      } else {
        await submitVolunteerFeedback({
          projectId: selectedProject.id,
          rating,
          title: title.trim(),
          description: description.trim(),
          suggestions: suggestions.trim() || undefined,
        });
        setFeedbackMsg('Thank you! Your feedback has been submitted.');
      }
      setSelectedProject(null);
      await load();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to save feedback.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading completed projects..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
          <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
          Share Your Experience
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Project Feedback
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit feedback on completed projects you participated in to help Hope
          Foundation improve coordination and future initiatives.
        </p>
      </div>

      {feedbackMsg && <Alert variant="success">{feedbackMsg}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {selectedProject && (
        <form onSubmit={handleSubmit} className="card-padded space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              {selectedProject.existingFeedback ? 'Edit Feedback' : 'Submit Feedback'} —{' '}
              {selectedProject.title}
            </h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedProject(null)}
            >
              Cancel
            </Button>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-700">
              Overall rating (1–5)
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} out of 5`}
                  className="rounded-lg p-1 hover:bg-warm-50"
                >
                  <Star
                    className={`h-7 w-7 ${
                      value <= rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-700">
                {rating} / 5
              </span>
            </div>
          </div>

          <Input
            label="Feedback title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Well-organised and welcoming team"
          />

          <Textarea
            label="Feedback description"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share your thoughts on project organisation, team coordination, communication, and learning."
          />

          <Textarea
            label="Suggestions for improvement (optional)"
            rows={3}
            value={suggestions}
            onChange={(e) => setSuggestions(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button type="submit" isLoading={saving}>
              {selectedProject.existingFeedback ? 'Save Changes' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title="No completed projects eligible for feedback yet"
          description="Once a project you participated in is formally closed and marked Completed by an administrator, you can submit feedback here."
        />
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <article key={p.id} className="card-padded flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="slate">{p.category}</Badge>
                  {p.existingFeedback ? (
                    <Badge tone="emerald">
                      Submitted ({p.existingFeedback.rating}/5)
                    </Badge>
                  ) : (
                    <Badge tone="amber">Feedback Pending</Badge>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{p.title}</h2>
                <p className="text-xs text-slate-500">
                  {p.location}
                  {p.completionRecord
                    ? ` · Completed ${new Date(p.completionRecord.completionDate).toLocaleDateString('en-GB')}`
                    : ''}
                </p>
                {p.existingFeedback && (
                  <p className="pt-1 text-sm text-slate-700">
                    <strong>{p.existingFeedback.title}:</strong>{' '}
                    {p.existingFeedback.description}
                  </p>
                )}
              </div>

              <Button
                size="sm"
                variant={p.existingFeedback ? 'outline' : 'primary'}
                onClick={() => openForm(p)}
              >
                {p.existingFeedback ? 'Edit Feedback' : 'Give Feedback'}
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
