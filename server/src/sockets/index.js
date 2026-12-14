import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";

const initializeSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true,
        },
    });

    // Authenticate every socket connection using the existing JWT.
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if (!user || !user.isActive) {
                return next(new Error("Invalid user"));
            }

            socket.user = user;
            next();
        } catch (error) {
            next(new Error("Socket authentication failed"));
        }
    });

    io.on("connection", (socket) => {
        console.log(`Authenticated socket connected: ${socket.user._id}`);

        socket.on("workspace:join", async (workspaceId) => {
            try {
                if (
                    typeof workspaceId !== "string" ||
                    !/^[0-9a-fA-F]{24}$/.test(workspaceId)
                ) {
                    return;
                }

                const workspace = await Workspace.findOne({
                    _id: workspaceId,
                    "members.user": socket.user._id,
                }).select("_id");

                if (!workspace) {
                    socket.emit("workspace:error", {
                        message: "You are not a member of this workspace.",
                    });
                    return;
                }

                // Leave previous workspace rooms before joining a new one.
                for (const room of socket.rooms) {
                    if (room.startsWith("workspace:")) {
                        socket.leave(room);
                    }
                }

                socket.join(`workspace:${workspaceId}`);

                socket.emit("workspace:joined", {
                    workspaceId,
                });
            } catch (error) {
                console.error("Socket workspace join error:", error.message);
            }
        });

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.user._id}`);
        });
    });

    return io;
};

export default initializeSocket;
