// konva
import { Layer, Rect } from "react-konva";

// types
import type { ElementsData } from "../../types.ts";

interface HighlightLayerProps {
  elements: ElementsData[];
  selectedElementId: string | null;
}

const HighlightLayer = ({
  elements,
  selectedElementId,
}: HighlightLayerProps) => {
  if (!selectedElementId) return null;

  const target = elements.find((el) => el.id === selectedElementId);
  if (!target || target.type !== "rect") return null;

  const padding = 4;

  return (
    <Layer listening={false}>
      <Rect
        x={target.x - padding}
        y={target.y - padding}
        width={target.width + padding * 2}
        height={target.height + padding * 2}
        rotation={target.rotation}
        stroke="#2563eb"
        strokeWidth={2}
        dash={[6, 4]}
        listening={false}
      />
    </Layer>
  );
};

export default HighlightLayer;