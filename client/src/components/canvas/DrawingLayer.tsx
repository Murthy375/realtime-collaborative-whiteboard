// konva
import type Konva from "konva";
import { Layer } from "react-konva";

// types
import type { ElementsData } from "../../types.ts";

// zustand
import { useAppStore } from "../../store/index.ts";

// elements
import RectElement from "./elements/RectElement.tsx";

interface DrawingLayerProps {
  elements: ElementsData[];
  onSelectElement?: (id: string, isShiftKey: boolean) => void;
  onChangeElement?: (id: string, attrs: Partial<ElementsData>) => void;
  registerNode?: (id: string, node: Konva.Node | null) => void;
}

const DrawingLayer = ({
  elements,
  onSelectElement,
  onChangeElement,
  registerNode,
}: DrawingLayerProps) => {
  const selectedTool = useAppStore((store) => store.selectedTool);

  function isToolSelect(tool: string): boolean {
    return tool === "select";
  }

  const selectActive = isToolSelect(selectedTool);

  return (
    <Layer>
      {elements.map((element) => {
        switch (element.type) {
          case "rect":
            return (
              <RectElement
                key={element.id}
                element={element}
                draggable={selectActive}
                onSelect={selectActive ? onSelectElement : undefined}
                onChange={onChangeElement}
                registerNode={registerNode}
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
