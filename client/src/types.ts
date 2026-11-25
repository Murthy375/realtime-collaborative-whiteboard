export type Tool = "line" | "rect" | "select" | "arrow" | "eraser" | "pan";

// idk why type Point is there ?
export type Point = {
  x: number;
  y: number;
};

export type RectData = {
  type: "rect";
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  draggable: boolean;
  fill: string;
  stroke: string;
  strokeWidth: number;
};


export type ElementsData = RectData;
