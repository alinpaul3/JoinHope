import { ApplicationStatus, ProjectStatus, Role } from '@prisma/client';
import { prisma } from '../config/prisma';

export async function getAdminDashboardStats() {
  const [
    totalVolunteers,
    totalProjects,
    openProjects,
    ongoingProjects,
    completedProjects,
    draftProjects,
    cancelledProjects,
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications,
    withdrawnApplications,
    recentProjects,
  ] = await Promise.all([
    prisma.user.count({ where: { role: Role.VOLUNTEER } }),
    prisma.project.count(),
    prisma.project.count({ where: { status: ProjectStatus.OPEN } }),
    prisma.project.count({ where: { status: ProjectStatus.ONGOING } }),
    prisma.project.count({ where: { status: ProjectStatus.COMPLETED } }),
    prisma.project.count({ where: { status: ProjectStatus.DRAFT } }),
    prisma.project.count({ where: { status: ProjectStatus.CANCELLED } }),
    prisma.application.count(),
    prisma.application.count({ where: { status: ApplicationStatus.PENDING } }),
    prisma.application.count({ where: { status: ApplicationStatus.APPROVED } }),
    prisma.application.count({ where: { status: ApplicationStatus.REJECTED } }),
    prisma.application.count({ where: { status: ApplicationStatus.WITHDRAWN } }),
    prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        category: true,
        location: true,
        participationType: true,
        status: true,
        volunteerCapacity: true,
        updatedAt: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    stats: {
      totalVolunteers,
      totalProjects,
      openProjects,
      ongoingProjects,
      completedProjects,
      draftProjects,
      cancelledProjects,
    },
    applicationStats: {
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      withdrawnApplications,
    },
    recentProjects,
  };
}

export async function listVolunteersForAdmin() {
  const volunteers = await prisma.user.findMany({
    where: { role: Role.VOLUNTEER },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      createdAt: true,
      volunteerProfile: {
        select: {
          fullName: true,
          location: true,
          availability: true,
          skills: true,
          interests: true,
          updatedAt: true,
        },
      },
    },
  });

  return volunteers.map((v) => ({
    id: v.id,
    email: v.email,
    createdAt: v.createdAt,
    profileCompleted: Boolean(v.volunteerProfile),
    profile: v.volunteerProfile,
  }));
}
