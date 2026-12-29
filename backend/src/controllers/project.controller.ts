import { Request, Response } from 'express';
import {
  createProject,
  getProjectById,
  listProjects,
  updateProject,
  updateProjectStatus,
} from '../services/project.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
  UpdateProjectStatusInput,
} from '../validators/project.validator';

export const getProjects = asyncHandler(async (req: Request, res: Response) => {
  const filters = req.query as unknown as ListProjectsQuery;
  const projects = await listProjects(filters);

  res.status(200).json({
    success: true,
    data: { projects },
  });
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await getProjectById(req.params.id);

  res.status(200).json({
    success: true,
    data: { project },
  });
});

export const postProject = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const input = req.body as CreateProjectInput;
  const project = await createProject(req.user.id, input);

  res.status(201).json({
    success: true,
    data: { project },
    message: 'Project created successfully.',
  });
});

export const patchProject = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateProjectInput;
  const project = await updateProject(req.params.id, input);

  res.status(200).json({
    success: true,
    data: { project },
    message: 'Project updated successfully.',
  });
});

export const patchProjectStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as UpdateProjectStatusInput;
  const project = await updateProjectStatus(req.params.id, status);

  res.status(200).json({
    success: true,
    data: { project },
    message: `Project status updated to ${status.toLowerCase()}.`,
  });
});
