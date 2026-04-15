// Standard web conversion factor (96 DPI)
const MM_TO_PX = 96 / 25.4;

export const mmToPx = (mm: number, zoom: number = 1): number => {
  return mm * MM_TO_PX * zoom;
};

export const pxToMm = (px: number, zoom: number = 1): number => {
  return px / (MM_TO_PX * zoom);
};
