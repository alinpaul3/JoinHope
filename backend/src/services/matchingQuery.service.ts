import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { isDeadlinePassed, startOfTodayUtc } from '../utils/date';
import {
  calculateVolunteerProjectMatch,
  type MatchableProfile,
  type MatchableProject,
} from './matching.service';
import { MATCHING_WEIGHTS } from '../config/matching.config';
import {
  AdminMatchingQuery,
  RecommendationsQuery,
} from '../validators/matching.validator';

const profileMatchSelect = {
  location: true,
  preferredLocation: true,
  preferredParticipationType: true,
  skills: true,
  interests: true,
  relevantExperience: true,
  background: true,
  availability: true,
  bio: true,
} as const;

const projectMatchSelect = {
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

export async function getVolunteerRecommendations(
  volunteerId: string,
  filters: RecommendationsQuery
) {
  const todayUtc = startOfTodayUtc();

  const where: Prisma.ProjectWhereInput = {
    status: ProjectStatus.OPEN,
    applicationDeadline: {
      gte: todayUtc,
    },
    // Exclude any project the volunteer has already applied to (or withdrawn from)
    applications: {
      none: {
        volunteerId,
      },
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

  if (filters.participationType) {
    where.participationType = filters.participationType;
  }

  const [profile, projects, categories] = await Promise.all([
    prisma.volunteerProfile.findUnique({
      where: { userId: volunteerId },
      select: profileMatchSelect,
    }),
    prisma.project.findMany({
      where,
      select: projectMatchSelect,
      orderBy: [{ applicationDeadline: 'asc' }],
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
  ]);

  const matchableProfile: MatchableProfile | null = profile ?? null;

  const scored = projects
    .map((project) => {
      const match = calculateVolunteerProjectMatch(
        matchableProfile,
        project as MatchableProject
      );
      return {
        project,
        match,
      };
    })
    .filter((item) => item.match.compatibilityScore >= (filters.minScore ?? 0))
    .sort((a, b) => {
      if (b.match.compatibilityScore !== a.match.compatibilityScore) {
        return b.match.compatibilityScore - a.match.compatibilityScore;
      }
      return (
        a.project.applicationDeadline.getTime() -
        b.project.applicationDeadline.getTime()
      );
    });

  return {
    recommendations: scored,
    categories: categories.map((c) => c.category),
    hasProfile: Boolean(profile),
    weights: {
      skills: Math.round(MATCHING_WEIGHTS.skills * 100),
      interests: Math.round(MATCHING_WEIGHTS.interests * 100),
      availability: Math.round(MATCHING_WEIGHTS.availability * 100),
      locationParticipation: Math.round(MATCHING_WEIGHTS.locationParticipation * 100),
      experience: Math.round(MATCHING_WEIGHTS.experience * 100),
    },
  };
}

export async function getVolunteerProjectCompatibility(
  volunteerId: string,
  projectId: string
) {
  const [profile, project, existingApplication] = await Promise.all([
    prisma.volunteerProfile.findUnique({
      where: { userId: volunteerId },
      select: profileMatchSelect,
    }),
    prisma.project.findUnique({
      where: { id: projectId },
      select: projectMatchSelect,
    }),
    prisma.application.findUnique({
      where: {
        volunteerId_projectId: { volunteerId, projectId },
      },
      select: {
        id: true,
        status: true,
        appliedAt: true,
      },
    }),
  ]);

  if (!project || project.status === ProjectStatus.DRAFT) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  const match = calculateVolunteerProjectMatch(
    profile ?? null,
    project as MatchableProject
  );

  const isEligibleToApply =
    project.status === ProjectStatus.OPEN &&
    !isDeadlinePassed(project.applicationDeadline) &&
    !existingApplication;

  return {
    project,
    match,
    isEligibleToApply,
    myApplication: existingApplication,
    hasProfile: Boolean(profile),
  };
}

export async function getAdminProjectApplicantMatching(
  projectId: string,
  query: AdminMatchingQuery
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: projectMatchSelect,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  const appWhere: Prisma.ApplicationWhereInput = { projectId };
  if (query.status) {
    appWhere.status = query.status;
  }

  const [applications, assignments] = await Promise.all([
    prisma.application.findMany({
      where: appWhere,
      orderBy: [{ appliedAt: 'desc' }],
      select: {
        id: true,
        volunteerId: true,
        status: true,
        motivation: true,
        rejectionReason: true,
        appliedAt: true,
        reviewedAt: true,
        volunteer: {
          select: {
            id: true,
            email: true,
            volunteerProfile: {
              select: {
                fullName: true,
                phone: true,
                location: true,
                preferredLocation: true,
                preferredParticipationType: true,
                skills: true,
                interests: true,
                relevantExperience: true,
                background: true,
                availability: true,
                bio: true,
                profileImage: true,
                updatedAt: true,
              },
            },
          },
        },
      },
    }),
    prisma.projectAssignment.findMany({
      where: { projectId, status: 'ACTIVE' },
      select: {
        id: true,
        volunteerId: true,
        teamId: true,
        team: {
          select: { id: true, name: true },
        },
      },
    }),
  ]);

  const assignmentByVolunteer = new Map(assignments.map((a) => [a.volunteerId, a]));

  const evaluated = applications.map((app) => {
    const match = calculateVolunteerProjectMatch(
      app.volunteer.volunteerProfile ?? null,
      project as MatchableProject
    );
    const assignment = assignmentByVolunteer.get(app.volunteerId) ?? null;

    return {
      applicationId: app.id,
      applicationStatus: app.status,
      motivation: app.motivation,
      rejectionReason: app.rejectionReason,
      appliedAt: app.appliedAt,
      reviewedAt: app.reviewedAt,
      isAllocated: Boolean(assignment),
      assignment: assignment
        ? {
            id: assignment.id,
            teamId: assignment.teamId,
            teamName: assignment.team?.name ?? null,
          }
        : null,
      volunteer: {
        id: app.volunteer.id,
        email: app.volunteer.email,
        profile: app.volunteer.volunteerProfile,
      },
      match,
    };
  });

  const multiplier = query.sortOrder === 'asc' ? 1 : -1;
  evaluated.sort((a, b) => {
    if (query.sortBy === 'appliedAt') {
      return (a.appliedAt.getTime() - b.appliedAt.getTime()) * multiplier;
    }
    if (a.match.compatibilityScore !== b.match.compatibilityScore) {
      return (a.match.compatibilityScore - b.match.compatibilityScore) * multiplier;
    }
    return b.appliedAt.getTime() - a.appliedAt.getTime();
  });

  return {
    project: {
      ...project,
      assignedCount: assignments.length,
      remainingCapacity: Math.max(0, project.volunteerCapacity - assignments.length),
    },
    weights: {
      skills: Math.round(MATCHING_WEIGHTS.skills * 100),
      interests: Math.round(MATCHING_WEIGHTS.interests * 100),
      availability: Math.round(MATCHING_WEIGHTS.availability * 100),
      locationParticipation: Math.round(MATCHING_WEIGHTS.locationParticipation * 100),
      experience: Math.round(MATCHING_WEIGHTS.experience * 100),
    },
    applicants: evaluated,
  };
}
