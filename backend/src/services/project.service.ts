import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import {
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
} from '../validators/project.validator';

const projectSelect = {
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
  createdBy: true,
  createdAt: true,
  updatedAt: true,
  creator: {
    select: {
      id: true,
      email: true,
    },
  },
} as const;

export async function listProjects(filters: ListProjectsQuery) {
  const where: Prisma.ProjectWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.participationType) {
    where.participationType = filters.participationType;
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { category: { contains: filters.search, mode: 'insensitive' } },
      { location: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.project.findMany({
    where,
    select: projectSelect,
    orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function getProjectById(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    select: projectSelect,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  return project;
}

export async function createProject(createdBy: string, input: CreateProjectInput) {
  return prisma.project.create({
    data: {
      title: input.title,
      description: input.description,
      objectives: input.objectives,
      category: input.category,
      location: input.location,
      requiredSkills: input.requiredSkills,
      volunteerCapacity: input.volunteerCapacity,
      startDate: input.startDate,
      endDate: input.endDate ?? null,
      expectedDuration: input.expectedDuration ?? null,
      applicationDeadline: input.applicationDeadline,
      participationType: input.participationType,
      status: input.status,
      createdBy,
    },
    select: projectSelect,
  });
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  const existing = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      startDate: true,
      endDate: true,
      applicationDeadline: true,
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  if (input.status === ProjectStatus.COMPLETED && existing.status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      400,
      'Projects must be formally closed using the Project Completion & Closure review workflow.',
      'USE_CLOSURE_WORKFLOW'
    );
  }

  if (existing.status === ProjectStatus.COMPLETED && input.status && input.status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Completed projects are closed historical records and cannot be reopened.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  // Validate date consistency against merged values (new value or existing DB value)
  const mergedStart = input.startDate ?? existing.startDate;
  const mergedEnd = input.endDate !== undefined ? input.endDate : existing.endDate;
  const mergedDeadline = input.applicationDeadline ?? existing.applicationDeadline;

  if (mergedEnd && mergedEnd < mergedStart) {
    throw new ApiError(
      400,
      'End date cannot be earlier than the start date.',
      'VALIDATION_ERROR'
    );
  }

  if (mergedEnd && mergedDeadline > mergedEnd) {
    throw new ApiError(
      400,
      'Application deadline cannot be after the project end date.',
      'VALIDATION_ERROR'
    );
  }

  const data: Prisma.ProjectUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.objectives !== undefined) data.objectives = input.objectives;
  if (input.category !== undefined) data.category = input.category;
  if (input.location !== undefined) data.location = input.location;
  if (input.requiredSkills !== undefined) data.requiredSkills = input.requiredSkills;
  if (input.volunteerCapacity !== undefined) data.volunteerCapacity = input.volunteerCapacity;
  if (input.startDate !== undefined) data.startDate = input.startDate;
  if (input.endDate !== undefined) data.endDate = input.endDate;
  if (input.expectedDuration !== undefined) data.expectedDuration = input.expectedDuration;
  if (input.applicationDeadline !== undefined) data.applicationDeadline = input.applicationDeadline;
  if (input.participationType !== undefined) data.participationType = input.participationType;
  if (input.status !== undefined) data.status = input.status;

  return prisma.project.update({
    where: { id },
    data,
    select: projectSelect,
  });
}

export async function updateProjectStatus(id: string, status: ProjectStatus) {
  const existing = await prisma.project.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Project not found.', 'PROJECT_NOT_FOUND');
  }

  if (status === ProjectStatus.COMPLETED && existing.status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      400,
      'Projects must be formally closed using the Project Completion & Closure review workflow.',
      'USE_CLOSURE_WORKFLOW'
    );
  }

  if (existing.status === ProjectStatus.COMPLETED && status !== ProjectStatus.COMPLETED) {
    throw new ApiError(
      409,
      'Completed projects are closed historical records and cannot be reopened.',
      'PROJECT_ALREADY_CLOSED'
    );
  }

  return prisma.project.update({
    where: { id },
    data: { status },
    select: projectSelect,
  });
}
