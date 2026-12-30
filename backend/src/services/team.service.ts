import {
  ApplicationStatus,
  AssignmentStatus,
  NotificationType,
  Prisma,
  ProjectStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import {
  CreateAssignmentInput,
  CreateTeamInput,
  UpdateTeamInput,
} from '../validators/team.validator';
import { createNotificationSafe } from './notification.service';

const assignmentSelect = {
  id: true,
  volunteerId: true,
  projectId: true,
  teamId: true,
  status: true,
  assignedBy: true,
  assignedAt: true,
  releasedAt: true,
  releaseReason: true,
  updatedAt: true,
  team: {
    select: {
      id: true,
      name: true,
    },
  },
  assigner: {
    select: {
      id: true,
      email: true,
    },
  },
  volunteer: {
    select: {
      id: true,
      email: true,
      volunteerProfile: {
        select: {
          fullName: true,
          location: true,
          preferredParticipationType: true,
          skills: true,
          interests: true,
          availability: true,
          profileImage: true,
        },
      },
    },
  },
} as const;

export async function getProjectAllocationsOverview(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      title: true,
      category: true,
      location: true,
      participationType: true,
      status: true,
      volunteerCapacity: true,
      startDate: true,
      endDate: true,
    },
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  const [assignments, teams, approvedApplications] = await Promise.all([
    prisma.projectAssignment.findMany({
      where: { projectId, status: AssignmentStatus.ACTIVE },
      select: assignmentSelect,
      orderBy: [{ assignedAt: 'asc' }],
    }),
    prisma.projectTeam.findMany({
      where: { projectId },
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        projectId: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        members: {
          where: { status: AssignmentStatus.ACTIVE },
          orderBy: [{ assignedAt: 'asc' }],
          select: assignmentSelect,
        },
      },
    }),
    prisma.application.findMany({
      where: {
        projectId,
        status: ApplicationStatus.APPROVED,
      },
      orderBy: [{ reviewedAt: 'desc' }, { appliedAt: 'desc' }],
      select: {
        id: true,
        volunteerId: true,
        appliedAt: true,
        reviewedAt: true,
        volunteer: {
          select: {
            id: true,
            email: true,
            volunteerProfile: {
              select: {
                fullName: true,
                location: true,
                skills: true,
                availability: true,
                profileImage: true,
              },
            },
          },
        },
      },
    }),
  ]);

  const assignedVolunteerIds = new Set(assignments.map((a) => a.volunteerId));
  const unassignedApprovedApplicants = approvedApplications.filter(
    (app) => !assignedVolunteerIds.has(app.volunteerId)
  );

  return {
    project,
    capacity: {
      total: project.volunteerCapacity,
      assigned: assignments.length,
      remaining: Math.max(0, project.volunteerCapacity - assignments.length),
      isFull: assignments.length >= project.volunteerCapacity,
    },
    approvedUnassignedApplicants: unassignedApprovedApplicants,
    assignments,
    teams: teams.map((t) => ({
      ...t,
      memberCount: t.members.length,
    })),
  };
}

/**
 * Allocates an APPROVED volunteer to a project inside a DB transaction using a
 * row-level lock (`FOR UPDATE`) on the project to prevent capacity over-allocation
 * and duplicate assignment race conditions.
 */
