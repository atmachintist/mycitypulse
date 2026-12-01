// One palette for every illustration, so the city and its cards read as one world.
export const C = {
  sky: "#f6efe2",
  cloud: "#fffaf2",
  sun: "#efc7a1",
  far: "#dfe6e2",
  far2: "#ccdad9",
  terra: "#c4623e",
  terraL: "#dc9372",
  terraD: "#9b482b",
  sand: "#e8d4b0",
  sandD: "#d2b88e",
  cream: "#fbf6ec",
  green: "#5d7e4c",
  greenD: "#3d5a39",
  leaf: "#86a266",
  leafL: "#a8bf85",
  blue: "#8fb3c9",
  blueD: "#4c7a95",
  blueL: "#bdd3de",
  ochre: "#d8a147",
  ink: "#2b2b29",
  inkL: "#4a4945",
  road: "#5b5852",
  walk: "#dccaa8",
  wood: "#7f5536",
  glass: "#e4ecea",
};

// Small deterministic random so the drawing is identical on every load.
export function rng(seed = 7) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
