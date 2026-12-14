import Project from "../models/Project.js";
import Task from "../models/Task.js";

// ===============================
// PROJECT CONTROLLERS
// ===============================

// Create a project
export const createProject = async (req, res) => {
    try {
        const { name, description = "" } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required",
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description: description.trim(),
            workspace: req.workspace._id,
            createdBy: req.user._id,
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            project,
        });
    } catch (error) {
        console.error("Create Project Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create project",
        });
    }
};

// Get all projects in a workspace
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            workspace: req.workspace._id,
        })
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: projects.length,
            projects,
        });
    } catch (error) {
        console.error("Get Projects Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch projects",
        });
    }
};

// Get one project
export const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.projectId,
            workspace: req.workspace._id,
        }).populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        return res.status(200).json({
            success: true,
            project,
        });
    } catch (error) {
        console.error("Get Project Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch project",
        });
    }
};

// ===============================
// TASK CONTROLLERS
// ===============================

// Create a task inside a project
export const createTask = async (req, res) => {
    try {
        const {
            title,
            description = "",
            assignee,
            priority = "Medium",
            dueDate,
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required",
            });
        }

        const project = await Project.findOne({
            _id: req.params.projectId,
            workspace: req.workspace._id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found in this workspace",
            });
        }

        const allowedPriorities = [
            "Low",
            "Medium",
            "High",
            "Critical",
        ];

        if (!allowedPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority",
            });
        }

        if (dueDate && Number.isNaN(Date.parse(dueDate))) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date",
            });
        }

        let assignedUser = null;

        if (assignee) {
            const isMember = req.workspace.members.some(
                (member) =>
                    member.user.toString() === assignee
            );

            if (!isMember) {
                return res.status(400).json({
                    success: false,
                    message: "Assignee must be a workspace member",
                });
            }

            assignedUser = assignee;
        }

        const task = await Task.create({
            title: title.trim(),
            description: description.trim(),
            workspace: req.workspace._id,
            project: project._id,
            assignee: assignedUser,
            reporter: req.user._id,
            priority,
            dueDate: dueDate || null,
        });

        await task.populate([
            { path: "assignee", select: "name email" },
            { path: "reporter", select: "name email" },
        ]);

        const io = req.app.get("io");
        io?.to(`workspace:${req.workspace._id}`).emit("task:created", {
            taskId: task._id,
            projectId: req.params.projectId,
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            task,
        });
    } catch (error) {
        console.error("Create Task Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create task",
        });
    }
};

// Get tasks belonging to a project
export const getTasks = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.projectId,
            workspace: req.workspace._id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const tasks = await Task.find({
            project: project._id,
            workspace: req.workspace._id,
        })
            .populate("assignee", "name email")
            .populate("reporter", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error) {
        console.error("Get Tasks Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch tasks",
        });
    }
};

// Update task details and progress
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.taskId,
            project: req.params.projectId,
            workspace: req.workspace._id,
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        const isManager = ["Admin", "Manager"].includes(
            req.workspaceMember.role
        );

        // Developers can update only tasks assigned to them
        if (
            !isManager &&
            (!task.assignee ||
                task.assignee.toString() !== req.user._id.toString())
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only update tasks assigned to you",
            });
        }

        const allowedFields = isManager
            ? ["title", "description", "status", "priority", "assignee", "dueDate"]
            : ["description", "status"];

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                task[field] = req.body[field];
            }
        }

        const validStatuses = [
            "Todo",
            "In Progress",
            "In Review",
            "Done",
        ];

        const validPriorities = [
            "Low",
            "Medium",
            "High",
            "Critical",
        ];

        if (!validStatuses.includes(task.status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status",
            });
        }

        if (!validPriorities.includes(task.priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority",
            });
        }

        if (task.assignee) {
            const isMember = req.workspace.members.some(
                (member) =>
                    member.user.toString() === task.assignee.toString()
            );

            if (!isMember) {
                return res.status(400).json({
                    success: false,
                    message: "Assignee must be a workspace member",
                });
            }
        }

        if (task.dueDate && Number.isNaN(Date.parse(task.dueDate))) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date",
            });
        }

        await task.save();

        await task.populate([
            { path: "assignee", select: "name email" },
            { path: "reporter", select: "name email" },
        ]);

        const io = req.app.get("io");
        io?.to(`workspace:${req.workspace._id}`).emit("task:updated", {
            taskId: task._id,
            projectId: req.params.projectId,
        });

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task,
        });
    } catch (error) {
        console.error("Update Task Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update task",
        });
    }
};

