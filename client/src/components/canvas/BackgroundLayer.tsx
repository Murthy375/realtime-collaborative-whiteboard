// konva
import { Layer, Rect, Line } from "react-konva";

interface BackgroundLayerProps {
  width: number;
  height: number;
  gridSize?: number;
}

const BackgroundLayer = ({
  width,
  height,
  gridSize = 24,
}: BackgroundLayerProps) => {
  const verticalLines: number[] = [];
  const horizontalLines: number[] = [];

  for (let x = gridSize; x < width; x += gridSize) {
    verticalLines.push(x);
  }

  for (let y = gridSize; y < height; y += gridSize) {
    horizontalLines.push(y);
  }

  return (
    <Layer listening={false} perfectDrawEnabled={false}>
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="#000"
        listening={false}
      />

      {verticalLines.map((x) => (
        <Line
          key={`v-${x}`}
          points={[x, 0, x, height]}
          stroke="#111"
          strokeWidth={1}
          listening={false}
        />
      ))}

      {horizontalLines.map((y) => (
        <Line
          key={`h-${y}`}
          points={[0, y, width, y]}
          stroke="#111"
          strokeWidth={1}
          listening={false}
        />
      ))}
    </Layer>
  );
};

export default BackgroundLayer;
