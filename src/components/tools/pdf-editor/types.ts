export type EditorTool = "select" | "text" | "highlight" | "draw";

export interface PdfPageItem {
  uid: string;
  /** Zero-based page index inside the source PDF */
  sourceIndex: number;
  /** Rotation added in the editor (0, 90, 180, 270), clockwise */
  rotation: number;
  selected: boolean;
  /** Size in points as the source file shows the page, before `rotation` */
  width: number;
  height: number;
}

/** Position relative to the page, 0..1 on both axes, origin top left. */
export interface Point2D {
  x: number;
  y: number;
}

interface Base extends Point2D {
  id: string;
  pageUid: string;
  /** `rotation` of the page when this was added. Positions refer to that view. */
  angle: number;
}

export interface TextAnnotation extends Base {
  kind: "text";
  text: string;
  color: string;
  /** In points */
  fontSize: number;
}
export interface HighlightAnnotation extends Base {
  kind: "highlight";
  width: number;
  height: number;
  color: string;
}
export interface DrawAnnotation extends Base {
  kind: "draw";
  /** Relative to x, y */
  points: Point2D[];
  color: string;
  /** In points */
  strokeWidth: number;
}
export interface StampAnnotation extends Base {
  kind: "stamp";
  width: number;
  height: number;
  image: Blob;
}

export type PdfAnnotation = TextAnnotation | HighlightAnnotation | DrawAnnotation | StampAnnotation;

/** Page size in points when viewed with `angle` degrees of extra rotation. */
export function viewSize(page: PdfPageItem, angle: number) {
  return angle % 180 === 0 ? { w: page.width, h: page.height } : { w: page.height, h: page.width };
}
