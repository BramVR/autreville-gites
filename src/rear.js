// Garden elevation, in model metres. The roof edges follow the IGN scan.
// Frame extents are estimates from the two garden photos in README.md.
export const rear = [
  {
    left: -12.025,
    right: -2.7,
    wall: -5.84,
    eave: -6.31,
    height: 4.55,
    awning: { left: -10.8, high: 3.7, low: 3.28, edge: -8.13 },
    windows: [
      { x: -6.18, bottom: 3.85, width: 0.49, height: 0.5, diamond: true },
    ],
  },
  {
    left: -2.7,
    right: 5.57,
    wall: -4.85,
    eave: -5.22,
    height: 4.93,
    awning: { high: 3.4, low: 2.74, edge: -8.02 },
    windows: [
      { x: -0.84, bottom: 3.56, width: 0.46, height: 0.79 },
      { x: 2.96, bottom: 4.26, width: 0.43, height: 0.43 },
    ],
  },
  {
    left: 5.57,
    right: 12.025,
    wall: -4.85,
    eave: -5.22,
    height: 4.93,
    windows: [],
  },
];
export const gardenWindows = rear.flatMap(({ wall, windows }) =>
  windows.map((opening) => ({ ...opening, wall })),
);

// IGN LiDAR HD top returns [x, elevation above 178 m, z] beside the lane.
// Beyond the bend, foliage prevents tracing the masonry with confidence.
export const gardenWall = [
  [-10.2, 3.04, -7.95],
  [-9.42, 3.04, -12.8],
  [-8.45, 3.08, -16.1],
  [-6.65, 3.11, -21.95],
];
export const wallWidth = 0.46;
