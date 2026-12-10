import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const createSocket = () =>
  io(SOCKET_URL, {
    autoConnect: false,
    auth: {
      token: localStorage.getItem("authToken"),
    },
  });

export default createSocket;