import {
  ApplicationStatus,
  AssignmentStatus,
  Prisma,
  ProjectStatus,
  Role,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { AnalyticsQuery } from '../validators/analytics.validator';

function toMonthKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function groupByMonth(dates: Date[]): Array<{ month: string; count: number }> {
  const counts = new Map<string, number>();
  for (const d of dates) {
    const key = toMonthKey(d);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));
}

function tallyStrings(lists: string[][], limit = 8): Array<{ label: string; count: number }> {
  const counts = new Map<string, { label: string; count: number }>();
  for (const list of lists) {
    for (const raw of list) {
      const cleaned = raw.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label: cleaned, count: 1 });
      }
    }
  }
  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getAdminAnalytics(filters: AnalyticsQuery) {
  const dateFilter: Prisma.DateTimeFilter = {};
  if (filters.startDate) dateFilter.gte = filters.startDate;
  if (filters.endDate) {
    // Include entire endDate calendar day
    const end = new Date(filters.endDate);
    end.setUTCHours(23, 59, 59, 999);
    dateFilter.lte = end;
  }
  const hasDateFilter = Object.keys(dateFilter).length > 0;

  const projectRelationFilter: Prisma.ProjectWhereInput | undefined =
    filters.category || filters.status
      ? {
          ...(filters.category
            ? { category: { equals: filters.category, mode: 'insensitive' } }
            : {}),
          ...(filters.status ? { status: filters.status } : {}),
        }
      : undefined;

  const projectWhere: Prisma.ProjectWhereInput = {};
  if (filters.projectId) projectWhere.id = filters.projectId;
  if (filters.category) {
    projectWhere.category = { equals: filters.category, mode: 'insensitive' };
  }
  if (filters.status) projectWhere.status = filters.status;
  if (hasDateFilter) projectWhere.createdAt = dateFilter;

  const applicationWhere: Prisma.ApplicationWhereInput = {};
  if (filters.projectId) applicationWhere.projectId = filters.projectId;
  if (projectRelationFilter) applicationWhere.project = projectRelationFilter;
  if (hasDateFilter) applicationWhere.appliedAt = dateFilter;

  const contributionWhere: Prisma.VolunteerContributionWhereInput = {};
  if (filters.projectId) contributionWhere.projectId = filters.projectId;
  if (projectRelationFilter) contributionWhere.project = projectRelationFilter;
  if (hasDateFilter) contributionWhere.contributionDate = dateFilter;

  const assignmentWhere: Prisma.ProjectAssignmentWhereInput = {};
  if (filters.projectId) assignmentWhere.projectId = filters.projectId;
  if (projectRelationFilter) assignmentWhere.project = projectRelationFilter;
  if (hasDateFilter) assignmentWhere.assignedAt = dateFilter;

  const completionWhere: Prisma.ProjectCompletionWhereInput = {};
  if (filters.projectId) completionWhere.projectId = filters.projectId;
  if (projectRelationFilter) completionWhere.project = projectRelationFilter;
  if (hasDateFilter) completionWhere.completionDate = dateFilter;

  const feedbackWhere: Prisma.VolunteerFeedbackWhereInput = {};
  if (filters.projectId) feedbackWhere.projectId = filters.projectId;
  if (projectRelationFilter) feedbackWhere.project = projectRelationFilter;
  if (hasDateFilter) feedbackWhere.createdAt = dateFilter;

  const volunteerWhere: Prisma.UserWhereInput = {
    role: Role.VOLUNTEER,
    ...(hasDateFilter ? { createdAt: dateFilter } : {}),
  };

  const [
    totalVolunteers,
    activeVolunteerRows,
    completedParticipantsRows,
    volunteerRegDates,
    profiles,
    projectStatusGroups,
    allProjectsList,
    distinctCategories,
    completionDatesRows,
    applicationStatusGroups,
    approvedApplicationDates,
    totalContributions,
    contributionsByProject,
    assignmentsByProject,
    feedbackAgg,
  ] = await Promise.all([
    prisma.user.count({ where: volunteerWhere }),
    prisma.projectAssignment.findMany({
      where: {
        ...assignmentWhere,
        status: AssignmentStatus.ACTIVE,
      },
      select: { volunteerId: true },
      distinct: ['volunteerId'],
    }),
    prisma.projectAssignment.findMany({
      where: {
        ...assignmentWhere,
        project: {
          ...(projectRelationFilter ?? {}),
          status: ProjectStatus.COMPLETED,
        },
      },
      select: { volunteerId: true },
      distinct: ['volunteerId'],
    }),
    prisma.user.findMany({
      where: volunteerWhere,
      select: { createdAt: true },
    }),
    prisma.volunteerProfile.findMany({
      select: { skills: true, interests: true },
    }),
    prisma.project.groupBy({
      by: ['status'],
      where: projectWhere,
      _count: { _all: true },
    }),
    prisma.project.findMany({
      select: { id: true, title: true, category: true, status: true },
      orderBy: { title: 'asc' },
    }),
    prisma.project.findMany({
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    }),
    prisma.projectCompletion.findMany({
      where: completionWhere,
      select: { completionDate: true },
    }),
    prisma.application.groupBy({
      by: ['status'],
      where: applicationWhere,
      _count: { _all: true },
    }),
    prisma.application.findMany({
      where: {
        ...applicationWhere,
        status: ApplicationStatus.APPROVED,
        reviewedAt: { not: null },
      },
      select: { reviewedAt: true },
    }),
    prisma.volunteerContribution.count({ where: contributionWhere }),
    prisma.volunteerContribution.groupBy({
      by: ['projectId'],
      where: contributionWhere,
      _count: { _all: true },
    }),
    prisma.projectAssignment.groupBy({
      by: ['projectId'],
      where: assignmentWhere,
      _count: { _all: true },
    }),
    prisma.volunteerFeedback.aggregate({
      where: feedbackWhere,
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  const projectCounts: Record<ProjectStatus, number> = {
    DRAFT: 0,
    OPEN: 0,
    ONGOING: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  for (const row of projectStatusGroups) {
    projectCounts[row.status] = row._count._all;
  }
  const totalProjects = Object.values(projectCounts).reduce((s, n) => s + n, 0);

  const appCounts: Record<ApplicationStatus, number> = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  };
  for (const row of applicationStatusGroups) {
    appCounts[row.status] = row._count._all;
  }
  const totalApplications = Object.values(appCounts).reduce((s, n) => s + n, 0);

  const projectNameById = new Map(allProjectsList.map((p) => [p.id, p.title]));

  return {
    filterOptions: {
      projects: allProjectsList,
      categories: distinctCategories.map((c) => c.category),
    },
    volunteers: {
      totalRegistered: totalVolunteers,
      activeVolunteers: activeVolunteerRows.length,
      completedProjectParticipants: completedParticipantsRows.length,
      registrationTrend: groupByMonth(volunteerRegDates.map((r) => r.createdAt)),
      topSkills: tallyStrings(profiles.map((p) => p.skills)),
      topInterests: tallyStrings(profiles.map((p) => p.interests)),
    },
    projects: {
      total: totalProjects,
      byStatus: projectCounts,
      completionTrend: groupByMonth(
        completionDatesRows.map((r) => r.completionDate)
      ),
      participationByProject: assignmentsByProject
        .map((row) => ({
          label: projectNameById.get(row.projectId) ?? 'Project',
          count: row._count._all,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    },
    applications: {
      total: totalApplications,
      byStatus: appCounts,
      approvalTrend: groupByMonth(
        approvedApplicationDates
          .map((r) => r.reviewedAt)
          .filter((d): d is Date => d !== null)
      ),
    },
    contributions: {
      total: totalContributions,
      byProject: contributionsByProject
        .map((row) => ({
          label: projectNameById.get(row.projectId) ?? 'Project',
          count: row._count._all,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    },
    feedback: {
      totalResponses: feedbackAgg._count._all,
      averageRating: Math.round((feedbackAgg._avg.rating ?? 0) * 10) / 10,
    },
  };
}
