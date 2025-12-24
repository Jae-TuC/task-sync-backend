import { Router } from "express"
import { joinWorkspaceController } from "../controllers/member.controller"

const memberRoutes = Router()

memberRoutes.put("/workspace/:inviteCode/join", joinWorkspaceController)

export default memberRoutes