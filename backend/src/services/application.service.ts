import {
  ApplicationStatus,
  NotificationType,
  Prisma,
  ProjectStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { isDeadlinePassed } from '../utils/date';
import {
  AdminListApplicationsQuery,
  CreateApplicationInput,
  ReviewApplicationDecisionInput,
} from '../validators/application.validator';
import { createNotificationSafe } from './notification.service';

const volunteerApplicationSelect = {
  id: true,
  volunteerId: true,
  projectId: true,
  motivation: true,
  status: true,
  rejectionReason: true,
  appliedAt: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
  project: {
    select: {
      id: true,
      title: true,
      category: true,
      location: true,
      participationType: true,
      status: true,
      startDate: true,
      endDate: true,
      expectedDuration: true,
      applicationDeadline: true,
      volunteerCapacity: true,
    },
  },
} as const;

const adminApplicationSelect = {
  id: true,
  volunteerId: true,
  projectId: true,
  motivation: true,
  status: true,
  rejectionReason: true,
  appliedAt: true,
  reviewedAt: true,
  reviewedBy: true,
  createdAt: true,
  updatedAt: true,
  volunteer: {
    select: {
      id: true,
      email: true,
      createdAt: true,
      volunteerProfile: {
        select: {
          fullName: true,
          phone: true,
          location: true,
          skills: true,
          interests: true,
          background: true,
          availability: true,
          bio: true,
          profileImage: true,
          updatedAt: true,
        },
      },
    },
  },
  project: {
    select: {
      id: true,
      title: true,
      category: true,
      location: true,
      participationType: true,
      status: true,
      volunteerCapacity: true,
      applicationDeadline: true,
      startDate: true,
      endDate: true,
    },
  },
  reviewer: {
    select: {
      id: true,
      email: true,
    },
  },
} as const;

export async function submitApplication(
  volunteerId: string,
  input: CreateApplicationInput
) {
  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: {
      id: true,
      title: true,
      status: true,
      applicationDeadline: true,
    },
  });

  if (!project || project.status === ProjectStatus.DRAFT) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  if (project.status !== ProjectStatus.OPEN) {
    throw new ApiError(
      400,
      'This project is no longer open for applications.',
      'PROJECT_NOT_OPEN'
    );
  }

  if (isDeadlinePassed(project.applicationDeadline)) {
    throw new ApiError(
      400,
      'The application deadline for this project has passed.',
      'DEADLINE_PASSED'
    );
  }

  const existing = await prisma.application.findUnique({
    where: {
      volunteerId_projectId: {
        volunteerId,
        projectId: input.projectId,
      },
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (existing) {
    throw new ApiError(
      409,
      existing.status === ApplicationStatus.WITHDRAWN
        ? 'You previously withdrew your application for this project and cannot submit a duplicate application.'
        : 'You have already submitted an application for this project.',
      'DUPLICATE_APPLICATION'
    );
  }

  try {
    return await prisma.application.create({
      data: {
        volunteerId,
        projectId: input.projectId,
        motivation: input.motivation ?? null,
        status: ApplicationStatus.PENDING,
      },
      select: volunteerApplicationSelect,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'You have already submitted an application for this project.',
        'DUPLICATE_APPLICATION'
      );
    }
    throw error;
  }
}

export async function listMyApplications(volunteerId: string) {
  return prisma.application.findMany({
    where: { volunteerId },
    select: volunteerApplicationSelect,
    orderBy: [{ appliedAt: 'desc' }],
  });
}

export async function getMyApplicationById(volunteerId: string, applicationId: string) {
  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      volunteerId,
    },
    select: volunteerApplicationSelect,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.', 'APPLICATION_NOT_FOUND');
  }

  return application;
}

