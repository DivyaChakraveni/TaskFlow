import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus, LogOut, Layers, RefreshCw } from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [workspaces, setWorkspaces] = useState([]);
    const [selectedWorkspace, setSelectedWorkspace] = useState(null);
    const [projects, setProjects] = useState([]);

    const [workspaceName, setWorkspaceName] = useState("");
    const [workspaceDescription, setWorkspaceDescription] = useState("");
    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");

    const [memberEmail, setMemberEmail] = useState("");
    const [memberRole, setMemberRole] = useState("Developer");

    const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
    const [loadingProjects, setLoadingProjects] = useState(false);
    const [creatingWorkspace, setCreatingWorkspace] = useState(false);
    const [creatingProject, setCreatingProject] = useState(false);
    const [addingMember, setAddingMember] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load all workspaces belonging to the logged-in user.
    const loadWorkspaces = async () => {
        try {
            setError("");
            const response = await api.get("/workspaces");

            const items = response.data.workspaces || [];
            setWorkspaces(items);

            if (items.length > 0) {
                setSelectedWorkspace((current) => {
                    if (!current) return items[0];

                    return items.find(
                        (workspace) => workspace._id === current._id
                    ) || items[0];
                });
            } else {
                setSelectedWorkspace(null);
                setProjects([]);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your workspaces."
            );
        } finally {
            setLoadingWorkspaces(false);
        }
    };

    useEffect(() => {
        loadWorkspaces();
    }, []);

    // Load projects whenever the selected workspace changes.
    useEffect(() => {
        if (!selectedWorkspace?._id) {
            setProjects([]);
            return;
        }

        const loadProjects = async () => {
            try {
                setLoadingProjects(true);
                setError("");

                const response = await api.get(
                    `/workspaces/${selectedWorkspace._id}/projects`
                );

                setProjects(response.data.projects || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load projects."
                );
                setProjects([]);
            } finally {
                setLoadingProjects(false);
            }
        };

        loadProjects();
    }, [selectedWorkspace?._id]);

    const handleCreateWorkspace = async (event) => {
        event.preventDefault();

        if (!workspaceName.trim()) return;

        try {
            setCreatingWorkspace(true);
            setError("");
            setSuccess("");

            const response = await api.post("/workspaces", {
                name: workspaceName.trim(),
                description: workspaceDescription.trim(),
            });

            const newWorkspace = response.data.workspace;

            setWorkspaces((previous) => [
                newWorkspace,
                ...previous,
            ]);

            setSelectedWorkspace(newWorkspace);
            setWorkspaceName("");
            setWorkspaceDescription("");
            setSuccess("Workspace created successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create workspace."
            );
        } finally {
            setCreatingWorkspace(false);
        }
    };

    const handleCreateProject = async (event) => {
        event.preventDefault();

        if (!projectName.trim() || !selectedWorkspace?._id) return;

        try {
            setCreatingProject(true);
            setError("");
            setSuccess("");

            const response = await api.post(
                `/workspaces/${selectedWorkspace._id}/projects`,
                {
                    name: projectName.trim(),
                    description: projectDescription.trim(),
                }
            );

            setProjects((previous) => [
                response.data.project,
                ...previous,
            ]);

            setProjectName("");
            setProjectDescription("");
            setSuccess("Project created successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create project."
            );
        } finally {
            setCreatingProject(false);
        }
    };

    const handleAddMember = async (event) => {
        event.preventDefault();

        if (!memberEmail.trim() || !selectedWorkspace?._id) return;

        try {
            setAddingMember(true);
            setError("");
            setSuccess("");

            const response = await api.post(
                `/workspaces/${selectedWorkspace._id}/members`,
                {
                    email: memberEmail.trim(),
                    role: memberRole,
                }
            );

            const addedMember = response.data.member;

            setSelectedWorkspace((previous) => ({
                ...previous,
                members: [...(previous.members || []), addedMember],
            }));

            setWorkspaces((previous) =>
                previous.map((workspace) =>
                    workspace._id === selectedWorkspace._id
                        ? {
                            ...workspace,
                            members: [
                                ...(workspace.members || []),
                                addedMember,
                            ],
                        }
                        : workspace
                )
            );

            setMemberEmail("");
            setMemberRole("Developer");
            setSuccess("Member added successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add workspace member."
            );
        } finally {
            setAddingMember(false);
        }
    };

    const currentMember = selectedWorkspace?.members?.find(
        (member) => {
            const memberId = member.user?._id || member.user;
            return String(memberId) === String(user?.id);
        }
    );

    const canCreateProject = ["Admin", "Manager"].includes(
        currentMember?.role
    );

    return (
        <main className="dashboard-page">
            <header className="dashboard-header">
                <div className="dashboard-brand-wrap">
                    <div className="brand-mark small">TF</div>
                    <span className="dashboard-brand">
                        Developer TaskFlow
                    </span>
                </div>

                <div className="dashboard-user-actions">
                    <span className="dashboard-user-name">
                        {user?.name}
                    </span>

                    <button
                        className="logout-button"
                        onClick={logout}
                        type="button"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </header>

            <section className="dashboard-content">
                <div className="dashboard-heading">
                    <div>
                        <p className="eyebrow">YOUR WORKSPACE</p>
                        <h1>Welcome, {user?.name}!</h1>
                        <p className="dashboard-subtitle">
                            Organize your team's work, manage projects
                            and track progress in one place.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadWorkspaces}
                        type="button"
                        title="Refresh workspaces"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="dashboard-alert error-alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="dashboard-alert success-alert">
                        {success}
                    </div>
                )}

                <div className="dashboard-grid">
                    <section className="dashboard-panel workspace-panel">
                        <div className="panel-heading">
                            <div>
                                <Layers size={20} />
                                <h2>Your workspaces</h2>
                            </div>
                            <span className="item-count">
                                {workspaces.length}
                            </span>
                        </div>

                        {loadingWorkspaces ? (
                            <p className="muted-text">
                                Loading workspaces...
                            </p>
                        ) : workspaces.length === 0 ? (
                            <p className="muted-text">
                                You haven't joined a workspace yet.
                                Create one to get started.
                            </p>
                        ) : (
                            <div className="workspace-list">
                                {workspaces.map((workspace) => (
                                    <button
                                        key={workspace._id}
                                        type="button"
                                        className={`workspace-item ${
                                            selectedWorkspace?._id === workspace._id
                                                ? "active"
                                                : ""
                                        }`}
                                        onClick={() => {
                                            setSelectedWorkspace(workspace);
                                            setSuccess("");
                                            setError("");
                                        }}
                                    >
                                        <span className="workspace-icon">
                                            <Layers size={18} />
                                        </span>

                                        <span className="workspace-item-info">
                                            <strong>{workspace.name}</strong>
                                            <small>
                                                {workspace.members?.length || 0} members
                                            </small>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="dashboard-panel create-panel">
                        <div className="panel-heading">
                            <div>
                                <Plus size={20} />
                                <h2>Create workspace</h2>
                            </div>
                        </div>

                        <form onSubmit={handleCreateWorkspace}>
                            <label htmlFor="workspaceName">
                                Workspace name
                            </label>
                            <input
                                id="workspaceName"
                                type="text"
                                placeholder="e.g. Development Team"
                                value={workspaceName}
                                onChange={(event) =>
                                    setWorkspaceName(event.target.value)
                                }
                                required
                                maxLength={100}
                            />

                            <label htmlFor="workspaceDescription">
                                Description
                            </label>
                            <textarea
                                id="workspaceDescription"
                                placeholder="What is this workspace for?"
                                value={workspaceDescription}
                                onChange={(event) =>
                                    setWorkspaceDescription(event.target.value)
                                }
                                rows={3}
                            />

                            <button
                                className="primary-button"
                                type="submit"
                                disabled={creatingWorkspace}
                            >
                                {creatingWorkspace
                                    ? "Creating..."
                                    : "Create workspace"}
                            </button>
                        </form>
                    </section>
                </div>

                {selectedWorkspace && (
                    <section className="dashboard-grid member-management">
                        <div className="dashboard-panel">
                            <div className="panel-heading">
                                <div>
                                    <Layers size={20} />
                                    <h2>Workspace members</h2>
                                </div>
                                <span className="item-count">
                                    {selectedWorkspace.members?.length || 0}
                                </span>
                            </div>

                            <div className="workspace-list">
                                {selectedWorkspace.members?.map((member, index) => (
                                    <div className="workspace-item" key={`${member.user?._id || index}`}>
                                        <span className="workspace-icon">
                                            <Layers size={18} />
                                        </span>

                                        <span className="workspace-item-info">
                                            <strong>
                                                {member.user?.name || "Workspace member"}
                                            </strong>
                                            <small>
                                                {member.user?.email || ""}
                                            </small>
                                        </span>

                                        <span className="project-status">
                                            {member.role}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {["Admin", "Manager"].includes(currentMember?.role) && (
                            <div className="dashboard-panel">
                                <div className="panel-heading">
                                    <div>
                                        <Plus size={20} />
                                        <h2>Add team member</h2>
                                    </div>
                                </div>

                                <form onSubmit={handleAddMember}>
                                    <label htmlFor="memberEmail">
                                        Registered user's email
                                    </label>

                                    <input
                                        id="memberEmail"
                                        type="email"
                                        placeholder="teammate@example.com"
                                        value={memberEmail}
                                        onChange={(event) =>
                                            setMemberEmail(event.target.value)
                                        }
                                        required
                                    />

                                    <label htmlFor="memberRole">
                                        Workspace role
                                    </label>

                                    <select
                                        id="memberRole"
                                        value={memberRole}
                                        onChange={(event) =>
                                            setMemberRole(event.target.value)
                                        }
                                    >
                                        <option value="Developer">
                                            Developer
                                        </option>

                                        {currentMember?.role === "Admin" && (
                                            <option value="Manager">
                                                Manager
                                            </option>
                                        )}
                                    </select>

                                    <button
                                        className="primary-button"
                                        type="submit"
                                        disabled={addingMember}
                                    >
                                        {addingMember
                                            ? "Adding member..."
                                            : "Add member"}
                                    </button>
                                </form>
                            </div>
                        )}
                    </section>
                )}

                <section className="projects-section">
                    <div className="projects-heading">
                        <div>
                            <p className="eyebrow">PROJECT MANAGEMENT</p>
                            <h2>
                                {selectedWorkspace
                                    ? `${selectedWorkspace.name} projects`
                                    : "Your projects"}
                            </h2>
                        </div>

                        {selectedWorkspace && (
                            <span className="item-count">
                                {projects.length} projects
                            </span>
                        )}
                    </div>

                    {!selectedWorkspace ? (
                        <div className="empty-projects">
                            <FolderKanban size={34} />
                            <h3>No workspace selected</h3>
                            <p>
                                Create a workspace or select an existing
                                one to manage projects.
                            </p>
                        </div>
                    ) : (
                        <>
                            {canCreateProject && (
                                <form
                                    className="project-create-form"
                                    onSubmit={handleCreateProject}
                                >
                                    <input
                                        type="text"
                                        placeholder="New project name"
                                        value={projectName}
                                        onChange={(event) =>
                                            setProjectName(event.target.value)
                                        }
                                        required
                                        maxLength={100}
                                    />

                                    <input
                                        type="text"
                                        placeholder="Short project description"
                                        value={projectDescription}
                                        onChange={(event) =>
                                            setProjectDescription(event.target.value)
                                        }
                                    />

                                    <button
                                        className="primary-button"
                                        type="submit"
                                        disabled={creatingProject}
                                    >
                                        <Plus size={17} />
                                        {creatingProject
                                            ? "Creating..."
                                            : "Add project"}
                                    </button>
                                </form>
                            )}

                            {loadingProjects ? (
                                <p className="muted-text">
                                    Loading projects...
                                </p>
                            ) : projects.length === 0 ? (
                                <div className="empty-projects">
                                    <FolderKanban size={34} />
                                    <h3>No projects yet</h3>
                                    <p>
                                        {canCreateProject
                                            ? "Create your first project using the form above."
                                            : "No projects have been created in this workspace yet."}
                                    </p>
                                </div>
                            ) : (
                                <div className="project-grid">
                                    {projects.map((project) => (
                                        <article
                                            className="project-card"
                                            key={project._id}
                                            onClick={() => navigate(`/workspaces/${selectedWorkspace._id}/projects/${project._id}`)}
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter" || event.key === " ") {
                                                    event.preventDefault();
                                                    navigate(`/workspaces/${selectedWorkspace._id}/projects/${project._id}`);
                                                }
                                            }}
                                        >
                                            <div className="project-card-icon">
                                                <FolderKanban size={22} />
                                            </div>

                                            <h3>{project.name}</h3>

                                            <p>
                                                {project.description ||
                                                    "No description provided."}
                                            </p>

                                            <div className="project-card-footer">
                                                <span>
                                                    {project.createdBy?.name
                                                        ? `Created by ${project.createdBy.name}`
                                                        : "Project"}
                                                </span>
                                                <span className="project-status">
                                                    Active
                                                </span>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </section>
            </section>
        </main>
    );
};

export default Dashboard;




