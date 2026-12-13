// konva
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { Rect } from "react-konva";

// types
import type { RectData } from "../../../types.ts";

interface RectElementProps {
  element: RectData;
  draggable: boolean;
  onSelect?: (id: string, isShiftKey: boolean) => void;
  onChange?: (id: string, attrs: Partial<RectData>) => void;
  registerNode?: (id: string, node: Konva.Node | null) => void;
}

const RectElement = ({
  element,
  draggable,
  onSelect,
  onChange,
  registerNode,
}: RectElementProps) => {
  const handleSelect = (evt: KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!onSelect) return;
    evt.cancelBubble = true;
    const isShiftKey = "shiftKey" in evt.evt ? evt.evt.shiftKey : false;
    onSelect(element.id, isShiftKey);
  };

  return (
    <Rect
      ref={(node) => registerNode?.(element.id, node)}
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable={draggable}
      fill={element.fill}
      stroke={element.stroke}
      strokeWidth={element.strokeWidth}
      rotation={element.rotation}
      onClick={handleSelect}
      onTap={handleSelect}
      onDragStart={(evt) => {
        // Auto-select if user starts dragging an unselected shape in select mode
        if (!onSelect) return;
        evt.cancelBubble = true;
        const isShiftKey = "shiftKey" in evt.evt ? evt.evt.shiftKey : false;
        onSelect(element.id, isShiftKey);
      }}
      onDragEnd={(evt) => {
        onChange?.(element.id, {
          x: evt.target.x(),
          y: evt.target.y(),
        });
      }}
      onTransformEnd={(evt) => {
        const node = evt.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        // Reset scale to 1 and bake it into width & height
        node.scaleX(1);
        node.scaleY(1);

        onChange?.(element.id, {
          x: node.x(),
          y: node.y(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
          rotation: node.rotation(),
        });
      }}
    />
  );
};

export default RectElement;
