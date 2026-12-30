import {
  AssignmentStatus,
  MilestoneStatus,
  NotificationType,
  Prisma,
  ProjectStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import {
  CloseProjectInput,
  CreateAnnouncementInput,
  CreateContributionInput,
  CreateMilestoneInput,
  CreateProgressUpdateInput,
  ListAdminContributionsQuery,
  UpdateAnnouncementInput,
  UpdateContributionInput,
  UpdateMilestoneInput,
} from '../validators/lifecycle.validator';
import { createNotificationsBulkSafe } from './notification.service';

const userBadgeSelect = {
  id: true,
  email: true,
  volunteerProfile: {
    select: {
      fullName: true,
      location: true,
      skills: true,
      profileImage: true,
    },
  },
} as const;

const contributionSelect = {
  id: true,
  volunteerId: true,
  projectId: true,
  title: true,
  description: true,
  contributionDate: true,
  recordedBy: true,
  createdAt: true,
  updatedAt: true,
  volunteer: { select: userBadgeSelect },
  project: {
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
    },
  },
  recorder: {
    select: {
      id: true,
      email: true,
    },
  },
} as const;

async function getProjectOrThrow(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      title: true,
      description: true,
      objectives: true,
      category: true,
      location: true,
      participationType: true,
      status: true,
      progressPercentage: true,
      volunteerCapacity: true,
      startDate: true,
      endDate: true,
      applicationDeadline: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  return project;
}

async function getActiveAssignedVolunteerIds(
  projectId: string,
  db: Prisma.TransactionClient | typeof prisma = prisma
): Promise<string[]> {
  const rows = await db.projectAssignment.findMany({
    where: {
      projectId,
      status: AssignmentStatus.ACTIVE,
    },
    select: { volunteerId: true },
  });
  return rows.map((r) => r.volunteerId);
}

// ---------------------------------------------------------------------------
// Admin Lifecycle Overview
// ---------------------------------------------------------------------------

export async function getAdminProjectLifecycle(projectId: string) {
  const project = await getProjectOrThrow(projectId);

  const [
    milestones,
    progressUpdates,
    announcements,
    assignments,
    teams,
    contributions,
    completionRecord,
  ] = await Promise.all([
    prisma.projectMilestone.findMany({
      where: { projectId },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
      include: { creator: { select: { id: true, email: true } } },
    }),
    prisma.projectProgressUpdate.findMany({
      where: { projectId },
      orderBy: [{ updateDate: 'desc' }, { createdAt: 'desc' }],
      include: { author: { select: { id: true, email: true } } },
    }),
    prisma.projectAnnouncement.findMany({
      where: { projectId },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      include: { author: { select: { id: true, email: true } } },
    }),
    prisma.projectAssignment.findMany({
      where: { projectId },
      orderBy: [{ status: 'asc' }, { assignedAt: 'asc' }],
      include: {
        volunteer: { select: userBadgeSelect },
        team: { select: { id: true, name: true } },
      },
    }),
    prisma.projectTeam.findMany({
      where: { projectId },
      orderBy: [{ name: 'asc' }],
      include: {
        members: {
          orderBy: [{ status: 'asc' }, { assignedAt: 'asc' }],
          include: {
            volunteer: { select: userBadgeSelect },
          },
        },
      },
    }),
    prisma.volunteerContribution.findMany({
      where: { projectId },
      orderBy: [{ contributionDate: 'desc' }, { createdAt: 'desc' }],
      select: contributionSelect,
    }),
    prisma.projectCompletion.findUnique({
      where: { projectId },
      include: { closer: { select: { id: true, email: true } } },
    }),
  ]);

  const incompleteMilestones = milestones.filter(
    (m) => m.status !== MilestoneStatus.COMPLETED
  );

  return {
    project,
    milestones,
    progressUpdates,
    announcements,
    assignments,
    teams,
    contributions,
    completionRecord,
    reviewSummary: {
      totalMilestones: milestones.length,
      completedMilestones: milestones.length - incompleteMilestones.length,
      incompleteMilestones: incompleteMilestones.length,
      activeAssignments: assignments.filter((a) => a.status === AssignmentStatus.ACTIVE)
        .length,
      releasedAssignments: assignments.filter(
        (a) => a.status === AssignmentStatus.RELEASED
      ).length,
      totalContributions: contributions.length,
      hasOutstandingMilestones: incompleteMilestones.length > 0,
    },
  };
}

