import type jsPDF from 'jspdf';

type Color = [number, number, number];

const WALL: Color = [209, 213, 219];
const WALL_LINE: Color = [75, 85, 99];
const WATER: Color = [191, 219, 254];
const WATER_LINE: Color = [37, 99, 235];
const DIMENSION: Color = [107, 114, 128];
const LABEL: Color = [31, 41, 55];

const WALL_THICKNESS = 2.5;
const DIMENSION_GAP = 5;
/** Very flat or very tall boxes are drawn less extreme than they are, so they stay readable. */
const MAX_RATIO = 3;

export type SchematicShape =
  | { type: 'circle'; diameterLabel: string }
  | { type: 'box'; width: number; height: number; widthLabel: string; heightLabel: string };

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Draws the cross-section of a culvert with its water level and dimensions, centered in the area. */
export const drawCulvertSchematic = (
  doc: jsPDF,
  area: Area,
  shape: SchematicShape,
  flowHeightPercent: number,
  waterDepthLabel: string,
  font: string,
): void => {
  const fill = Math.min(Math.max(flowHeightPercent / 100, 0), 1);

  // Leave room around the opening for the walls, dimension lines and their labels
  const maxWidth = area.width - 28;
  const maxHeight = area.height - 18;
  const ratio =
    shape.type === 'circle' ? 1 : Math.min(Math.max(shape.width / shape.height, 1 / MAX_RATIO), MAX_RATIO);
  const width = Math.min(maxWidth, maxHeight * ratio);
  const height = width / ratio;
  const centerX = area.x + area.width / 2;
  const left = centerX - width / 2;
  const right = left + width;
  const top = area.y + (area.height - DIMENSION_GAP - height) / 2;
  const bottom = top + height;
  const waterY = bottom - height * fill;

  const dimensionStyle = () => {
    doc.setDrawColor(...DIMENSION);
    doc.setLineWidth(0.2);
    doc.setFont(font, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...LABEL);
  };
  const tick = (x: number, y: number) => doc.line(x - 0.9, y + 0.9, x + 0.9, y - 0.9);

  const horizontalDimension = (y: number, text: string) => {
    dimensionStyle();
    doc.line(left, y, right, y);
    [left, right].forEach((x) => {
      doc.line(x, y - 2, x, y + 1.5);
      tick(x, y);
    });
    doc.text(text, centerX, y + 4.5, { align: 'center' });
  };

  const verticalDimension = (x: number, from: number, to: number, side: 'left' | 'right', text: string) => {
    dimensionStyle();
    doc.line(x, from, x, to);
    [from, to].forEach((y) => {
      doc.line(x - 1.5, y, x + 1.5, y);
      tick(x, y);
    });
    // Rotated text starts at its lower end; keep it inside the area when the dimension is short
    const textWidth = doc.getTextWidth(text);
    const start = Math.min((from + to) / 2 + textWidth / 2, area.y + area.height);
    doc.text(text, side === 'left' ? x - 2.6 : x + 4.8, start, { angle: 90 });
  };

  // Walls and the empty opening
  doc.setLineWidth(0.3);
  doc.setDrawColor(...WALL_LINE);
  doc.setFillColor(...WALL);
  if (shape.type === 'circle') {
    doc.circle(centerX, top + height / 2, width / 2 + WALL_THICKNESS, 'FD');
    doc.setFillColor(255, 255, 255);
    doc.circle(centerX, top + height / 2, width / 2, 'F');
  } else {
    doc.rect(left - WALL_THICKNESS, top - WALL_THICKNESS, width + WALL_THICKNESS * 2, height + WALL_THICKNESS * 2, 'FD');
    doc.setFillColor(255, 255, 255);
    doc.rect(left, top, width, height, 'F');
  }

  // Water
  let surfaceHalfWidth = width / 2;
  doc.setFillColor(...WATER);
  if (shape.type === 'circle') {
    const radius = width / 2;
    const halfAngle = Math.acos(1 - 2 * fill);
    surfaceHalfWidth = radius * Math.sin(halfAngle);
    const steps = 72;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const angle = -halfAngle + (2 * halfAngle * i) / steps;
      return [centerX + radius * Math.sin(angle), top + radius + radius * Math.cos(angle)];
    });
    const offsets = points.slice(1).map(([x, y], i) => [x - points[i][0], y - points[i][1]]);
    if (fill > 0) doc.lines(offsets, points[0][0], points[0][1], [1, 1], 'F', true);
  } else if (fill > 0) {
    doc.rect(left, waterY, width, height * fill, 'F');
  }

  // Inner outline, drawn over the water edge
  doc.setLineWidth(0.3);
  doc.setDrawColor(...WALL_LINE);
  if (shape.type === 'circle') doc.circle(centerX, top + height / 2, width / 2, 'S');
  else doc.rect(left, top, width, height, 'S');

  // Water surface with the usual level mark, when there is room above the water
  doc.setDrawColor(...WATER_LINE);
  doc.setLineWidth(0.4);
  if (fill > 0 && fill < 1) doc.line(centerX - surfaceHalfWidth, waterY, centerX + surfaceHalfWidth, waterY);
  if (fill > 0 && waterY - top > 4) {
    doc.setFillColor(...WATER_LINE);
    doc.triangle(centerX - 1.4, waterY - 2.6, centerX + 1.4, waterY - 2.6, centerX, waterY - 0.3, 'F');
  }

  // Dimensions
  const outside = WALL_THICKNESS + DIMENSION_GAP - 1.5;
  doc.setDrawColor(...DIMENSION);
  doc.setLineWidth(0.15);
  doc.line(left - outside, waterY, centerX - surfaceHalfWidth, waterY);
  doc.line(left - outside, bottom, shape.type === 'circle' ? centerX : left, bottom);
  verticalDimension(left - outside, waterY, bottom, 'left', waterDepthLabel);
  horizontalDimension(bottom + outside, shape.type === 'circle' ? shape.diameterLabel : shape.widthLabel);
  if (shape.type === 'box') verticalDimension(right + outside, top, bottom, 'right', shape.heightLabel);
};