export async function withdrawMyApplication(
  volunteerId: string,
  applicationId: string
) {
  const existing = await prisma.application.findFirst({
    where: {
      id: applicationId,
      volunteerId,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Application not found.', 'APPLICATION_NOT_FOUND');
  }

  if (existing.status !== ApplicationStatus.PENDING) {
    throw new ApiError(
      400,
      'Only pending applications can be withdrawn.',
      'APPLICATION_NOT_WITHDRAWABLE'
    );
  }

  return prisma.application.update({
    where: { id: applicationId },
    data: {
      status: ApplicationStatus.WITHDRAWN,
    },
    select: volunteerApplicationSelect,
  });
}

export async function listApplicationsForAdmin(filters: AdminListApplicationsQuery) {
  const where: Prisma.ApplicationWhereInput = {};

  if (filters.projectId) {
    where.projectId = filters.projectId;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.application.findMany({
    where,
    select: adminApplicationSelect,
    orderBy: [{ appliedAt: 'desc' }],
  });
}

export async function getApplicationByIdForAdmin(applicationId: string) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: adminApplicationSelect,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.', 'APPLICATION_NOT_FOUND');
  }

  return application;
}

export async function decideApplicationForAdmin(
  adminId: string,
  applicationId: string,
  input: ReviewApplicationDecisionInput
) {
  const existing = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      id: true,
      status: true,
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Application not found.', 'APPLICATION_NOT_FOUND');
  }

  if (existing.status !== ApplicationStatus.PENDING) {
    throw new ApiError(
      409,
      `Cannot review an application that is already ${existing.status.toLowerCase()}.`,
      'APPLICATION_ALREADY_FINALIZED'
    );
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.application.update({
      where: { id: applicationId },
      data: {
        status: input.decision,
        rejectionReason:
          input.decision === ApplicationStatus.REJECTED
            ? (input.rejectionReason ?? null)
            : null,
        reviewedAt: new Date(),
        reviewedBy: adminId,
      },
      select: adminApplicationSelect,
    });

    const isApproved = input.decision === ApplicationStatus.APPROVED;
    await createNotificationSafe(
      {
        userId: updated.volunteerId,
        projectId: updated.projectId,
        applicationId: updated.id,
        type: isApproved
          ? NotificationType.APPLICATION_APPROVED
          : NotificationType.APPLICATION_REJECTED,
        title: isApproved
          ? `Application approved: ${updated.project.title}`
          : `Application update: ${updated.project.title}`,
        message: isApproved
          ? `Your application for "${updated.project.title}" has been approved. An administrator will notify you if you are allocated to the project team.`
          : `Your application for "${updated.project.title}" was not successful.${updated.rejectionReason ? ` Feedback: ${updated.rejectionReason}` : ''}`,
        eventKey: `application_decision:${updated.id}:${input.decision}`,
      },
      tx
    );

    return updated;
  });
}

export async function getApplicationStatsForAdmin() {
  const [
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    withdrawnApplications,
    groupedByProjectStatus,
    projects,
  ] = await Promise.all([
    prisma.application.count(),
    prisma.application.count({ where: { status: ApplicationStatus.PENDING } }),
    prisma.application.count({ where: { status: ApplicationStatus.APPROVED } }),
    prisma.application.count({ where: { status: ApplicationStatus.REJECTED } }),
    prisma.application.count({ where: { status: ApplicationStatus.WITHDRAWN } }),
    prisma.application.groupBy({
      by: ['projectId', 'status'],
      _count: { _all: true },
    }),
    prisma.project.findMany({
      select: {
        id: true,
        title: true,
        status: true,
      },
      orderBy: [{ title: 'asc' }],
    }),
  ]);

  const byProjectMap = new Map<
    string,
    {
      projectId: string;
      projectTitle: string;
      projectStatus: ProjectStatus;
      total: number;
      pending: number;
      approved: number;
      rejected: number;
      withdrawn: number;
    }
  >();

  for (const project of projects) {
    byProjectMap.set(project.id, {
      projectId: project.id,
      projectTitle: project.title,
      projectStatus: project.status,
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      withdrawn: 0,
    });
  }

  for (const row of groupedByProjectStatus) {
    const bucket = byProjectMap.get(row.projectId);
    if (!bucket) continue;
    const count = row._count._all;
    bucket.total += count;

    switch (row.status) {
      case ApplicationStatus.PENDING:
        bucket.pending += count;
        break;
      case ApplicationStatus.APPROVED:
        bucket.approved += count;
        break;
      case ApplicationStatus.REJECTED:
        bucket.rejected += count;
        break;
      case ApplicationStatus.WITHDRAWN:
        bucket.withdrawn += count;
        break;
    }
  }

  return {
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    withdrawnApplications,
    byProject: Array.from(byProjectMap.values()),
  };
}
