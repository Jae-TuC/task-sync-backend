import { z } from "zod"
import WorkspaceModel from "../model/workspace.mode";
import { createWorkspaceSchema } from "../validations/workspace.validation";
import UserModel from "../model/user.model";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../util/appErrors";
import RoleModel from "../model/role-permission.model";
import { Roles } from "../enums/role.enum";
import MemberModel from "../model/member.model";
import mongoose from "mongoose";
import TaskModel from "../model/task.model";
import { TaskStatusEnum } from "../enums/task.enum";
import ProjectModel from "../model/project.model";

export const createWorkspaceService = async (userId: string, body: z.infer<typeof createWorkspaceSchema>) => {
    const { name, description } = body;

    const user = await UserModel.findById(userId);
    if (!user) {
        throw new NotFoundException("User not found");
    }

    const ownerRole = await RoleModel.findOne({ name: Roles.OWNER });
    if (!ownerRole) {
        throw new NotFoundException("Owner role not found");
    }
    const workspace = await WorkspaceModel.create({
        name: name,
        description: description,
        owner: user?._id
    })

    await workspace.save();

    const member = await MemberModel.create({
        userId: user._id,
        workspaceId: workspace._id,
        role: ownerRole._id,
        joinedAt: new Date()
    })
    await member.save();

    user.currentWorkspace = workspace._id as mongoose.Types.ObjectId;
    await user.save();

    return {
        workspace
    }
}

export const getAllWorkspaceUserIsMemberService = async (userId: string) => {
    const memberships = await MemberModel.find({ userId: userId }).populate("workspaceId").select("-password").exec();

    const workspaces = memberships.map((membership) => membership.workspaceId);
    return { workspaces };
}

export const getWorkspaceByIdService = async (workspaceId: string) => {
    const workspace = await WorkspaceModel.findById(workspaceId);

    if (!workspace) {
        throw new NotFoundException("Workspace not found");
    }

    const member = await MemberModel.find({ workspaceId }).populate("role")
    const workspaceWithMembers = { ...workspace.toObject(), members: member };

    return { workspace: workspaceWithMembers };
}

export const getWorkspaceMemberService = async (workspaceId: string) => {
    const members = await MemberModel.find({ workspaceId }).populate("userId", "name email profilePicture -password").populate("role", "name");
    const roles = await RoleModel.find({}, { name: 1, _id: 1 }).select("-permission").lean()
    return { members, roles };
}

export const getWorkspaceAnalyticsService = async (workspaceId: string) => {
    const currentDate = new Date()

    const totalTask = await TaskModel.countDocuments({ workspace: workspaceId });
    const overdueTask = await TaskModel.countDocuments({ workspace: workspaceId, dueDate: { $lt: currentDate }, status: TaskStatusEnum.TODO });
    const completedTask = await TaskModel.countDocuments({ workspace: workspaceId, status: TaskStatusEnum.DONE });

    const analytics = {
        totalTask,
        overdueTask,
        completedTask
    }

    return { analytics }
}

export const changeMemberRoleService = async (workspaceId: string, memberId: string, roleId: string) => {
    const workspace = await WorkspaceModel.findById(workspaceId);
    if (!workspace) {
        throw new NotFoundException("Workspace not found");
    }

    const role = await RoleModel.findById(roleId);
    if (!role) {
        throw new NotFoundException("Role not found");
    }
    const member = await MemberModel.findOne({
        userId: memberId,
        workspaceId: workspaceId
    });
    if (!member) {
        throw new NotFoundException("Member not found");
    }

    member.role = role;
    await member.save();

    return { member };
}

export const updateWorkspaceByIdService = async (workspaceId: string, name: string, description?: string) => {
    const workspace = await WorkspaceModel.findById(workspaceId);
    if (!workspace) {
        throw new NotFoundException("Workspace not found");
    }

    workspace.name = name || workspace.name;
    workspace.description = description || workspace.description;
    await workspace.save();

    return { workspace };
}

export const deleteWorkspaceByIdService = async (workspaceId: string, userId: string) => {
    try {
        const workspace = await WorkspaceModel.findById(workspaceId);
        if (!workspace) {
            throw new NotFoundException("Workspace not found");
        }

        if (workspace.owner.toString() !== userId) {
            throw new BadRequestException("Only the owner can delete the workspace");
        }

        const user = await UserModel.findById(userId);
        if (!user) {
            throw new NotFoundException("User not found");
        }

        await ProjectModel.deleteMany({ workspace: workspaceId });
        await TaskModel.deleteMany({ workspace: workspaceId });

        await MemberModel.deleteMany({ workspaceId });

        if (user.currentWorkspace?.equals(workspaceId)) {
            const memberWorkspace = await MemberModel.findOne({ userId })
            user.currentWorkspace = memberWorkspace ? memberWorkspace.workspaceId : null;

            await user.save()
        }
        await workspace.deleteOne();

        return { currentWorkspace: user.currentWorkspace };
    } catch (error) {
        throw error;
    }
}