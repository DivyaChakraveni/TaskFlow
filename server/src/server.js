import "dotenv/config";
import http from "http";
import app from "./app.js";
import connectDB from "./config/db.js";
import initializeSocket from "./sockets/index.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        const httpServer = http.createServer(app);

        const io = initializeSocket(httpServer);

        app.set("io", io);

        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`API: http://localhost:${PORT}`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
