import UserModel from "../model/user.model"
import { BadRequestException } from "../util/appErrors";

export const fetchCurrentUser = async (userId: string) => {
    const user = await UserModel.findById(userId).populate("currentWorkspace").select("-password");

    if (!user) {
        throw new BadRequestException("User not found");
    }

    return { user }
}