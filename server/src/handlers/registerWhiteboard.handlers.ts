// socket.io
import type { Server, Socket } from "socket.io";

// redis
import { redis } from "../db/redis-connection.js";

// utils
import {
  getBannerKeyForWhiteboardForElements,
  getBannerKeyForWhiteboardForUsers,
} from "../utils/banners.redis.js";

export const registerWhiteboardHandlers = (io: Server, socket: Socket) => {
  socket.on("join-whiteboard", async (whiteboardId: string) => {
    try {
      socket.join(whiteboardId);

      // track the active whiteboard on the socket instance
      socket.data.whiteboardId = whiteboardId;
      await redis.sadd(
        getBannerKeyForWhiteboardForUsers(whiteboardId),
        socket.id,
      );
      socket.to(whiteboardId).emit("user-joined", socket.id);

      // broadcast updated member list only to clients in this whiteboard room
      const members = await redis.smembers(
        getBannerKeyForWhiteboardForUsers(whiteboardId),
      );
      io.to(whiteboardId).emit("whiteboard-members", members);

      // redis stores each element as a JSON value in a hash field
      const storedElements = await redis.hgetall(
        getBannerKeyForWhiteboardForElements(whiteboardId),
      );
      const whiteboardElementsData = Object.values(storedElements).flatMap(
        (value) => {
          const element: unknown = JSON.parse(value);
          return Array.isArray(element) ? element : [element];
        },
      );

      // send initial elements only to the client that just joined
      socket.emit(
        "whiteboard-elements",
        JSON.stringify(whiteboardElementsData),
      );
    } catch (error) {
      console.error("join-whiteboard failed", error);
    }
  });

  // lop-level listener, relay cursor coordinates to everyone else in the user's active room
  socket.on("move-cursor", ({ x, y }: { x: number; y: number }) => {
    const whiteboardId = socket.data.whiteboardId as string | undefined;
    if (!whiteboardId) return;

    socket.to(whiteboardId).emit("move-cursor", {
      userId: socket.id,
      x,
      y,
    });
  });

  // top-level listener: clean up Redis membership and notify peers to remove cursor
  socket.on("disconnecting", async () => {
    const whiteboardId = socket.data.whiteboardId as string | undefined;
    if (!whiteboardId) return;

    try {
      await redis.srem(
        getBannerKeyForWhiteboardForUsers(whiteboardId),
        socket.id,
      );
      socket.to(whiteboardId).emit("user-left", socket.id);

      const members = await redis.smembers(
        getBannerKeyForWhiteboardForUsers(whiteboardId),
      );
      io.to(whiteboardId).emit("whiteboard-members", members);
    } catch (error) {
      console.error("disconnecting cleanup failed", error);
    }
  });
};
