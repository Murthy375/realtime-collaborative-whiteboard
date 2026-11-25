// konva
import { Rect } from "react-konva";

// types
import type { RectData } from "../../../types.ts";

interface RectElementProps {
  element: RectData;
  draggable: boolean;
  onSelect?: (id: string) => void;
}

const RectElement = ({ element, draggable, onSelect }: RectElementProps) => {
  return (
    <Rect
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable={draggable}
      fill={element.fill}
      stroke={element.stroke}
      strokeWidth={element.strokeWidth}
      rotation={element.rotation}
      onClick={(evt) => {
        if (!onSelect) return;
        evt.cancelBubble = true;
        onSelect(element.id);
      }}
    />
  );
};

export default RectElement;
