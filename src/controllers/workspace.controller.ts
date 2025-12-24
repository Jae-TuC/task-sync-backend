import { Request, Response } from "express"
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { changeRoleSchema, createWorkspaceSchema, updateWorkspaceSchema, workspaceIdSchema } from "../validations/workspace.validation";
import { HTTPSTATUS } from "../config/http.config";
import { changeMemberRoleService, createWorkspaceService, deleteWorkspaceByIdService, getAllWorkspaceUserIsMemberService, getWorkspaceAnalyticsService, getWorkspaceByIdService, getWorkspaceMemberService, updateWorkspaceByIdService } from "../services/workspace.service";

import { getMemberRoleInWorkspace } from "../services/member.service";
import { Permissions } from "../enums/role.enum";
import { roleGuard } from "../util/roleGuard";

export const createWorkspaceController = asyncHandler(async (req: Request, res: Response) => {
    const body = createWorkspaceSchema.parse({ ...req.body });

    const userId = req.user?._id;
    const { workspace } = await createWorkspaceService(userId, body);

    return res.status(HTTPSTATUS.CREATED).json({
        message: "Workspace created successfully",
        workspace
    })
})

export const getAllWorkspaceUserIsMemberController = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?._id;
    const workspaces = await getAllWorkspaceUserIsMemberService(userId);
    return res.status(HTTPSTATUS.OK).json({
        message: "Workspaces fetched successfully",
        workspaces
    })
})

export const getWorkspaceByIdController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const userId = req.user?._id

    await getMemberRoleInWorkspace(userId, workspaceId);

    const { workspace } = await getWorkspaceByIdService(workspaceId);
    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace fetched successfully",
        workspace
    })
})

export const getWorkspaceMemberController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const userId = req.user?._id

    await getMemberRoleInWorkspace(userId, workspaceId);

    const { role } = await getMemberRoleInWorkspace(userId, workspaceId);
    roleGuard(role, [Permissions.VIEW_ONLY])

    const { roles, members } = await getWorkspaceMemberService(workspaceId);


    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace members fetched successfully",
        members,
        roles
    })

})

export const getWorkspaceAnalyticsController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId);
    roleGuard(role, [Permissions.VIEW_ONLY])

    const { analytics } = await getWorkspaceAnalyticsService(workspaceId);

    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace analytics fetched successfully",
        analytics
    })
})

export const changeWorkspaceMemberRoleController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const { roleId, memberId } = changeRoleSchema.parse({ ...req.body });

    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId);
    roleGuard(role, [Permissions.CHANGE_MEMBER_ROLE])

    const { member } = await changeMemberRoleService(workspaceId, memberId, roleId)

    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace member role changed successfully",
        member
    })
})

export const updateWorkspaceByIdController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const { name, description } = updateWorkspaceSchema.parse(req.body);

    const userId = req.user?._id

    const { role } = await getMemberRoleInWorkspace(userId, workspaceId);
    roleGuard(role, [Permissions.EDIT_WORKSPACE])


    const { workspace } = await updateWorkspaceByIdService(workspaceId, name, description);

    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace updated successfully",
        workspace
    })

})

export const deleteWorkspaceByIdController = asyncHandler(async (req: Request, res: Response) => {
    const workspaceId = workspaceIdSchema.parse(req.params.id);
    const userId = req.user?._id;

    const { role } = await getMemberRoleInWorkspace(userId, workspaceId);
    roleGuard(role, [Permissions.DELETE_WORKSPACE]);

    const { currentWorkspace } = await deleteWorkspaceByIdService(workspaceId, userId)

    return res.status(HTTPSTATUS.OK).json({
        message: "Workspace deleted successfully",
        currentWorkspace
    })
})