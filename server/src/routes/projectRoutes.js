import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    workspaceAccess,
    authorizeWorkspaceRoles,
} from "../middleware/workspaceMiddleware.js";

import {
    createProject,
    getProjects,
    getProjectById,
    createTask,
    getTasks,
    updateTask,
} from "../controllers/projectController.js";

const router = express.Router();

router.use(protect);

// Project routes
router.post(
    "/:workspaceId/projects",
    workspaceAccess,
    authorizeWorkspaceRoles("Admin", "Manager"),
    createProject
);

router.get(
    "/:workspaceId/projects",
    workspaceAccess,
    getProjects
);

router.get(
    "/:workspaceId/projects/:projectId",
    workspaceAccess,
    getProjectById
);

// Task routes
router.post(
    "/:workspaceId/projects/:projectId/tasks",
    workspaceAccess,
    createTask
);

router.get(
    "/:workspaceId/projects/:projectId/tasks",
    workspaceAccess,
    getTasks
);

router.patch(
    "/:workspaceId/projects/:projectId/tasks/:taskId",
    workspaceAccess,
    updateTask
);

export default router;
