import { z } from "zod"

export const nameSchema = z.string().trim().min(1, { message: "Name is required" }).max(255);
export const descriptionSchema = z.string().trim().min(1, { message: "Name is required" }).max(255).optional();

export const workspaceIdSchema =z.string().trim().min(1, {message: "Workspace Id is required"})

export const changeRoleSchema = z.object({
    roleId: z.string().trim().min(1, {message: "Role Id is required"}),
    memberId: z.string().trim().min(1, {message: "Member Id is required"})
})

export const createWorkspaceSchema = z.object({
    name: nameSchema,
    description: descriptionSchema
})
export const updateWorkspaceSchema = z.object({
    name: nameSchema,
    description: descriptionSchema
})
