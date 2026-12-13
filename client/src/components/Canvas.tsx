// react
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// konva
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { Vector2d } from "konva/lib/types";
import { Stage } from "react-konva";

// types
import type { ElementsData } from "../types.ts";
import type { CursorData } from "../store/types.ts";

// constants
import { DEFAULT_ELEMENTS } from "../constants/defaultElements.ts";

// zustand
import { useAppStore } from "../store/index.ts";

// socket.io
import { socket } from "../socket.ts";

// layers
import BackgroundLayer from "./canvas/BackgroundLayer.tsx";
import CursorLayer from "./canvas/CursorLayer.tsx";
import DrawingLayer from "./canvas/DrawingLayer.tsx";
import HighlightLayer, { type SelectionBox } from "./canvas/HighlightLayer.tsx";

const CURSOR_EMIT_INTERVAL_MS = 40;

const Canvas = () => {
  const elements = useAppStore((store) => store.elements);
  const selectedTool = useAppStore((store) => store.selectedTool);
  const addLocalElement = useAppStore((store) => store.addLocalElement);
  const updateLocalElement = useAppStore((store) => store.updateLocalElement);

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);

  const nodeMapRef = useRef(new Map<string, Konva.Node>());
  const selectionStartRef = useRef<Vector2d | null>(null);
  const didDragSelectRef = useRef(false);
  const lastCursorEmitRef = useRef<number>(0);

  // Clear selection whenever user switches away from the "select" tool
  useEffect(() => {
    if (selectedTool !== "select") {
      setSelectedElementIds([]);
      setSelectionBox(null);
    }
  }, [selectedTool]);

  // Listen for initial elements, remote elements, and remote cursor movement
  useEffect(() => {
    const onInitialElements = (data: string) => {
      let parsedData: unknown;
      try {
        parsedData = JSON.parse(data);
      } catch (error) {
        console.error("Invalid whiteboard-elements payload", error);
        return;
      }

      if (!Array.isArray(parsedData)) {
        console.error("Expected whiteboard-elements payload to be an array");
        return;
      }

      useAppStore.getState().updateElements(parsedData);
    };

    const onRecieveElements = (newElement: ElementsData) => {
      useAppStore.getState().addRemoteElement(newElement);
    };

    const onCursorMoved = (data: CursorData) => {
      useAppStore.getState().updateRemoteCursor(data);
    };

    socket.on("whiteboard-elements", onInitialElements);
    socket.on("drawing-data", onRecieveElements);
    socket.on("move-cursor", onCursorMoved);

    return () => {
      socket.off("whiteboard-elements", onInitialElements);
      socket.off("drawing-data", onRecieveElements);
      socket.off("move-cursor", onCursorMoved);
    };
  }, []);

  const registerNode = useCallback((id: string, node: Konva.Node | null) => {
    if (node) {
      nodeMapRef.current.set(id, node);
    } else {
      nodeMapRef.current.delete(id);
    }
  }, []);

  const handleSelectElement = useCallback((id: string, isShiftKey: boolean) => {
    setSelectedElementIds((prev) => {
      if (isShiftKey) {
        return prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];
      }
      if (prev.includes(id)) return prev;
      return [id];
    });
  }, []);

  // Resolve live Konva nodes for the Transformer
  const selectedNodes = useMemo(() => {
    if (selectedTool !== "select") return [];
    return selectedElementIds
      .map((id) => nodeMapRef.current.get(id))
      .filter((node): node is Konva.Node => Boolean(node));
  }, [selectedElementIds, selectedTool, elements]);

  // Start marquee drag-select on empty canvas
  const handleStageMouseDown = (evt: KonvaEventObject<MouseEvent>) => {
    const stage = evt.target.getStage();
    if (!stage || evt.target !== stage) return;

    if (selectedTool === "select") {
      const pos = stage.getRelativePointerPosition();
      if (!pos) return;
      selectionStartRef.current = pos;
      didDragSelectRef.current = false;
      setSelectionBox({ x: pos.x, y: pos.y, width: 0, height: 0 });
    }
  };

  // Broadcast throttled cursor position & update marquee selection box
  const handleStageMouseMove = (evt: KonvaEventObject<MouseEvent>) => {
    const stage = evt.target.getStage();
    if (!stage) return;

    const pos = stage.getRelativePointerPosition();
    if (!pos) return;

    // 1. Throttled cursor broadcast (runs regardless of active tool or drag state)
    const now = Date.now();
    if (now - lastCursorEmitRef.current >= CURSOR_EMIT_INTERVAL_MS) {
      lastCursorEmitRef.current = now;
      socket.emit("move-cursor", { x: pos.x, y: pos.y });
    }

    // 2. Resize marquee selection box if actively drag-selecting
    if (!selectionStartRef.current || selectedTool !== "select") return;

    const start = selectionStartRef.current;
    const width = Math.abs(pos.x - start.x);
    const height = Math.abs(pos.y - start.y);

    if (width > 3 || height > 3) {
      didDragSelectRef.current = true;
    }

    setSelectionBox({
      x: Math.min(start.x, pos.x),
      y: Math.min(start.y, pos.y),
      width,
      height,
    });
  };

  // Finish marquee drag-select and find intersecting shapes
  const handleStageMouseUp = () => {
    if (!selectionStartRef.current) return;

    if (didDragSelectRef.current && selectionBox) {
      const matchedIds: string[] = [];
      nodeMapRef.current.forEach((node, id) => {
        const nodeBox = node.getClientRect();
        if (Konva.Util.haveIntersection(selectionBox, nodeBox)) {
          matchedIds.push(id);
        }
      });
      setSelectedElementIds(matchedIds);
    }

    selectionStartRef.current = null;
    setSelectionBox(null);
  };

  // Handle single click on empty canvas (deselect or place new shape)
  function toolClickedHandler(evt: KonvaEventObject<MouseEvent>): void {
    const stage = evt.target.getStage();
    if (!stage || evt.target !== stage) return;

    if (selectedTool === "select") {
      if (!didDragSelectRef.current) {
        setSelectedElementIds([]);
      }
      didDragSelectRef.current = false;
      return;
    }

    const point: Vector2d | null = stage.getRelativePointerPosition();
    if (!point) return;

    switch (selectedTool) {
      case "rect": {
        const newShape: ElementsData = {
          type: selectedTool,
          id: crypto.randomUUID(),
          x: point.x,
          y: point.y,
          width: DEFAULT_ELEMENTS.rect.width,
          height: DEFAULT_ELEMENTS.rect.height,
          draggable: DEFAULT_ELEMENTS.rect.draggable,
          fill: DEFAULT_ELEMENTS.rect.fill,
          stroke: DEFAULT_ELEMENTS.rect.stroke,
          strokeWidth: DEFAULT_ELEMENTS.rect.strokeWidth,
          rotation: DEFAULT_ELEMENTS.rect.rotation,
        };

        addLocalElement(newShape);
        break;
      }

      default:
        break;
    }
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <Stage
        width={window.innerWidth}
        height={window.innerHeight}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onClick={toolClickedHandler}
      >
        <BackgroundLayer
          width={window.innerWidth}
          height={window.innerHeight}
        />
        <DrawingLayer
          elements={elements}
          onSelectElement={handleSelectElement}
          onChangeElement={updateLocalElement}
          registerNode={registerNode}
        />
        <HighlightLayer
          selectedNodes={selectedNodes}
          selectionBox={selectionBox}
        />
        <CursorLayer />
      </Stage>
    </div>
  );
};

export default Canvas;
