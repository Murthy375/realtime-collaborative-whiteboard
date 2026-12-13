// konva
import { Group, Layer, Path, Rect, Text } from "react-konva";

// zustand
import { useAppStore } from "../../store/index.ts";

const CURSOR_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // amber
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
];

function getColorForUser(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length];
}

const CursorLayer = () => {
  const remoteCursors = useAppStore((store) => store.remoteCursors);
  const cursors = Object.values(remoteCursors);

  return (
    <Layer listening={false}>
      {cursors.map((cursor) => {
        const color = getColorForUser(cursor.userId);
        const label = cursor.userId.slice(0, 6);
        const badgeWidth = label.length * 7 + 12;

        return (
          <Group
            key={cursor.userId}
            x={cursor.x}
            y={cursor.y}
            listening={false}
          >
            {/* Pointer arrow */}
            <Path
              data="M 0 0 L 0 16 L 4.5 12.5 L 8 19 L 10.5 17.8 L 7 11.2 L 12 11.2 Z"
              fill={color}
              stroke="#ffffff"
              strokeWidth={1.2}
              listening={false}
            />

            {/* User ID badge */}
            <Group x={10} y={14} listening={false}>
              <Rect
                width={badgeWidth}
                height={18}
                fill={color}
                cornerRadius={4}
                listening={false}
              />
              <Text
                text={label}
                x={6}
                y={3}
                fontSize={11}
                fontFamily="sans-serif"
                fill="#ffffff"
                listening={false}
              />
            </Group>
          </Group>
        );
      })}
    </Layer>
  );
};

export default CursorLayer;
