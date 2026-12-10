import { Server } from "socket.io";
import workspaceHandler from "./workspaceHandler.js";

let io;

export const initializeSockets = (server, socketAuth) => {
  const allowedOrigins = (
    process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:8080"
  )
    .split(",")
    .map((origin) => origin.trim());

  io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });
  
  io.use(socketAuth);
  const workspaceSockets = workspaceHandler(io);

  io.on("connection", (socket) => {
    const userRoom = `user:${socket.user.userId}`;
    socket.join(userRoom);

    socket.on("join-workspace", async (workspaceId, acknowledge) => {
      const respond = typeof acknowledge === "function" ? acknowledge : () => {};
      try {
        respond(
          await workspaceSockets.joinRoom(socket.user.userId, workspaceId)
        );
      } catch (error) {
        console.error("Unable to join workspace socket room:", error);
        respond({ error: "Unable to join workspace updates." });
      }
    });

    socket.on("leave-workspace", (workspaceId, acknowledge) => {
      const respond = typeof acknowledge === "function" ? acknowledge : () => {};
      respond(workspaceSockets.leaveRoom(socket.user.userId, workspaceId));
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized.");
  }
  return io;
};
