# Developer TaskFlow

A real-time, full-stack developer collaboration platform built using the **MERN stack**. Developer TaskFlow helps development teams organize projects, manage tasks, assign responsibilities, and track progress through a centralized collaborative workspace.

## Overview

Developer TaskFlow is designed to simplify collaboration between developers and teams. It provides a structured environment where users can create workspaces, manage projects, assign tasks, and monitor project progress with role-based permissions.

The application follows a client-server architecture with a React frontend and a Node.js/Express backend, connected to MongoDB Atlas.

## Key Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Workspace Management:** Create and manage collaborative workspaces.
- **Role-Based Access Control:** Admin, Manager, and Developer roles with different permissions.
- **Project Management:** Organize development work into projects.
- **Task Management:** Create, update, assign, and manage tasks.
- **Task Prioritization:** Categorize tasks as Low, Medium, High, or Critical.
- **Task Status Tracking:** Track tasks through Todo, In Progress, In Review, and Done.
- **Due Date Management:** Set deadlines and track task schedules.
- **Real-Time Communication:** Socket.IO integration for real-time task-related events.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Real-Time Communication | Socket.IO |
| API Communication | REST APIs, Axios |
| Development Environment | Windows PowerShell |
| Version Control | Git and GitHub |

## Project Structure

```text
Developer-TaskFlow/
│
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── sockets/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```powershell
git clone https://github.com/DivyaChakraveni/TaskFlow.git

cd TaskFlow
```

### 2. Install Backend Dependencies

```powershell
cd server

npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory and configure the required MongoDB connection string, JWT secret, and server port.

Never upload your actual `.env` file or credentials to GitHub.

### 4. Start the Backend

```powershell
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 5. Install Frontend Dependencies

Open another PowerShell terminal:

```powershell
cd C:\Users\pc\Documents\developer_taskflow\client

npm install
```

### 6. Start the Frontend

```powershell
npm run dev
```

The frontend runs on:

`http://localhost:5173`

## API Overview

| Module | Endpoint |
|---|---|
| Authentication | `/api/auth/register` |
| Authentication | `/api/auth/login` |
| User Profile | `/api/auth/me` |
| Workspaces | `/api/workspaces` |
| Workspace Details | `/api/workspaces/:workspaceId` |
| Workspace Members | `/api/workspaces/:workspaceId/members` |
| Projects | `/api/workspaces/:workspaceId/projects` |
| Tasks | `/api/workspaces/:workspaceId/projects/:projectId/tasks` |
| Health Check | `/api/health` |

## Development Approach

This project is being developed primarily through **Windows PowerShell**, without relying on an IDE such as Visual Studio Code.

The development workflow involves:

- Creating and managing project files through PowerShell.
- Installing and managing dependencies using npm.
- Configuring the frontend and backend environments.
- Running and testing backend APIs.
- Managing the MongoDB Atlas connection.
- Debugging application issues through terminal commands.
- Managing source code and version control using Git.

This approach provides practical experience with command-line development, application configuration, debugging, and software development workflows.

## Future Improvements

- Enhance real-time collaboration and notifications.
- Improve dashboard analytics and project insights.
- Strengthen task assignment and team collaboration workflows.
- Add further testing and application security improvements.
- Deploy the application to a cloud environment.

## Author

**Divya Chakraveni**

GitHub: [DivyaChakraveni](https://github.com/DivyaChakraveni)

---

*Developer TaskFlow — Building better collaboration for development teams.*
