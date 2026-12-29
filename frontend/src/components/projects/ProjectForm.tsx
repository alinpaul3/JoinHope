import { useState, type FormEvent } from 'react';
import type {
  ParticipationType,
  Project,
  ProjectInput,
  ProjectStatus,
} from '../../types';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { TagInput } from '../common/TagInput';
import { Textarea } from '../common/Textarea';

interface ProjectFormProps {
  initialProject?: Project;
  submitLabel: string;
  onSubmit: (payload: ProjectInput) => Promise<void>;
  onCancel: () => void;
}

const toDateInputValue = (iso: string | null | undefined): string => {
  if (!iso) return '';
  return iso.slice(0, 10);
};

const PARTICIPATION_OPTIONS = [
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft (Unpublished)' },
  { value: 'OPEN', label: 'Open (Published)' },
  { value: 'ONGOING', label: 'Ongoing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function ProjectForm({
  initialProject,
  submitLabel,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [category, setCategory] = useState(initialProject?.category ?? '');
  const [location, setLocation] = useState(initialProject?.location ?? '');
  const [participationType, setParticipationType] = useState<ParticipationType>(
    initialProject?.participationType ?? 'ON_SITE'
  );
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? 'DRAFT');
  const [volunteerCapacity, setVolunteerCapacity] = useState<string>(
    initialProject ? String(initialProject.volunteerCapacity) : '10'
  );
  const [startDate, setStartDate] = useState(toDateInputValue(initialProject?.startDate));
  const [endDate, setEndDate] = useState(toDateInputValue(initialProject?.endDate));
  const [expectedDuration, setExpectedDuration] = useState(
    initialProject?.expectedDuration ?? ''
  );
  const [applicationDeadline, setApplicationDeadline] = useState(
    toDateInputValue(initialProject?.applicationDeadline)
  );
  const [requiredSkills, setRequiredSkills] = useState<string[]>(
    initialProject?.requiredSkills ?? []
  );
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [objectives, setObjectives] = useState(initialProject?.objectives ?? '');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (title.trim().length < 3) {
      next.title = 'Project title must be at least 3 characters.';
    }
    if (category.trim().length < 2) {
      next.category = 'Please enter a project category.';
    }
    if (location.trim().length < 2) {
      next.location = 'Please enter a location (e.g., Manchester, UK or Remote).';
    }
    const capacityNum = Number.parseInt(volunteerCapacity, 10);
    if (!Number.isInteger(capacityNum) || capacityNum < 1 || capacityNum > 1000) {
      next.volunteerCapacity = 'Enter a whole number between 1 and 1,000.';
    }
    if (!startDate) {
      next.startDate = 'Start date is required.';
    }
    if (!applicationDeadline) {
      next.applicationDeadline = 'Application deadline is required.';
    }
    if (startDate && endDate && endDate < startDate) {
      next.endDate = 'End date cannot be earlier than the start date.';
    }
    if (endDate && applicationDeadline && applicationDeadline > endDate) {
      next.applicationDeadline = 'Application deadline cannot be after the end date.';
    }
    if (description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters.';
    }
    if (objectives.trim().length < 10) {
      next.objectives = 'Objectives must be at least 10 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category: category.trim(),
        location: location.trim(),
        participationType,
        status,
        volunteerCapacity: Number.parseInt(volunteerCapacity, 10),
        startDate,
        endDate: endDate || null,
        expectedDuration: expectedDuration.trim() || null,
        applicationDeadline,
        requiredSkills,
        description: description.trim(),
        objectives: objectives.trim(),
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to save project.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {submitError && (
        <Alert variant="error" title="Could not save project">
          {submitError}
        </Alert>
      )}

      <div className="card-padded space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Basic Project Information
          </h2>
          <p className="text-sm text-slate-500">
            Provide clear details so administrators and future volunteers understand the initiative.
          </p>
        </div>

        <Input
          label="Project title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Community Food Bank Support — Camden"
          error={errors.title}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Community Support, Education, Environment"
            error={errors.category}
          />
          <Input
            label="Location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. London, UK or Remote (UK-wide)"
            error={errors.location}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Select
            label="Participation type"
            required
            value={participationType}
            onChange={(e) =>
              setParticipationType(e.target.value as ParticipationType)
            }
            options={PARTICIPATION_OPTIONS}
          />
          <Input
            label="Volunteers required"
            type="number"
            min={1}
            max={1000}
            required
            value={volunteerCapacity}
            onChange={(e) => setVolunteerCapacity(e.target.value)}
            error={errors.volunteerCapacity}
          />
          <Select
            label="Project status"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      <div className="card-padded space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Schedule &amp; Deadlines
          </h2>
          <p className="text-sm text-slate-500">
            Specify the project dates or expected duration along with the application deadline.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Start date"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            error={errors.startDate}
          />
          <Input
            label="End date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            hint="Optional if ongoing"
            error={errors.endDate}
          />
          <Input
            label="Expected duration"
            value={expectedDuration}
            onChange={(e) => setExpectedDuration(e.target.value)}
            placeholder="e.g. 6 weeks, 3 hrs/week"
            hint="Optional"
          />
          <Input
            label="Application deadline"
            type="date"
            required
            value={applicationDeadline}
            onChange={(e) => setApplicationDeadline(e.target.value)}
            error={errors.applicationDeadline}
          />
        </div>
      </div>

      <div className="card-padded space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Description, Objectives &amp; Skills
          </h2>
        </div>

        <Textarea
          label="Description"
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the project context, activities volunteers will undertake, and who it supports."
          error={errors.description}
        />

        <Textarea
          label="Objectives"
          required
          rows={4}
          value={objectives}
          onChange={(e) => setObjectives(e.target.value)}
          placeholder="Outline the measurable outcomes or community impact goals for this project."
          error={errors.objectives}
        />

        <TagInput
          label="Required skills"
          values={requiredSkills}
          onChange={setRequiredSkills}
          placeholder="e.g. First Aid, Event Coordination, Tutoring"
          hint="Press Enter or comma after each skill."
        />
      </div>

      <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
