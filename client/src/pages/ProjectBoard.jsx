import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Search,
    RefreshCw,
    CalendarDays,
    UserRound,
    X,
    FolderKanban,
} from "lucide-react";
import { io } from "socket.io-client";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const COLUMNS = [
    { value: "Todo", label: "To Do" },
    { value: "In Progress", label: "In Progress" },
    { value: "In Review", label: "In Review" },
    { value: "Done", label: "Completed" },
];

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

const EMPTY_FORM = {
    title: "",
    description: "",
    priority: "Medium",
    assignee: "",
    dueDate: "",
    status: "Todo",
};

const ProjectBoard = () => {
    const { workspaceId, projectId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [workspace, setWorkspace] = useState(null);
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [search, setSearch] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [assigneeFilter, setAssigneeFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [draggedTaskId, setDraggedTaskId] = useState(null);

    const member = useMemo(() => {
        return workspace?.members?.find((item) => {
            const memberId = item.user?._id || item.user;
            return String(memberId) === String(user?.id);
        });
    }, [workspace, user]);

    const canManageTasks = ["Admin", "Manager"].includes(member?.role);

    const loadBoard = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            setError("");

            const [workspaceResponse, projectResponse, tasksResponse] =
                await Promise.all([
                    api.get(`/workspaces/${workspaceId}`),
                    api.get(
                        `/workspaces/${workspaceId}/projects/${projectId}`
                    ),
                    api.get(
                        `/workspaces/${workspaceId}/projects/${projectId}/tasks`
                    ),
                ]);

            setWorkspace(workspaceResponse.data.workspace);
            setProject(projectResponse.data.project);
            setTasks(tasksResponse.data.tasks || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load this project. Please refresh."
            );
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [workspaceId, projectId]);

    useEffect(() => {
        loadBoard();
    }, [loadBoard]);

    // Connect to the workspace's real-time task events.
    useEffect(() => {
        const token = localStorage.getItem("taskflow_token");
        if (!token) return;

        const socket = io("http://localhost:5000", {
            auth: { token },
            transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
            socket.emit("workspace:join", workspaceId);
        });

        const refreshTasks = () => {
            loadBoard(false);
        };

        socket.on("task:created", refreshTasks);
        socket.on("task:updated", refreshTasks);

        return () => {
            socket.off("task:created", refreshTasks);
            socket.off("task:updated", refreshTasks);
            socket.disconnect();
        };
    }, [workspaceId, loadBoard]);

    const openCreateModal = () => {
        setEditingTask(null);
        setForm(EMPTY_FORM);
        setError("");
        setNotice("");
        setShowModal(true);
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setForm({
            title: task.title || "",
            description: task.description || "",
            priority: task.priority || "Medium",
            assignee: task.assignee?._id || "",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().slice(0, 10)
                : "",
            status: task.status || "Todo",
        });
        setError("");
        setNotice("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;
        setShowModal(false);
        setEditingTask(null);
        setForm(EMPTY_FORM);
    };

    const handleSaveTask = async (event) => {
        event.preventDefault();

        if (!form.title.trim() && !editingTask) return;

        try {
            setSaving(true);
            setError("");
            setNotice("");

            if (editingTask) {
                const payload = canManageTasks
                    ? {
                        title: form.title.trim(),
                        description: form.description.trim(),
                        priority: form.priority,
                        assignee: form.assignee || null,
                        dueDate: form.dueDate || null,
                        status: form.status,
                    }
                    : {
                        description: form.description.trim(),
                        status: form.status,
                    };

                const response = await api.patch(
                    `/workspaces/${workspaceId}/projects/${projectId}/tasks/${editingTask._id}`,
                    payload
                );

                setTasks((previous) =>
                    previous.map((task) =>
                        task._id === editingTask._id
                            ? response.data.task
                            : task
                    )
                );

                setNotice("Task updated successfully.");
            } else {
                const response = await api.post(
                    `/workspaces/${workspaceId}/projects/${projectId}/tasks`,
                    {
                        title: form.title.trim(),
                        description: form.description.trim(),
                        priority: form.priority,
                        assignee: form.assignee || undefined,
                        dueDate: form.dueDate || undefined,
                    }
                );

                setTasks((previous) => [
                    response.data.task,
                    ...previous,
                ]);

                setNotice("Task created successfully.");
            }

            setShowModal(false);
            setEditingTask(null);
            setForm(EMPTY_FORM);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save the task."
            );
        } finally {
            setSaving(false);
        }
    };

    const changeTaskStatus = async (task, nextStatus) => {
        if (task.status === nextStatus) return;

        try {
            setError("");
            const response = await api.patch(
                `/workspaces/${workspaceId}/projects/${projectId}/tasks/${task._id}`,
                { status: nextStatus }
            );

            setTasks((previous) =>
                previous.map((item) =>
                    item._id === task._id ? response.data.task : item
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update task status."
            );
            await loadBoard(false);
        }
    };

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const searchMatch =
                task.title?.toLowerCase().includes(search.toLowerCase()) ||
                task.description?.toLowerCase().includes(search.toLowerCase());

            const priorityMatch =
                priorityFilter === "All" ||
                task.priority === priorityFilter;

            const assigneeId = task.assignee?._id || "";
            const assigneeMatch =
                assigneeFilter === "All" ||
                assigneeId === assigneeFilter;

            return searchMatch && priorityMatch && assigneeMatch;
        });
    }, [tasks, search, priorityFilter, assigneeFilter]);

    const getPriorityClass = (priority) => {
        return `priority-${(priority || "medium").toLowerCase()}`;
    };

    if (loading) {
        return (
            <main className="board-loading">
                Loading your project board...
            </main>
        );
    }

    if (!project || !workspace) {
        return (
            <main className="board-loading">
                <p>{error || "Project could not be found."}</p>
                <button
                    className="board-secondary-button"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to dashboard
                </button>
            </main>
        );
    }

    return (
        <main className="board-page">
            <header className="board-header">
                <div className="board-brand">
                    <div className="brand-mark small">TF</div>
                    <span>Developer TaskFlow</span>
                </div>

                <button
                    className="board-secondary-button"
                    onClick={() => navigate("/dashboard")}
                >
                    <ArrowLeft size={16} />
                    Dashboard
                </button>
            </header>

            <section className="board-content">
                <div className="board-breadcrumb">
                    <span>{workspace.name}</span>
                    <span>/</span>
                    <FolderKanban size={15} />
                    <span>{project.name}</span>
                </div>

                <div className="board-title-row">
                    <div>
                        <p className="eyebrow">PROJECT BOARD</p>
                        <h1>{project.name}</h1>
                        <p className="board-description">
                            {project.description || "Manage your project tasks."}
                        </p>
                    </div>

                    <button
                        className="board-primary-button"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        Create task
                    </button>
                </div>

                {error && (
                    <div className="board-alert board-error">{error}</div>
                )}

                {notice && (
                    <div className="board-alert board-success">{notice}</div>
                )}

                <div className="board-toolbar">
                    <div className="board-search">
                        <Search size={17} />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search tasks..."
                        />
                    </div>

                    <select
                        value={priorityFilter}
                        onChange={(event) => setPriorityFilter(event.target.value)}
                    >
                        <option value="All">All priorities</option>
                        {PRIORITIES.map((priority) => (
                            <option key={priority} value={priority}>
                                {priority}
                            </option>
                        ))}
                    </select>

                    <select
                        value={assigneeFilter}
                        onChange={(event) => setAssigneeFilter(event.target.value)}
                    >
                        <option value="All">All assignees</option>
                        {workspace.members?.map((item) => {
                            const person = item.user;
                            if (!person?._id) return null;

                            return (
                                <option key={person._id} value={person._id}>
                                    {person.name}
                                </option>
                            );
                        })}
                    </select>

                    <button
                        className="board-icon-button"
                        onClick={() => loadBoard()}
                        title="Refresh board"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                <div className="kanban-board">
                    {COLUMNS.map((column) => {
                        const columnTasks = filteredTasks.filter(
                            (task) => task.status === column.value
                        );

                        return (
                            <section
                                className="kanban-column"
                                key={column.value}
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    const task = tasks.find(
                                        (item) => item._id === draggedTaskId
                                    );

                                    if (task) {
                                        changeTaskStatus(task, column.value);
                                    }

                                    setDraggedTaskId(null);
                                }}
                            >
                                <div className="kanban-column-heading">
                                    <h2>{column.label}</h2>
                                    <span>{columnTasks.length}</span>
                                </div>

                                <div className="kanban-task-list">
                                    {columnTasks.map((task) => (
                                        <article
                                            className="task-card"
                                            key={task._id}
                                            draggable
                                            onDragStart={() =>
                                                setDraggedTaskId(task._id)
                                            }
                                            onDragEnd={() =>
                                                setDraggedTaskId(null)
                                            }
                                            onClick={() => openEditModal(task)}
                                        >
                                            <div className="task-card-top">
                                                <span
                                                    className={`task-priority ${getPriorityClass(task.priority)}`}
                                                >
                                                    {task.priority}
                                                </span>
                                                <span className="task-edit-hint">
                                                    Edit
                                                </span>
                                            </div>

                                            <h3>{task.title}</h3>

                                            {task.description && (
                                                <p>{task.description}</p>
                                            )}

                                            <div className="task-card-meta">
                                                <span>
                                                    <UserRound size={14} />
                                                    {task.assignee?.name || "Unassigned"}
                                                </span>

                                                {task.dueDate && (
                                                    <span>
                                                        <CalendarDays size={14} />
                                                        {new Date(task.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </article>
                                    ))}

                                    {columnTasks.length === 0 && (
                                        <div className="kanban-empty">
                                            No tasks here
                                        </div>
                                    )}
                                </div>

                                {canManageTasks && (
                                    <button
                                        className="column-add-button"
                                        onClick={openCreateModal}
                                    >
                                        <Plus size={16} />
                                        Add task
                                    </button>
                                )}
                            </section>
                        );
                    })}
                </div>

                <p className="board-tip">
                    Tip: Drag a task card into another column to update its status.
                    You can also open a card to edit it.
                </p>
            </section>

            {showModal && (
                <div
                    className="task-modal-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <section className="task-modal">
                        <div className="task-modal-heading">
                            <div>
                                <p className="eyebrow">
                                    {editingTask ? "UPDATE TASK" : "NEW TASK"}
                                </p>
                                <h2>
                                    {editingTask ? "Edit task" : "Create a task"}
                                </h2>
                            </div>

                            <button
                                className="board-icon-button"
                                onClick={closeModal}
                                type="button"
                                aria-label="Close"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveTask}>
                            {(!editingTask || canManageTasks) && (
                                <>
                                    <label htmlFor="taskTitle">Task title</label>
                                    <input
                                        id="taskTitle"
                                        value={form.title}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                title: event.target.value,
                                            })
                                        }
                                        required
                                        minLength={2}
                                        maxLength={150}
                                        placeholder="What needs to be done?"
                                    />
                                </>
                            )}

                            <label htmlFor="taskDescription">Description</label>
                            <textarea
                                id="taskDescription"
                                rows={3}
                                maxLength={2000}
                                value={form.description}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        description: event.target.value,
                                    })
                                }
                                placeholder="Add task details..."
                            />

                            {(!editingTask || canManageTasks) && (
                                <>
                                    <div className="task-form-grid">
                                        <div>
                                            <label htmlFor="taskPriority">Priority</label>
                                            <select
                                                id="taskPriority"
                                                value={form.priority}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        priority: event.target.value,
                                                    })
                                                }
                                            >
                                                {PRIORITIES.map((priority) => (
                                                    <option
                                                        key={priority}
                                                        value={priority}
                                                    >
                                                        {priority}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor="taskDueDate">Due date</label>
                                            <input
                                                id="taskDueDate"
                                                type="date"
                                                value={form.dueDate}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        dueDate: event.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    </div>

                                    <label htmlFor="taskAssignee">Assign to</label>
                                    <select
                                        id="taskAssignee"
                                        value={form.assignee}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                assignee: event.target.value,
                                            })
                                        }
                                    >
                                        <option value="">Unassigned</option>
                                        {workspace.members?.map((item) => {
                                            const person = item.user;
                                            if (!person?._id) return null;

                                            return (
                                                <option
                                                    key={person._id}
                                                    value={person._id}
                                                >
                                                    {person.name}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </>
                            )}

                            {editingTask && (
                                <>
                                    <label htmlFor="taskStatus">Status</label>
                                    <select
                                        id="taskStatus"
                                        value={form.status}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                status: event.target.value,
                                            })
                                        }
                                    >
                                        {COLUMNS.map((column) => (
                                            <option
                                                key={column.value}
                                                value={column.value}
                                            >
                                                {column.label}
                                            </option>
                                        ))}
                                    </select>
                                </>
                            )}

                            <div className="task-modal-actions">
                                <button
                                    type="button"
                                    className="board-secondary-button"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="board-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                            ? "Save changes"
                                            : "Create task"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
};

export default ProjectBoard;
