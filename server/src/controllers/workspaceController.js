import User from "../models/User.js";
import Workspace from "../models/Workspace.js";

// Create a workspace
export const createWorkspace = async (req, res) => {
    try {
        const { name, description = "" } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Workspace name is required",
            });
        }

        const workspace = await Workspace.create({
            name: name.trim(),
            description: description.trim(),
            owner: req.user._id,
            members: [
                {
                    user: req.user._id,
                    role: "Admin",
                },
            ],
        });

        await workspace.populate([
            { path: "owner", select: "name email" },
            { path: "members.user", select: "name email avatar" },
        ]);

        return res.status(201).json({
            success: true,
            message: "Workspace created successfully",
            workspace,
        });
    } catch (error) {
        console.error("Create Workspace Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create workspace",
        });
    }
};

// Get all workspaces belonging to the logged-in user
export const getMyWorkspaces = async (req, res) => {
    try {
        const workspaces = await Workspace.find({
            "members.user": req.user._id,
        })
            .populate("owner", "name email")
            .populate("members.user", "name email avatar")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: workspaces.length,
            workspaces,
        });
    } catch (error) {
        console.error("Get Workspaces Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch workspaces",
        });
    }
};

// Get one workspace
export const getWorkspaceById = async (req, res) => {
    try {
        await req.workspace.populate([
            { path: "owner", select: "name email" },
            { path: "members.user", select: "name email avatar" },
        ]);

        return res.status(200).json({
            success: true,
            workspace: req.workspace,
        });
    } catch (error) {
        console.error("Get Workspace Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch workspace",
        });
    }
};

// Add a registered user to a workspace
export const addWorkspaceMember = async (req, res) => {
    try {
        const { email, role = "Developer" } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Member email is required",
            });
        }

        // Admins can assign Manager or Developer.
        // Managers can assign only Developer.
        if (!["Manager", "Developer"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role must be Manager or Developer",
            });
        }

        if (
            req.workspaceMember.role === "Manager" &&
            role !== "Developer"
        ) {
            return res.status(403).json({
                success: false,
                message: "Managers can only add Developers",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail,
        });

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: "Active user not found",
            });
        }

        const alreadyMember = req.workspace.members.some(
            (member) => member.user.toString() === user._id.toString()
        );

        if (alreadyMember) {
            return res.status(409).json({
                success: false,
                message: "User is already a workspace member",
            });
        }

        req.workspace.members.push({
            user: user._id,
            role,
        });

        await req.workspace.save();

        await req.workspace.populate(
            "members.user",
            "name email avatar"
        );

        const addedMember = req.workspace.members.find(
            (member) => member.user._id.toString() === user._id.toString()
        );

        return res.status(201).json({
            success: true,
            message: "Member added successfully",
            member: addedMember,
        });
    } catch (error) {
        console.error("Add Workspace Member Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to add workspace member",
        });
    }
};
