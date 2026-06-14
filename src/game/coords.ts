export const farmLayout = {
  canvas: { width: 1280, height: 720 },
  treeline: { x: 0, y: 0, width: 1280, height: 64 },
  fence: {
    left: 36,
    right: 1244,
    top: 84,
    bottom: 700,
    spacing: 64,
  },
  house: {
    footprint: { x: 90, y: 110, width: 250, height: 210 },
    body: { x: 110, y: 190, width: 230, height: 130 },
  },
  path: {
    vertical: { x: 190, y: 320, width: 56, height: 310 },
    horizontal: { x: 150, y: 628, width: 850, height: 58 },
  },
  grid: {
    originX: 420,
    originY: 240,
    cellWidth: 128,
    cellHeight: 112,
    gap: 14,
    columns: 4,
    rows: 3,
  },
  pond: { cx: 1130, cy: 600, rx: 120, ry: 80 },
  trees: [
    { x: 620, y: 120 },
    { x: 880, y: 116 },
  ],
  bushes: [
    { x: 1080, y: 180 },
    { x: 1190, y: 260 },
    { x: 60, y: 560 },
  ],
  flowers: [
    { x: 380, y: 660 },
    { x: 760, y: 200 },
    { x: 1010, y: 230 },
    { x: 120, y: 420 },
    { x: 560, y: 700 },
  ],
  mailbox: { x: 368, y: 300 },
} as const;

export function plotRect(index: number) {
  const { originX, originY, cellWidth, cellHeight, gap, columns } = farmLayout.grid;
  const column = index % columns;
  const row = Math.floor(index / columns);
  return {
    x: originX + column * (cellWidth + gap),
    y: originY + row * (cellHeight + gap),
    width: cellWidth,
    height: cellHeight,
  };
}

export function plotCenter(index: number) {
  const rect = plotRect(index);
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}

export function pondHitArea() {
  const { rx, ry } = farmLayout.pond;
  return {
    x: rx,
    y: ry,
    width: rx * 2,
    height: ry * 2,
  };
}

export type FarmHitTarget =
  | { kind: 'plot'; plotIndex: number }
  | { kind: 'house' }
  | { kind: 'pond' };

export function hitTestFarmTarget(point: { x: number; y: number }): FarmHitTarget | undefined {
  for (let index = 0; index < gridCellCount(); index += 1) {
    const rect = plotRect(index);
    if (isPointInRect(point, rect)) {
      return { kind: 'plot', plotIndex: index };
    }
  }

  if (isPointInRect(point, farmLayout.house.footprint)) {
    return { kind: 'house' };
  }

  const { cx, cy, rx, ry } = farmLayout.pond;
  const normalizedX = (point.x - cx) / rx;
  const normalizedY = (point.y - cy) / ry;
  if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) {
    return { kind: 'pond' };
  }

  return undefined;
}

function gridCellCount(): number {
  return farmLayout.grid.columns * farmLayout.grid.rows;
}

function isPointInRect(
  point: { x: number; y: number },
  rect: { x: number; y: number; width: number; height: number },
): boolean {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}
