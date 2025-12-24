import { Router } from "express";
import { createProjectController, deleteProjectController, getAllProjectInWorkspaceController, getPrjectAnlyticsController, getProjectByWorksapceAndProjectIdController, updateProjectController } from "../controllers/project.controller";

const projectRoutes = Router();

projectRoutes.post("/workspace/:workspaceId/create", createProjectController)
projectRoutes.get("/workspace/:workspaceId/all", getAllProjectInWorkspaceController)
projectRoutes.get("/:id/workspace/:workspaceId", getProjectByWorksapceAndProjectIdController)
projectRoutes.get("/:id/workspace/:workspaceId/analytics", getPrjectAnlyticsController)
projectRoutes.put("/:id/workspace/:workspaceId/update", updateProjectController)
projectRoutes.delete("/:id/workspace/:workspaceId/delete", deleteProjectController)

export default projectRoutes;