// ---------------------------------------------------------------------------
// Progress Updates (Admin write; triggers volunteer notifications)
// ---------------------------------------------------------------------------

export async function addProgressUpdate(
  adminId: string,
  projectId: string,
  input: CreateProgressUpdateInput
) {
  const project = await getProjectOrThrow(projectId);

  if (project.status === ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Cannot add progress updates to a completed project.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  return prisma.$transaction(async (tx) => {
    const update = await tx.projectProgressUpdate.create({
      data: {
        projectId,
        title: input.title,
        description: input.description,
        progressPercentage: input.progressPercentage,
        completedActivities: input.completedActivities ?? null,
        ongoingWork: input.ongoingWork ?? null,
        challenges: input.challenges ?? null,
        updateDate: input.updateDate ?? new Date(),
        createdBy: adminId,
      },
      include: { author: { select: { id: true, email: true } } },
    });

    await tx.project.update({
      where: { id: projectId },
      data: {
        progressPercentage: input.progressPercentage,
      },
    });

    // Do NOT automatically close project even if progressPercentage === 100
    const volunteerIds = await getActiveAssignedVolunteerIds(projectId, tx);
    await createNotificationsBulkSafe(
      volunteerIds.map((volunteerId) => ({
        userId: volunteerId,
        projectId,
        type: NotificationType.PROGRESS_UPDATED,
        title: `Progress update: ${project.title}`,
        message: `${input.title} — Project progress is now ${input.progressPercentage}%.`,
        eventKey: `progress_update:${update.id}:${volunteerId}`,
      })),
      tx
    );

    return update;
  });
}

// ---------------------------------------------------------------------------
// Milestones
// ---------------------------------------------------------------------------

export async function createMilestone(
  adminId: string,
  projectId: string,
  input: CreateMilestoneInput
) {
  const project = await getProjectOrThrow(projectId);
  if (project.status === ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Cannot add milestones to a completed project.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  const isCompleted = input.status === MilestoneStatus.COMPLETED;

  return prisma.$transaction(async (tx) => {
    const milestone = await tx.projectMilestone.create({
      data: {
        projectId,
        title: input.title,
        description: input.description ?? null,
        dueDate: input.dueDate ?? null,
        status: input.status,
        completedAt: isCompleted ? new Date() : null,
        createdBy: adminId,
      },
      include: { creator: { select: { id: true, email: true } } },
    });

    if (isCompleted) {
      const volunteerIds = await getActiveAssignedVolunteerIds(projectId, tx);
      await createNotificationsBulkSafe(
        volunteerIds.map((volunteerId) => ({
          userId: volunteerId,
          projectId,
          type: NotificationType.MILESTONE_COMPLETED,
          title: `Milestone completed: ${project.title}`,
          message: `The milestone "${milestone.title}" has been marked completed.`,
          eventKey: `milestone_completed:${milestone.id}:${volunteerId}`,
        })),
        tx
      );
    }

    return milestone;
  });
}

export async function updateMilestone(
  projectId: string,
  milestoneId: string,
  input: UpdateMilestoneInput
) {
  const project = await getProjectOrThrow(projectId);
  if (project.status === ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Cannot modify milestones on a completed project.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  const existing = await prisma.projectMilestone.findFirst({
    where: { id: milestoneId, projectId },
  });
  if (!existing) {
    throw new ApiError(404, 'Milestone not found.', 'MILESTONE_NOT_FOUND');
  }

  const transitioningToComplete =
    input.status === MilestoneStatus.COMPLETED &&
    existing.status !== MilestoneStatus.COMPLETED;

  const data: Prisma.ProjectMilestoneUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.dueDate !== undefined) data.dueDate = input.dueDate;
  if (input.status !== undefined) {
    data.status = input.status;
    data.completedAt =
      input.status === MilestoneStatus.COMPLETED
        ? (existing.completedAt ?? new Date())
        : null;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.projectMilestone.update({
      where: { id: milestoneId },
      data,
      include: { creator: { select: { id: true, email: true } } },
    });

    if (transitioningToComplete) {
      const volunteerIds = await getActiveAssignedVolunteerIds(projectId, tx);
      await createNotificationsBulkSafe(
        volunteerIds.map((volunteerId) => ({
          userId: volunteerId,
          projectId,
          type: NotificationType.MILESTONE_COMPLETED,
          title: `Milestone completed: ${project.title}`,
          message: `The milestone "${updated.title}" has been completed.`,
          eventKey: `milestone_completed:${updated.id}:${volunteerId}`,
        })),
        tx
      );
    }

    return updated;
  });
}

export async function deleteMilestone(projectId: string, milestoneId: string) {
  const project = await getProjectOrThrow(projectId);
  if (project.status === ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Cannot delete milestones on a completed project.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  const existing = await prisma.projectMilestone.findFirst({
    where: { id: milestoneId, projectId },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Milestone not found.', 'MILESTONE_NOT_FOUND');
  }

  await prisma.projectMilestone.delete({ where: { id: milestoneId } });
  return { deletedMilestoneId: milestoneId };
}

// ---------------------------------------------------------------------------
// Team Announcements
// ---------------------------------------------------------------------------

export async function createAnnouncement(
  adminId: string,
  projectId: string,
  input: CreateAnnouncementInput
) {
  const project = await getProjectOrThrow(projectId);

  return prisma.$transaction(async (tx) => {
    const announcement = await tx.projectAnnouncement.create({
      data: {
        projectId,
        title: input.title,
        content: input.content,
        publishedAt: new Date(),
        createdBy: adminId,
      },
      include: { author: { select: { id: true, email: true } } },
    });

    const volunteerIds = await getActiveAssignedVolunteerIds(projectId, tx);
    await createNotificationsBulkSafe(
      volunteerIds.map((volunteerId) => ({
        userId: volunteerId,
        projectId,
        type: NotificationType.ANNOUNCEMENT_PUBLISHED,
        title: `Announcement: ${project.title}`,
        message: input.title,
        eventKey: `announcement:${announcement.id}:${volunteerId}`,
      })),
      tx
    );

    return announcement;
  });
}

export async function updateAnnouncement(
  projectId: string,
  announcementId: string,
  input: UpdateAnnouncementInput
) {
  const existing = await prisma.projectAnnouncement.findFirst({
    where: { id: announcementId, projectId },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Announcement not found.', 'ANNOUNCEMENT_NOT_FOUND');
  }

  const data: Prisma.ProjectAnnouncementUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.content !== undefined) data.content = input.content;

  return prisma.projectAnnouncement.update({
    where: { id: announcementId },
    data,
    include: { author: { select: { id: true, email: true } } },
  });
}

export async function deleteAnnouncement(projectId: string, announcementId: string) {
  const existing = await prisma.projectAnnouncement.findFirst({
    where: { id: announcementId, projectId },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Announcement not found.', 'ANNOUNCEMENT_NOT_FOUND');
  }

  await prisma.projectAnnouncement.delete({ where: { id: announcementId } });
  return { deletedAnnouncementId: announcementId };
}

// ---------------------------------------------------------------------------
// Volunteer Contributions (Admin-recorded & verified only)
// ---------------------------------------------------------------------------

export async function recordContribution(
  adminId: string,
  projectId: string,
  input: CreateContributionInput
) {
  await getProjectOrThrow(projectId);

  // Volunteer must have an active OR historical assignment to this project
  const assignment = await prisma.projectAssignment.findUnique({
    where: {
      volunteerId_projectId: {
        volunteerId: input.volunteerId,
        projectId,
      },
    },
    select: { id: true },
  });

  if (!assignment) {
    throw new ApiError(
      400,
      'Contributions can only be recorded for volunteers assigned to this project.',
      'VOLUNTEER_NOT_ASSIGNED'
    );
  }

  return prisma.volunteerContribution.create({
    data: {
      volunteerId: input.volunteerId,
      projectId,
      title: input.title,
      description: input.description,
      contributionDate: input.contributionDate,
      recordedBy: adminId,
    },
    select: contributionSelect,
  });
}

export async function updateContribution(
  contributionId: string,
  input: UpdateContributionInput
) {
  const existing = await prisma.volunteerContribution.findUnique({
    where: { id: contributionId },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Contribution record not found.', 'CONTRIBUTION_NOT_FOUND');
  }

  const data: Prisma.VolunteerContributionUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.contributionDate !== undefined) data.contributionDate = input.contributionDate;

  return prisma.volunteerContribution.update({
    where: { id: contributionId },
    data,
    select: contributionSelect,
  });
}

export async function listContributionsForAdmin(filters: ListAdminContributionsQuery) {
  const where: Prisma.VolunteerContributionWhereInput = {};
  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.volunteerId) where.volunteerId = filters.volunteerId;

  return prisma.volunteerContribution.findMany({
    where,
    select: contributionSelect,
    orderBy: [{ contributionDate: 'desc' }, { createdAt: 'desc' }],
  });
}

// ---------------------------------------------------------------------------
// Project Completion Review & Explicit Transactional Closure
// ---------------------------------------------------------------------------

export async function closeProjectWithVerification(
  adminId: string,
  projectId: string,
  input: CloseProjectInput
) {
  return prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; title: string; status: ProjectStatus }>
    >`SELECT id, title, status FROM projects WHERE id = ${projectId}::uuid FOR UPDATE`;

    const lockedProject = lockedRows[0];
    if (!lockedProject) {
      throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
    }

    if (lockedProject.status === ProjectStatus.COMPLETED) {
      throw new ApiError(
        409,
        'This project has already been closed and completed.',
        'PROJECT_ALREADY_CLOSED'
      );
    }

    const existingCompletion = await tx.projectCompletion.findUnique({
      where: { projectId },
      select: { id: true },
    });
    if (existingCompletion) {
      throw new ApiError(
        409,
        'A completion record already exists for this project.',
        'PROJECT_ALREADY_CLOSED'
      );
    }

    const incompleteMilestones = await tx.projectMilestone.count({
      where: {
        projectId,
        status: { not: MilestoneStatus.COMPLETED },
      },
    });

    if (
      (incompleteMilestones > 0 || Boolean(input.outstandingTasks)) &&
      !input.acknowledgeOutstanding
    ) {
      throw new ApiError(
        400,
        'Outstanding milestones or tasks remain. Please resolve them or confirm why closure is still appropriate.',
        'OUTSTANDING_TASKS_UNACKNOWLEDGED'
      );
    }

    // Snapshot currently active assignments before releasing them
    const activeAssignments = await tx.projectAssignment.findMany({
      where: {
        projectId,
        status: AssignmentStatus.ACTIVE,
      },
      select: {
        id: true,
        volunteerId: true,
      },
    });

    const closedAt = new Date();

    // 1. Create completion record
    const completion = await tx.projectCompletion.create({
      data: {
        projectId,
        completionSummary: input.completionSummary,
        objectivesAchieved: input.objectivesAchieved,
        finalOutcomes: input.finalOutcomes,
        outstandingTasks: input.outstandingTasks ?? null,
        additionalRemarks: input.additionalRemarks ?? null,
        objectivesVerified: true,
        completionDate: input.completionDate,
        closedBy: adminId,
        closedAt,
      },
      include: { closer: { select: { id: true, email: true } } },
    });

    // 2. Mark project COMPLETED
    const updatedProject = await tx.project.update({
      where: { id: projectId },
      data: { status: ProjectStatus.COMPLETED },
      select: {
        id: true,
        title: true,
        status: true,
        progressPercentage: true,
      },
    });

    // 3. Release active team/project assignments (preserving ALL historical rows)
    if (activeAssignments.length > 0) {
      await tx.projectAssignment.updateMany({
        where: {
          projectId,
          status: AssignmentStatus.ACTIVE,
        },
        data: {
          status: AssignmentStatus.RELEASED,
          releasedAt: closedAt,
          releaseReason: 'Released upon administrator-approved project completion.',
        },
      });

      // 4. Notify all assigned volunteers (deduplicated by eventKey)
      await createNotificationsBulkSafe(
        activeAssignments.map((a) => ({
          userId: a.volunteerId,
          projectId,
          type: NotificationType.PROJECT_COMPLETED,
          title: `Project completed: ${lockedProject.title}`,
          message: `"${lockedProject.title}" has been formally completed and closed by Hope Foundation. Your participation and contributions remain recorded in your history.`,
          eventKey: `project_completed:${projectId}:${a.volunteerId}`,
        })),
        tx
      );
    }

    return {
      project: updatedProject,
      completion,
      releasedAssignmentsCount: activeAssignments.length,
    };
  });
}

