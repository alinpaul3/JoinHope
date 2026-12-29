import { Request, Response } from 'express';
import {
  addMemberToTeam,
  assignVolunteerToProject,
  createProjectTeam,
  deleteProjectTeam,
  getProjectAllocationsOverview,
  listProjectTeams,
  reassignVolunteerTeam,
  removeMemberFromTeam,
  removeVolunteerAssignment,
  updateProjectTeam,
} from '../services/team.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  AddTeamMemberInput,
  CreateAssignmentInput,
  CreateTeamInput,
  ReassignTeamInput,
  UpdateTeamInput,
} from '../validators/team.validator';

export const getAllocationsOverview = asyncHandler(
  async (req: Request, res: Response) => {
    const overview = await getProjectAllocationsOverview(req.params.projectId);
    res.status(200).json({
      success: true,
      data: overview,
    });
  }
);

export const postProjectAssignment = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const input = req.body as CreateAssignmentInput;
    const assignment = await assignVolunteerToProject(
      req.user.id,
      req.params.projectId,
      input
    );

    res.status(201).json({
      success: true,
      data: { assignment },
      message: 'Volunteer allocated to project successfully.',
    });
  }
);

export const patchProjectAssignment = asyncHandler(
  async (req: Request, res: Response) => {
    const { teamId } = req.body as ReassignTeamInput;
    const assignment = await reassignVolunteerTeam(
      req.params.projectId,
      req.params.assignmentId,
      teamId
    );

    res.status(200).json({
      success: true,
      data: { assignment },
      message: teamId
        ? 'Volunteer reassigned to team.'
        : 'Volunteer removed from team (still allocated to project).',
    });
  }
);

export const deleteProjectAssignment = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await removeVolunteerAssignment(
      req.params.projectId,
      req.params.assignmentId
    );

    res.status(200).json({
      success: true,
      data: result,
      message: 'Volunteer removed from project allocation.',
    });
  }
);

export const getTeams = asyncHandler(async (req: Request, res: Response) => {
  const teams = await listProjectTeams(req.params.projectId);
  res.status(200).json({
    success: true,
    data: { teams },
  });
});

export const postTeam = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as CreateTeamInput;
  const team = await createProjectTeam(req.params.projectId, input);

  res.status(201).json({
    success: true,
    data: { team },
    message: 'Project team created successfully.',
  });
});

export const patchTeam = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateTeamInput;
  const team = await updateProjectTeam(
    req.params.projectId,
    req.params.teamId,
    input
  );

  res.status(200).json({
    success: true,
    data: { team },
    message: 'Team updated successfully.',
  });
});

export const deleteTeam = asyncHandler(async (req: Request, res: Response) => {
  const result = await deleteProjectTeam(req.params.projectId, req.params.teamId);

  res.status(200).json({
    success: true,
    data: result,
    message: 'Team deleted. Allocated members remain assigned to the project.',
  });
});

export const postTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const { assignmentId } = req.body as AddTeamMemberInput;
  const assignment = await addMemberToTeam(
    req.params.projectId,
    req.params.teamId,
    assignmentId
  );

  res.status(200).json({
    success: true,
    data: { assignment },
    message: 'Volunteer added to team.',
  });
});

export const deleteTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await removeMemberFromTeam(
    req.params.projectId,
    req.params.teamId,
    req.params.assignmentId
  );

  res.status(200).json({
    success: true,
    data: { assignment },
    message: 'Volunteer removed from team.',
  });
});
