import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    workspaceAccess,
    authorizeWorkspaceRoles,
} from "../middleware/workspaceMiddleware.js";

import {
    createWorkspace,
    getMyWorkspaces,
    getWorkspaceById,
    addWorkspaceMember,
} from "../controllers/workspaceController.js";

const router = express.Router();

// All routes require login
router.use(protect);

// Create a workspace
router.post("/", createWorkspace);

// Get all workspaces of the logged-in user
router.get("/", getMyWorkspaces);

// Get one workspace (members only)
router.get(
    "/:workspaceId",
    workspaceAccess,
    getWorkspaceById
);

// Add a member (Admin or Manager only)
router.post(
    "/:workspaceId/members",
    workspaceAccess,
    authorizeWorkspaceRoles("Admin", "Manager"),
    addWorkspaceMember
);

export default router;