// ---------------------------------------------------------------------------
// Volunteer Read-only Lifecycle Endpoints (strictly scoped to assigned user)
// ---------------------------------------------------------------------------

export async function getVolunteerAssignedProjects(volunteerId: string) {
  const assignments = await prisma.projectAssignment.findMany({
    where: { volunteerId },
    orderBy: [{ status: 'asc' }, { assignedAt: 'desc' }],
    select: {
      id: true,
      status: true,
      assignedAt: true,
      releasedAt: true,
      releaseReason: true,
      team: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
      project: {
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          location: true,
          participationType: true,
          status: true,
          progressPercentage: true,
          startDate: true,
          endDate: true,
          expectedDuration: true,
          completionRecord: {
            select: {
              completionDate: true,
              completionSummary: true,
            },
          },
          _count: {
            select: {
              milestones: true,
              progressUpdates: true,
              announcements: true,
            },
          },
        },
      },
    },
  });

  const activeProjects = assignments.filter(
    (a) =>
      a.status === AssignmentStatus.ACTIVE &&
      a.project.status !== ProjectStatus.COMPLETED
  );

  const completedProjects = assignments.filter(
    (a) =>
      a.project.status === ProjectStatus.COMPLETED ||
      a.status === AssignmentStatus.RELEASED
  );

  return {
    activeProjects,
    completedProjects,
  };
}

