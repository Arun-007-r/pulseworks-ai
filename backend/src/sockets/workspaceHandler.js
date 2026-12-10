import { isObjectIdOrHexString } from "mongoose";
import Map from "../models/wsUserMap.js";

const workspaceHandler = (io) => {
  const joinRoom = async (userId, workspaceId) => {
    if (!isObjectIdOrHexString(workspaceId)) {
      return { error: "A valid workspace ID is required." };
    }

    const membership = await Map.exists({ workspaceId, userId });
    if (!membership) {
      return { error: "You are not a member of this workspace." };
    }
    io.in(`user:${userId}`).socketsJoin(`workspace:${workspaceId}`);
    return { ok: true };
  };

  const leaveRoom = (userId, workspaceId) => {
    if (!isObjectIdOrHexString(workspaceId)) {
      return { error: "A valid workspace ID is required." };
    }

    io.in(`user:${userId}`).socketsLeave(`workspace:${workspaceId}`);
    return { ok: true };
  };

  const broadCastEvent = (workspaceId, event, data) => {
    if (
      !isObjectIdOrHexString(workspaceId) ||
      typeof event !== "string" ||
      !event
    ) {
      throw new Error("A valid workspace ID and event are required.");
    }

    io.to(`workspace:${workspaceId}`).emit(event, data);
  };

  return { joinRoom, leaveRoom, broadCastEvent };
};

export default workspaceHandler;
