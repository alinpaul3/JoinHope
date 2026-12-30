import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import {
  SubmitFeedbackInput,
  UpdateFeedbackInput,
} from '../validators/feedback.validator';

const feedbackSelect = {
  id: true,
  projectId: true,
  volunteerId: true,
  rating: true,
  title: true,
  description: true,
  suggestions: true,
  createdAt: true,
  updatedAt: true,
  project: {
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
    },
  },
  volunteer: {
    select: {
      id: true,
      email: true,
      volunteerProfile: {
        select: {
          fullName: true,
        },
      },
    },
  },
} as const;

export async function getVolunteerFeedbackOverview(volunteerId: string) {
  const [completedAssignments, submittedFeedback] = await Promise.all([
    prisma.projectAssignment.findMany({
      where: {
        volunteerId,
        project: {
          status: ProjectStatus.COMPLETED,
        },
      },
      select: {
        projectId: true,
        project: {
          select: {
            id: true,
            title: true,
            category: true,
            location: true,
            completionRecord: {
              select: { completionDate: true },
            },
          },
        },
      },
      orderBy: [{ assignedAt: 'desc' }],
    }),
    prisma.volunteerFeedback.findMany({
      where: { volunteerId },
      select: feedbackSelect,
      orderBy: [{ createdAt: 'desc' }],
    }),
  ]);

  const feedbackByProjectId = new Map(
    submittedFeedback.map((fb) => [fb.projectId, fb])
  );

  const eligibleProjects = completedAssignments.map((a) => ({
    ...a.project,
    existingFeedback: feedbackByProjectId.get(a.projectId) ?? null,
  }));

  return { eligibleProjects, submittedFeedback };
}

export async function submitVolunteerFeedback(
  volunteerId: string,
  input: SubmitFeedbackInput
) {
  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, status: true },
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  if (project.status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      400,
      'Feedback can only be submitted for completed projects.',
      'PROJECT_NOT_COMPLETED'
    );
  }

  const assignment = await prisma.projectAssignment.findUnique({
    where: {
      volunteerId_projectId: {
        volunteerId,
        projectId: input.projectId,
      },
    },
    select: { id: true },
  });

  if (!assignment) {
    throw new ApiError(
      403,
      'Only volunteers who participated in this project can submit feedback.',
      'NOT_PROJECT_PARTICIPANT'
    );
  }

  try {
    return await prisma.volunteerFeedback.create({
      data: {
        projectId: input.projectId,
        volunteerId,
        rating: input.rating,
        title: input.title,
        description: input.description,
        suggestions: input.suggestions ?? null,
      },
      select: feedbackSelect,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'You have already submitted feedback for this project. You can edit your existing feedback instead.',
        'DUPLICATE_FEEDBACK'
      );
    }
    throw error;
  }
}

export async function updateOwnVolunteerFeedback(
  volunteerId: string,
  feedbackId: string,
  input: UpdateFeedbackInput
) {
  const existing = await prisma.volunteerFeedback.findFirst({
    where: {
      id: feedbackId,
      volunteerId,
    },
    select: { id: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Feedback entry not found.', 'FEEDBACK_NOT_FOUND');
  }

  const data: Prisma.VolunteerFeedbackUpdateInput = {};
  if (input.rating !== undefined) data.rating = input.rating;
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.suggestions !== undefined) data.suggestions = input.suggestions;

  return prisma.volunteerFeedback.update({
    where: { id: feedbackId },
    data,
    select: feedbackSelect,
  });
}

export async function listFeedbackForAdmin(projectId?: string) {
  const where: Prisma.VolunteerFeedbackWhereInput = {};
  if (projectId) where.projectId = projectId;

  const [entries, aggregate, groupedByProject, completedProjects] =
    await Promise.all([
      prisma.volunteerFeedback.findMany({
        where,
        select: feedbackSelect,
        orderBy: [{ createdAt: 'desc' }],
      }),
      prisma.volunteerFeedback.aggregate({
        where,
        _avg: { rating: true },
        _count: { _all: true },
      }),
      prisma.volunteerFeedback.groupBy({
        by: ['projectId'],
        _avg: { rating: true },
        _count: { _all: true },
      }),
      prisma.project.findMany({
        where: { status: ProjectStatus.COMPLETED },
        select: { id: true, title: true, category: true },
        orderBy: { title: 'asc' },
      }),
    ]);

  const projectMap = new Map(completedProjects.map((p) => [p.id, p]));
  const projectRatings = groupedByProject
    .map((row) => {
      const p = projectMap.get(row.projectId);
      if (!p) return null;
      return {
        projectId: row.projectId,
        projectTitle: p.title,
        category: p.category,
        responseCount: row._count._all,
        averageRating: Math.round((row._avg.rating ?? 0) * 10) / 10,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return {
    summary: {
      totalResponses: aggregate._count._all,
      averageRating: Math.round((aggregate._avg.rating ?? 0) * 10) / 10,
    },
    projectRatings,
    completedProjects,
    entries,
  };
}