export async function assignVolunteerToProject(
  adminId: string,
  projectId: string,
  input: CreateAssignmentInput
) {
  return prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<
      Array<{
        id: string;
        title: string;
        status: ProjectStatus;
        volunteer_capacity: number;
      }>
    >`SELECT id, title, status, volunteer_capacity FROM projects WHERE id = ${projectId}::uuid FOR UPDATE`;

    const lockedProject = lockedRows[0];
    if (!lockedProject) {
      throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
    }

    if (
      lockedProject.status === ProjectStatus.COMPLETED ||
      lockedProject.status === ProjectStatus.CANCELLED
    ) {
      throw new ApiError(
        409,
        `Cannot allocate volunteers to a ${lockedProject.status.toLowerCase()} project.`,
        'PROJECT_NOT_ACCEPTING_ALLOCATIONS'
      );
    }

    // Strict business rule: ONLY APPROVED applicants can be allocated
    const application = await tx.application.findUnique({
      where: {
        volunteerId_projectId: {
          volunteerId: input.volunteerId,
          projectId,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!application) {
      throw new ApiError(
        400,
        'Only volunteers with an approved application for this project can be allocated.',
        'APPLICATION_NOT_FOUND'
      );
    }

    if (application.status !== ApplicationStatus.APPROVED) {
      throw new ApiError(
        400,
        `Cannot allocate a volunteer whose application status is ${application.status.toLowerCase()}. Approval is required first.`,
        'APPLICATION_NOT_APPROVED'
      );
    }

    // Duplicate assignment guard (allows reactivating a previously RELEASED assignment)
    const existingAssignment = await tx.projectAssignment.findUnique({
      where: {
        volunteerId_projectId: {
          volunteerId: input.volunteerId,
          projectId,
        },
      },
      select: { id: true, status: true },
    });

    if (existingAssignment && existingAssignment.status === AssignmentStatus.ACTIVE) {
      throw new ApiError(
        409,
        'This volunteer is already allocated to the project.',
        'DUPLICATE_ASSIGNMENT'
      );
    }

    // Capacity guard under project row lock (active assignments only)
    const currentCount = await tx.projectAssignment.count({
      where: { projectId, status: AssignmentStatus.ACTIVE },
    });

    if (currentCount >= lockedProject.volunteer_capacity) {
      throw new ApiError(
        409,
        `Project capacity (${lockedProject.volunteer_capacity}) has already been reached.`,
        'PROJECT_CAPACITY_FULL'
      );
    }

    // Optional team verification (must belong to same project)
    let teamName: string | null = null;
    if (input.teamId) {
      const team = await tx.projectTeam.findFirst({
        where: { id: input.teamId, projectId },
        select: { id: true, name: true },
      });
      if (!team) {
        throw new ApiError(
          404,
          'Selected team does not exist in this project.',
          'TEAM_NOT_FOUND'
        );
      }
      teamName = team.name;
    }

    const assignedAt = new Date();
    const saved = existingAssignment
      ? await tx.projectAssignment.update({
          where: { id: existingAssignment.id },
          data: {
            status: AssignmentStatus.ACTIVE,
            teamId: input.teamId ?? null,
            assignedBy: adminId,
            assignedAt,
            releasedAt: null,
            releaseReason: null,
          },
          select: assignmentSelect,
        })
      : await tx.projectAssignment.create({
          data: {
            volunteerId: input.volunteerId,
            projectId,
            teamId: input.teamId ?? null,
            status: AssignmentStatus.ACTIVE,
            assignedBy: adminId,
            assignedAt,
          },
          select: assignmentSelect,
        });

    await createNotificationSafe(
      {
        userId: input.volunteerId,
        projectId,
        type: NotificationType.PROJECT_ASSIGNED,
        title: `Assigned to project: ${lockedProject.title}`,
        message: teamName
          ? `You have been allocated to "${lockedProject.title}" and placed in team "${teamName}".`
          : `You have been allocated to "${lockedProject.title}". You can now view progress and announcements in My Projects.`,
        eventKey: `project_assigned:${saved.id}:${assignedAt.getTime()}`,
      },
      tx
    );

    return saved;
  });
}

export async function reassignVolunteerTeam(
  projectId: string,
  assignmentId: string,
  teamId: string | null
) {
  const existing = await prisma.projectAssignment.findFirst({
    where: { id: assignmentId, projectId, status: AssignmentStatus.ACTIVE },
    select: {
      id: true,
      volunteerId: true,
      teamId: true,
      project: { select: { title: true, status: true } },
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Active project assignment not found.', 'ASSIGNMENT_NOT_FOUND');
  }

  let nextTeamName: string | null = null;
  if (teamId) {
    const team = await prisma.projectTeam.findFirst({
      where: { id: teamId, projectId },
      select: { id: true, name: true },
    });
    if (!team) {
      throw new ApiError(
        404,
        'Selected team does not exist in this project.',
        'TEAM_NOT_FOUND'
      );
    }
    nextTeamName = team.name;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.projectAssignment.update({
      where: { id: assignmentId },
      data: { teamId },
      select: assignmentSelect,
    });

    if (existing.teamId !== teamId) {
      await createNotificationSafe(
        {
          userId: existing.volunteerId,
          projectId,
          type: existing.teamId
            ? NotificationType.TEAM_REASSIGNED
            : NotificationType.TEAM_ASSIGNED,
          title: `Team update: ${existing.project.title}`,
          message: nextTeamName
            ? `Your team assignment for "${existing.project.title}" has been updated to "${nextTeamName}".`
            : `You have been removed from your team on "${existing.project.title}" but remain allocated to the project.`,
          eventKey: `team_change:${assignmentId}:${teamId ?? 'none'}:${Date.now()}`,
        },
        tx
      );
    }

    return updated;
  });
}

export async function removeVolunteerAssignment(
  projectId: string,
  assignmentId: string
) {
  const existing = await prisma.projectAssignment.findFirst({
    where: { id: assignmentId, projectId, status: AssignmentStatus.ACTIVE },
    select: {
      id: true,
      volunteerId: true,
      project: { select: { title: true } },
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Active project assignment not found.', 'ASSIGNMENT_NOT_FOUND');
  }

  const releasedAt = new Date();
  await prisma.$transaction(async (tx) => {
    // Soft-release to preserve historical assignment records & application intact
    await tx.projectAssignment.update({
      where: { id: assignmentId },
      data: {
        status: AssignmentStatus.RELEASED,
        releasedAt,
        releaseReason: 'Released from active assignment by administrator.',
      },
    });

    await createNotificationSafe(
      {
        userId: existing.volunteerId,
        projectId,
        type: NotificationType.ASSIGNMENT_RELEASED,
        title: `Assignment released: ${existing.project.title}`,
        message: `You have been released from your active assignment on "${existing.project.title}". Your historical participation and contribution records remain preserved.`,
        eventKey: `assignment_released:${assignmentId}:${releasedAt.getTime()}`,
      },
      tx
    );
  });

  return { removedAssignmentId: assignmentId, volunteerId: existing.volunteerId };
}

export async function listProjectTeams(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });
  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  const teams = await prisma.projectTeam.findMany({
    where: { projectId },
    orderBy: [{ name: 'asc' }],
    select: {
      id: true,
      projectId: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
      members: {
        orderBy: [{ assignedAt: 'asc' }],
        select: assignmentSelect,
      },
    },
  });

  return teams.map((t) => ({
    ...t,
    memberCount: t.members.length,
  }));
}

export async function createProjectTeam(projectId: string, input: CreateTeamInput) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });
  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  try {
    const team = await prisma.projectTeam.create({
      data: {
        projectId,
        name: input.name,
        description: input.description ?? null,
      },
      select: {
        id: true,
        projectId: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        members: { select: assignmentSelect },
      },
    });
    return { ...team, memberCount: team.members.length };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'A team with this name already exists in the project.',
        'DUPLICATE_TEAM_NAME'
      );
    }
    throw error;
  }
}

