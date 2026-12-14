import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";

// Check whether the logged-in user belongs to the workspace
export const workspaceAccess = async (req, res, next) => {
    try {
        const { workspaceId } = req.params;

        if (!mongoose.isValidObjectId(workspaceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid workspace ID",
            });
        }

        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found",
            });
        }

        const member = workspace.members.find(
            (item) =>
                item.user.toString() === req.user._id.toString()
        );

        if (!member) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this workspace",
            });
        }

        req.workspace = workspace;
        req.workspaceMember = member;

        next();
    } catch (error) {
        console.error("Workspace Access Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify workspace access",
        });
    }
};

// Check the user's role within this particular workspace
export const authorizeWorkspaceRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.workspaceMember) {
            return res.status(403).json({
                success: false,
                message: "Workspace membership required",
            });
        }

        if (!allowedRoles.includes(req.workspaceMember.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission for this action",
            });
        }

        next();
    };
};
