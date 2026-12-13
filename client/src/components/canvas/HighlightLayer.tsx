// react
import { useEffect, useRef } from "react";

// konva
import type Konva from "konva";
import { Layer, Rect, Transformer } from "react-konva";

export interface SelectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface HighlightLayerProps {
  selectedNodes: Konva.Node[];
  selectionBox: SelectionBox | null;
}

const HighlightLayer = ({
  selectedNodes,
  selectionBox,
}: HighlightLayerProps) => {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    transformer.nodes(selectedNodes);
    transformer.getLayer()?.batchDraw();
  }, [selectedNodes]);

  return (
    <Layer>
      <Transformer
        ref={transformerRef}
        rotateEnabled={true}
        rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
        borderStroke="#2563eb"
        borderStrokeWidth={1.5}
        anchorFill="#ffffff"
        anchorStroke="#2563eb"
        anchorSize={8}
        anchorCornerRadius={2}
        boundBoxFunc={(oldBox, newBox) => {
          if (Math.abs(newBox.width) < 5 || Math.abs(newBox.height) < 5) {
            return oldBox;
          }
          return newBox;
        }}
      />

      {selectionBox && (
        <Rect
          x={selectionBox.x}
          y={selectionBox.y}
          width={selectionBox.width}
          height={selectionBox.height}
          fill="rgba(37, 99, 235, 0.12)"
          stroke="#2563eb"
          strokeWidth={1}
          dash={[4, 4]}
          listening={false}
        />
      )}
    </Layer>
  );
};

export default HighlightLayer;
