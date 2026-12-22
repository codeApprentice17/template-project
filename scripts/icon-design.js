// The app's icon, drawn on a 512 by 512 square in the app's color. Change the shapes, then run
// "npm run icons". Keep everything within 205 of the middle (256, 256): Android trims the rest.
//
//   ["box", x, y, width, height, corner, color]
//   ["circle", x, y, radius, color]
//   ["line", [[x, y], [x, y], ...], thickness, color]
//   ["polygon", [[x, y], [x, y], ...], color]
//
// A barbell, for example:
//   ["box", 120, 238, 272, 36, 8, "#ffffff"],
//   ["box", 136, 148, 50, 216, 20, "#ffffff"], ["box", 326, 148, 50, 216, 20, "#ffffff"]
export default [
  ["circle", 256, 256, 112, "#ffffff"]
];
