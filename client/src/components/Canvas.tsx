// react
import { useEffect, useState } from "react";

// konva
import { Stage } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { Vector2d } from "konva/lib/types";

// types
import type { ElementsData } from "../types.ts";

// constants
import { DEFAULT_ELEMENTS } from "../constants/defaultElements.ts";

// zustand
import { useAppStore } from "../store/index.ts";

// socket.io
import { socket } from "../socket.ts";

// layers
import BackgroundLayer from "./canvas/BackgroundLayer.tsx";
import DrawingLayer from "./canvas/DrawingLayer.tsx";
// import HighlightLayer from "./canvas/HighlightLayer.tsx"; // still needs fixing

const Canvas = () => {
  const elements = useAppStore((store) => store.elements);
  const selectedTool = useAppStore((store) => store.selectedTool);
  const addLocalElement = useAppStore((store) => store.addLocalElement); // for storing elems locally

  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );

  // loads existing elements when joining the whiteboard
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

    // listen for elements and update the store
    const onRecieveElements = (newElement: ElementsData) => {
      useAppStore.getState().addRemoteElement(newElement);
    };

    socket.on("whiteboard-elements", onInitialElements);
    socket.on("drawing-data", onRecieveElements);

    return () => {
      socket.off("whiteboard-elements", onInitialElements);
      socket.off("drawing-data", onRecieveElements);
    };
  }, []);

  function toolClickedHandler(evt: KonvaEventObject<MouseEvent>): void {
    // give me x and y co-ordonates,
    // so that later I can place my shape(s) at that right exact poition(x, y) on the canvas(Stage)
    const stage = evt.target.getStage();
    if (!stage) return;

    const point: Vector2d | null = stage.getPointerPosition();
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
      {/* HTML UI Layer goes here (main toolbar / element toolbar) */}

      <Stage
        width={window.innerWidth}
        height={window.innerHeight}
        onClick={toolClickedHandler}
      >
        <BackgroundLayer
          width={window.innerWidth}
          height={window.innerHeight}
        />
        <DrawingLayer
          elements={elements}
          selectedElementId={selectedElementId}
          onSelectElement={(id) => setSelectedElementId(id)}
        />
        {/* highlight layer not working as intended */}
        {/* <HighlightLayer
          elements={elements}
          selectedElementId={selectedElementId}
        /> */}
      </Stage>
    </div>
  );
};

export default Canvas;
