import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import z from "zod";
import { joinWorkspaceByInvite } from "../services/member.service";
import { HTTPSTATUS } from "../config/http.config";


export const joinWorkspaceController = asyncHandler(async (req: Request, res: Response) => {
    const inviteCode = z.string().trim().min(1, { message: "Invite code is required" }).parse(req.params.inviteCode)
    const userId = req.user?._id

    const { role, workspaceId } = await joinWorkspaceByInvite(userId, inviteCode as string)

    return res.status(HTTPSTATUS.OK).json({
        message: "Join workspace successfully",
        role,
        workspaceId
        
    })
})