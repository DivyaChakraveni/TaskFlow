# Developer TaskFlow

A full-stack developer collaboration and project management platform built using the MERN stack. Developer TaskFlow helps teams organize workspaces, manage projects, assign tasks, and track progress through a Kanban-style board.

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected frontend routes.
- Session restoration when the application is reloaded.
- Role-based workspace permissions.

### Workspace Management
- Create workspaces with names and descriptions.
- View and switch between workspaces.
- Add registered users to workspaces.
- Assign workspace roles: Admin, Manager, and Developer.
- View workspace members and their roles.

### Project Management
- Create projects within workspaces.
- View projects belonging to the selected workspace.
- Open individual project boards.
- Restrict project creation and member management based on workspace roles.

### Task Management
- Create and edit tasks.
- Add task descriptions.
- Assign tasks to workspace members.
- Set task priorities: Low, Medium, High, and Critical.
- Set task due dates.
- Update task status.
- Drag and drop tasks between Kanban columns.

### Kanban Board
Tasks are organized into four workflow stages:

- To Do
- In Progress
- In Review
- Completed

### Search and Filtering
- Search tasks by title and description.
- Filter tasks by priority.
- Filter tasks by assignee.
- Refresh workspace, project, and task information.

### Real-Time Integration
- Socket.IO integration.
- Authenticated socket connections using JWT.
- Workspace room membership validation.
- Client-side task event listeners for task creation and updates.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- React Router
- Axios
- Socket.IO Client
- Lucide React
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Socket.IO
- Helmet
- CORS
- Zod
- express-rate-limit

## Project Structure

```text
developer_taskflow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── ProjectBoard.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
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
└── README.md
```

## Getting Started

Follow these steps to run Developer TaskFlow locally.

### Prerequisites

Make sure you have installed:

- Node.js (20.19+ or 22.12+)
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/DivyaChakraveni/TaskFlow.git
cd TaskFlow
```

### 2. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Add the following configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string with your own MongoDB connection URI. Use a secure, randomly generated JWT secret.

### 3. Start the Backend

From the `server` directory, run:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 4. Configure the Frontend

Open a second terminal and navigate to the client directory:

```bash
cd TaskFlow/client
npm install
```

### 5. Start the Frontend

Run:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Open the application in your browser and register a new account to get started.

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Starts the backend using Nodemon |
| `npm start` | Starts the backend using Node.js |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Builds the frontend for production |
| `npm run lint` | Runs ESLint |
| `npm run preview` | Previews the production build |

## API Overview

The backend exposes REST API routes under `/api`.

| Route | Purpose |
|---|---|
| `/api/auth` | Authentication and user-related operations |
| `/api/workspaces` | Workspace management |
| `/api/workspaces/:workspaceId/projects` | Project management |
| `/api/workspaces/:workspaceId/projects/:projectId/tasks` | Task management |
| `/api/health` | Backend and database health status |

Protected API requests use JWT authentication through the Authorization header.

## Development Approach

Developer TaskFlow was developed using Windows PowerShell as the primary development environment rather than relying on an IDE such as Visual Studio Code.

The development workflow involved:

- Creating project files and folders through PowerShell.
- Installing and managing dependencies using npm.
- Implementing frontend and backend functionality.
- Configuring MongoDB Atlas connectivity.
- Running and testing the application through terminal commands.
- Debugging and resolving development issues directly through PowerShell.

This approach provided practical experience with terminal-based development, project structure management, debugging, and application configuration.

## Future Improvements

Potential areas for further development include:

- Enhanced real-time collaboration and notifications.
- Task deletion and additional task management controls.
- File attachments and activity history.
- Deployment and production configuration.
- Automated testing.

## Author

**Divya Chakraveni**

GitHub: [DivyaChakraveni](https://github.com/DivyaChakraveni)

Project Repository: [Developer TaskFlow](https://github.com/DivyaChakraveni/TaskFlow)

---

If you find this project useful or have suggestions for improvement, feel free to share your feedback.
