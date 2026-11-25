// konva
import { Layer } from "react-konva";

// types
import type { ElementsData } from "../../types.ts";

// zustand
import { useAppStore } from "../../store/index.ts";

// elements
import RectElement from "./elements/RectElement.tsx";

interface DrawingLayerProps {
  elements: ElementsData[];
  selectedElementId?: string | null;
  onSelectElement?: (id: string) => void;
}

const DrawingLayer = ({ elements, onSelectElement }: DrawingLayerProps) => {
  const selectedTool = useAppStore((store) => store.selectedTool);

  function isToolSelect(selectedTool: string): boolean {
    if (selectedTool === "select") {
      return true;
    }
    return false;
  }

  return (
    <Layer>
      {elements.map((element) => {
        switch (element.type) {
          case "rect":
            return (
              <RectElement
                key={element.id}
                element={element}
                draggable={isToolSelect(selectedTool)}
                onSelect={onSelectElement}
              />
            );
          default:
            return null;
        }
      })}
    </Layer>
  );
};

export default DrawingLayer;
