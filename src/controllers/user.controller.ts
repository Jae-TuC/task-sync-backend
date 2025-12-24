import { HTTPSTATUS } from "../config/http.config";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { Request, Response } from "express";
import { fetchCurrentUser } from "../services/user.service";

export const getCurrentUserContoller = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?._id

    const { user } = await fetchCurrentUser(userId)

    return res.status(HTTPSTATUS.OK).json({
        message: "User fetch successfully",
        user
    })
});