export async function getVolunteerProjectWorkspace(
  volunteerId: string,
  projectId: string
) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: {
      volunteerId_projectId: {
        volunteerId,
        projectId,
      },
    },
    select: {
      id: true,
      status: true,
      assignedAt: true,
      releasedAt: true,
      releaseReason: true,
      team: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
    },
  });

  if (!assignment) {
    throw new ApiError(
      403,
      'You do not have access to this project workspace because you are not assigned to it.',
      'NOT_PROJECT_MEMBER'
    );
  }

  const [project, milestones, progressUpdates, announcements, myContributions, completionRecord] =
    await Promise.all([
      prisma.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          title: true,
          description: true,
          objectives: true,
          category: true,
          location: true,
          participationType: true,
          status: true,
          progressPercentage: true,
          startDate: true,
          endDate: true,
          expectedDuration: true,
        },
      }),
      prisma.projectMilestone.findMany({
        where: { projectId },
        orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
        select: {
          id: true,
          title: true,
          description: true,
          dueDate: true,
          status: true,
          completedAt: true,
        },
      }),
      prisma.projectProgressUpdate.findMany({
        where: { projectId },
        orderBy: [{ updateDate: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          title: true,
          description: true,
          progressPercentage: true,
          completedActivities: true,
          ongoingWork: true,
          challenges: true,
          updateDate: true,
        },
      }),
      prisma.projectAnnouncement.findMany({
        where: { projectId },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          title: true,
          content: true,
          publishedAt: true,
        },
      }),
      prisma.volunteerContribution.findMany({
        where: { projectId, volunteerId },
        orderBy: [{ contributionDate: 'desc' }],
        select: {
          id: true,
          title: true,
          description: true,
          contributionDate: true,
          createdAt: true,
        },
      }),
      prisma.projectCompletion.findUnique({
        where: { projectId },
        select: {
          completionSummary: true,
          objectivesAchieved: true,
          finalOutcomes: true,
          outstandingTasks: true,
          additionalRemarks: true,
          completionDate: true,
          closedAt: true,
        },
      }),
    ]);

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  return {
    project,
    assignment,
    milestones,
    progressUpdates,
    announcements,
    myContributions,
    completionRecord,
  };
}

export async function getVolunteerOwnContributions(volunteerId: string) {
  return prisma.volunteerContribution.findMany({
    where: { volunteerId },
    orderBy: [{ contributionDate: 'desc' }, { createdAt: 'desc' }],
    select: {
      id: true,
      title: true,
      description: true,
      contributionDate: true,
      createdAt: true,
      project: {
        select: {
          id: true,
          title: true,
          category: true,
          location: true,
          status: true,
        },
      },
    },
  });
}
