// The six generated people (public/draw/person-<n>.png, 600x1024): where each one's blank card
// sits in the image, measured from the PNGs, so a number or a thumb can be drawn on it.
export const PERSON_AR = 1024 / 600;
export const CARD_BOXES: [number, number, number, number][] = [
  [211, 288, 390, 416],
  [205, 269, 398, 401],
  [199, 252, 408, 391],
  [202, 257, 399, 391],
  [217, 256, 391, 378],
  [190, 257, 416, 410],
];
/** Centre and size of person i's card when the image is drawn centred on (x, y) at width w. */
export const cardAt = (i: number, x: number, y: number, w: number) => {
  const [x0, y0, x1, y1] = CARD_BOXES[i % 6];
  const k = w / 600;
  const h = w * PERSON_AR;
  return { cx: x - w / 2 + ((x0 + x1) / 2) * k, cy: y - h / 2 + ((y0 + y1) / 2) * k, w: (x1 - x0) * k, h: (y1 - y0) * k };
};
