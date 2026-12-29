import type { ReactNode } from 'react';
import {
  APPLICATION_STATUS_LABELS,
  PARTICIPATION_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  type ApplicationStatus,
  type ParticipationType,
  type ProjectStatus,
} from '../../types';

type BadgeTone = 'slate' | 'emerald' | 'sky' | 'teal' | 'rose' | 'amber';

const toneClasses: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  teal: 'bg-hope-50 text-hope-800 ring-hope-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  amber: 'bg-warm-50 text-warm-700 ring-warm-200',
};

export function Badge({
  tone = 'slate',
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

const statusToneMap: Record<ProjectStatus, BadgeTone> = {
  DRAFT: 'slate',
  OPEN: 'emerald',
  ONGOING: 'sky',
  COMPLETED: 'teal',
  CANCELLED: 'rose',
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge tone={statusToneMap[status]}>{PROJECT_STATUS_LABELS[status]}</Badge>;
}

const participationToneMap: Record<ParticipationType, BadgeTone> = {
  ON_SITE: 'amber',
  REMOTE: 'sky',
  HYBRID: 'teal',
};

export function ParticipationBadge({ type }: { type: ParticipationType }) {
  return (
    <Badge tone={participationToneMap[type]}>{PARTICIPATION_TYPE_LABELS[type]}</Badge>
  );
}

const applicationStatusToneMap: Record<ApplicationStatus, BadgeTone> = {
  PENDING: 'amber',
  APPROVED: 'emerald',
  REJECTED: 'rose',
  WITHDRAWN: 'slate',
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge tone={applicationStatusToneMap[status]}>
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}
