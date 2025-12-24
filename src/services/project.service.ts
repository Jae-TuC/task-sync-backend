import z from "zod";
import { createProjectSchema } from "../validations/project.validation";
import ProjectModel from "../model/project.model";
import { NotFoundException } from "../util/appErrors";
import TaskModel from "../model/task.model";
import mongoose from "mongoose";
import { TaskStatusEnum } from "../enums/task.enum";

export const createProjectService = async (userId: string, workspaceId: string, body: z.infer<typeof createProjectSchema>) => {
    const { emoji, name, description } = body;

    const project = new ProjectModel({
        ...(emoji && { emoji }),
        name: name,
        description: description,
        workspace: workspaceId,
        createdBy: userId,
    })

    await project.save();

    return { project }
}

export const getAllProjectInWorkspaceService = async (workspaceId: string, pageSize: number, pageNumber: number) => {
    const totalCount = await ProjectModel.countDocuments({ workspace: workspaceId })

    const skip = (pageNumber - 1) * pageSize;
    const projects = await ProjectModel.find({ workspace: workspaceId })
        .skip(skip)
        .limit(pageSize)
        .populate("createdBy", "_id name profilePicture -password")
        .sort({ createdAt: -1 })
        .exec()
    const totalPage = Math.ceil(totalCount / pageSize)
    return { projects, totalCount, totalPage, skip }

}

export const getProjectByIdAndWorkspaceIdService = async (projectId: string, workspaceId: string) => {
    const project = await ProjectModel.findOne({
        _id: projectId,
        workspace: workspaceId
    }).select("_id emoji name description")

    if (!project) {
        throw new NotFoundException("Project not found or does not belong to this specific workspace")
    }

    return { project }
}

export const getProjectAnalyticsService = async (projectId: string, workspaceId: string) => {
    const project = await ProjectModel.findById(projectId)

    if (!project || project.workspace.toString() !== workspaceId) {
        throw new NotFoundException("Project not found or does not belong to this specific workspace")
    }

    const currentDate = new Date()
    // using mongoose agregate
    const taskAnalytics = await TaskModel.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId),
            }
        },
        {
            $facet: {
                totalTasks: [{ $count: "count" }],
                overdueDate: [{
                    $match: {
                        dueDate: { $lt: currentDate },
                        status: { $ne: TaskStatusEnum.DONE }
                    }
                },
                {
                    $count: "count"
                }],
                completed: [{
                    $match: { status: TaskStatusEnum.DONE }
                },
                {
                    $count: "count"
                }]
            }
        }
    ]);

    const _analytics = taskAnalytics[0];
    const analytics = {
        totalTasks: _analytics.totalTasks[0]?.count ?? 0,
        overdueTask: _analytics.overdueDate[0]?.count ?? 0,
        completedTask: _analytics.completed[0]?.count ?? 0,
    }
    return { analytics }
}


export const updateProjectService = async (projectId: string, workspaceId: string, body: z.infer<typeof createProjectSchema>) => {
    const { emoji, name, description } = body;

    const project = await ProjectModel.findById(projectId)

    if (!project || project.workspace.toString() !== workspaceId) {
        throw new NotFoundException("Project not found or does not belong to this specific workspace")
    }

    if (emoji) project.emoji = emoji || project.emoji
    if (name) project.name = name || project.name
    if (description) project.description = description || project.description

    await project.save()

    return { project }
}

export const deleteProjectService = async (projectId: string, workspaceId: string) => {
    const project = await ProjectModel.findOne({
        _id: projectId,
        workspace: workspaceId
    })

    if (!project || project.workspace.toString() !== workspaceId) {
        throw new NotFoundException("Project not found or does not belong to this specific workspace")
    }
    await project.deleteOne()
    await TaskModel.deleteMany({ project: project._id })
}