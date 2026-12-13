// react
import { useEffect } from "react";

// components
import Canvas from "../components/Canvas";
import Toolbar from "../components/Toolbar";

// react-router
import { useParams } from "react-router";

// socket
import { socket } from "../socket";

// zustand
import { useAppStore } from "../store";

const Whiteboard = () => {
  const { whiteboardId } = useParams();

  useEffect(() => {
    if (!whiteboardId) return;

    const handleConnect = () => {
      socket.emit("join-whiteboard", whiteboardId);
    };

    const onUserJoined = (id: string) => {
      console.log("user joined : ", id);
    };

    const onUserLeft = (id: string) => {
      console.log("user left : ", id);
      useAppStore.getState().removeRemoteCursor(id);
    };

    const onWhiteboardMembers = (members: string[]) => {
      console.log("whiteboard members : ", members);
    };

    socket.on("connect", handleConnect);
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
    socket.on("whiteboard-members", onWhiteboardMembers);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
      socket.off("whiteboard-members", onWhiteboardMembers);
      useAppStore.getState().clearRemoteCursors();
      socket.disconnect();
    };
  }, [whiteboardId]);

  return (
    <div>
      <Canvas />
      <Toolbar />
    </div>
  );
};

export default Whiteboard;
