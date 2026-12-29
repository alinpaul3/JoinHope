import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { isDeadlinePassed, startOfTodayUtc } from '../utils/date';
import { ListOpportunitiesQuery } from '../validators/opportunity.validator';

const opportunitySelect = {
  id: true,
  title: true,
  description: true,
  objectives: true,
  category: true,
  location: true,
  requiredSkills: true,
  volunteerCapacity: true,
  startDate: true,
  endDate: true,
  expectedDuration: true,
  applicationDeadline: true,
  participationType: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function listAvailableOpportunities(
  volunteerId: string,
  filters: ListOpportunitiesQuery
) {
  const todayUtc = startOfTodayUtc();

  const where: Prisma.ProjectWhereInput = {
    status: ProjectStatus.OPEN,
    applicationDeadline: {
      gte: todayUtc,
    },
  };

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.category) {
    where.category = { contains: filters.category, mode: 'insensitive' };
  }

  if (filters.location) {
    where.location = { contains: filters.location, mode: 'insensitive' };
  }

  if (filters.participationType) {
    where.participationType = filters.participationType;
  }

  const [projects, openCategories, myApplications] = await Promise.all([
    prisma.project.findMany({
      where,
      select: opportunitySelect,
      orderBy: [{ applicationDeadline: 'asc' }, { updatedAt: 'desc' }],
    }),
    prisma.project.findMany({
      where: {
        status: ProjectStatus.OPEN,
        applicationDeadline: { gte: todayUtc },
      },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    }),
    prisma.application.findMany({
      where: { volunteerId },
      select: {
        id: true,
        projectId: true,
        status: true,
        appliedAt: true,
      },
    }),
  ]);

  const applicationByProjectId = new Map(
    myApplications.map((app) => [
      app.projectId,
      {
        id: app.id,
        status: app.status,
        appliedAt: app.appliedAt,
      },
    ])
  );

  // Case-insensitive substring matching for Postgres String[] requiredSkills
  const skillNeedle = filters.skill?.toLowerCase();
  const matchedProjects = skillNeedle
    ? projects.filter((project) =>
        project.requiredSkills.some((skill) =>
          skill.toLowerCase().includes(skillNeedle)
        )
      )
    : projects;

  return {
    opportunities: matchedProjects.map((project) => ({
      ...project,
      isAcceptingApplications: true,
      closureReason: null,
      myApplication: applicationByProjectId.get(project.id) ?? null,
    })),
    categories: openCategories.map((c) => c.category),
  };
}

export async function getOpportunityById(volunteerId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: opportunitySelect,
  });

  // Never expose unpublished draft projects to volunteers
  if (!project || project.status === ProjectStatus.DRAFT) {
    throw new ApiError(404, 'Opportunity not found.', 'OPPORTUNITY_NOT_FOUND');
  }

  const myApplication = await prisma.application.findUnique({
    where: {
      volunteerId_projectId: {
        volunteerId,
        projectId,
      },
    },
    select: {
      id: true,
      status: true,
      motivation: true,
      rejectionReason: true,
      appliedAt: true,
      reviewedAt: true,
    },
  });

  const deadlinePassed = isDeadlinePassed(project.applicationDeadline);
  let isAcceptingApplications = true;
  let closureReason: 'NOT_OPEN' | 'DEADLINE_PASSED' | null = null;

  if (project.status !== ProjectStatus.OPEN) {
    isAcceptingApplications = false;
    closureReason = 'NOT_OPEN';
  } else if (deadlinePassed) {
    isAcceptingApplications = false;
    closureReason = 'DEADLINE_PASSED';
  }

  return {
    ...project,
    isAcceptingApplications,
    closureReason,
    myApplication,
  };
}
