import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { createProjectSchema, projectIdSchema, updateProjectSchema } from "../validations/project.validation";
import { workspaceIdSchema } from "../validations/workspace.validation";
import { getMemberRoleInWorkspace } from "../services/member.service";
import { roleGuard } from "../util/roleGuard";
import { Permissions } from "../enums/role.enum";
import { createProjectService, deleteProjectService, getAllProjectInWorkspaceService, getProjectAnalyticsService, getProjectByIdAndWorkspaceIdService, updateProjectService } from "../services/project.service";
import { HTTPSTATUS } from "../config/http.config";

export const createProjectController = asyncHandler(async (req: Request, res: Response) => {
    const body = createProjectSchema.parse({ ...req.body })
    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)

    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId)
    roleGuard(role, [Permissions.CREATE_PROJECT])

    const { project } = await createProjectService(userId, workspaceId, body)

    return res.status(HTTPSTATUS.OK).json({
        message: "Project created successfully",
        project
    })
})

export const getAllProjectInWorkspaceController = asyncHandler(async (req: Request, res: Response) => {
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const pageNumber = parseInt(req.query.pageNumber as string) || 1

    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)

    const { projects, totalCount, totalPage, skip } = await getAllProjectInWorkspaceService(workspaceId, pageSize, pageNumber)

    return res.status(HTTPSTATUS.OK).json({
        message: "Projects fetched successfully",
        projects,
        pagination: {
            totalCount,
            pageSize,
            pageNumber,
            totalPage,
            skip,
            limit: pageSize
        }
    })
})

export const getProjectByWorksapceAndProjectIdController = asyncHandler(async (req: Request, res: Response) => {
    const projectId = projectIdSchema.parse(req.params.id)
    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)

       const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId)
    roleGuard(role, [Permissions.VIEW_ONLY])

    const { project } = await getProjectByIdAndWorkspaceIdService(projectId, workspaceId)

    return res.status(HTTPSTATUS.OK).json({
        message: "Project fetched successfully",
        project
    })
})

export const getPrjectAnlyticsController = asyncHandler(async (req: Request, res: Response) => {
    const projectId = projectIdSchema.parse(req.params.id)
    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)

    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId)
    roleGuard(role, [Permissions.VIEW_ONLY])

    const { analytics } = await getProjectAnalyticsService(projectId, workspaceId)

    return res.status(HTTPSTATUS.OK).json({
        message: "Project analytics fetched successfully",
        analytics
    })
})

export const updateProjectController = asyncHandler(async (req: Request, res: Response) => {

    const projectId = projectIdSchema.parse(req.params.id)
    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)
    
    const body = updateProjectSchema.parse({...req.body})

    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId)
    roleGuard(role, [Permissions.EDIT_PROJECT])

    const { project } = await updateProjectService(projectId, workspaceId, body)

    return res.status(HTTPSTATUS.OK).json({
        message: "Project updated successfully",
        project
    })
})


export const deleteProjectController = asyncHandler(async (req: Request, res: Response) => {
    const projectId = projectIdSchema.parse(req.params.id)
    const workspaceId = workspaceIdSchema.parse(req.params.workspaceId)

    const userId = req.user?._id
    const { role } = await getMemberRoleInWorkspace(userId, workspaceId)
    roleGuard(role, [Permissions.DELETE_PROJECT])

    await deleteProjectService(projectId, workspaceId)

    return res.status(HTTPSTATUS.OK).json({
        message: "Project deleted successfully"
    })
})