export async function updateProjectTeam(
  projectId: string,
  teamId: string,
  input: UpdateTeamInput
) {
  const existing = await prisma.projectTeam.findFirst({
    where: { id: teamId, projectId },
    select: { id: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Team not found.', 'TEAM_NOT_FOUND');
  }

  const data: Prisma.ProjectTeamUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.description !== undefined) data.description = input.description;

  try {
    const team = await prisma.projectTeam.update({
      where: { id: teamId },
      data,
      select: {
        id: true,
        projectId: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
        members: { select: assignmentSelect },
      },
    });
    return { ...team, memberCount: team.members.length };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'Another team in this project already uses that name.',
        'DUPLICATE_TEAM_NAME'
      );
    }
    throw error;
  }
}

export async function deleteProjectTeam(projectId: string, teamId: string) {
  const existing = await prisma.projectTeam.findFirst({
    where: { id: teamId, projectId },
    select: { id: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Team not found.', 'TEAM_NOT_FOUND');
  }

  // `onDelete: SetNull` preserves members' project assignments with teamId = null
  await prisma.projectTeam.delete({
    where: { id: teamId },
  });

  return { deletedTeamId: teamId };
}

export async function addMemberToTeam(
  projectId: string,
  teamId: string,
  assignmentId: string
) {
  const [team, assignment] = await Promise.all([
    prisma.projectTeam.findFirst({
      where: { id: teamId, projectId },
      select: { id: true },
    }),
    prisma.projectAssignment.findFirst({
      where: { id: assignmentId, projectId },
      select: { id: true },
    }),
  ]);

  if (!team) {
    throw new ApiError(404, 'Team not found in this project.', 'TEAM_NOT_FOUND');
  }

  if (!assignment) {
    throw new ApiError(
      404,
      'Volunteer must be allocated to this project before joining a team.',
      'ASSIGNMENT_NOT_FOUND'
    );
  }

  return prisma.projectAssignment.update({
    where: { id: assignmentId },
    data: { teamId },
    select: assignmentSelect,
  });
}

export async function removeMemberFromTeam(
  projectId: string,
  teamId: string,
  assignmentId: string
) {
  const assignment = await prisma.projectAssignment.findFirst({
    where: { id: assignmentId, projectId, teamId },
    select: { id: true },
  });

  if (!assignment) {
    throw new ApiError(404, 'Team member assignment not found.', 'ASSIGNMENT_NOT_FOUND');
  }

  // Keeps the volunteer allocated to the project (teamId set to null)
  return prisma.projectAssignment.update({
    where: { id: assignmentId },
    data: { teamId: null },
    select: assignmentSelect,
  });
}
