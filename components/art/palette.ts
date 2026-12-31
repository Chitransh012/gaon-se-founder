// Colours for the story art. Bright ones are the brand colours from design/DESIGN.md; the others
// are lighter or darker steps of the same hues. Every shape is flat: a lit colour, a shade colour
// on the side away from the light, and a thin bright `edge` line, like the facets in our logo.
export const art = {
  // dusk and night
  night: "#1b1642", dusk: "#33235f", plum: "#5b2f75", rose: "#96436f", glow: "#e8764f",
  hill: "#2d2560", ground: "#2a2154", path: "#40336f",
  // morning
  sky: "#7f9fe6", skyLight: "#a9bff2", haze: "#d9d3f2", far: "#a99bdc", farShade: "#8c7cc9",
  sand: "#d6a27a", sandShade: "#b97f63", road: "#6a64a0", roadShade: "#565089",

  coral: "#ff6b4a", coralShade: "#d2466b", coralEdge: "#ffb39a",
  indigo: "#6d76e8", indigoShade: "#4b4db4", indigoEdge: "#b3b9ff",
  teal: "#2dd4bf", tealShade: "#168f8d", tealDeep: "#0f6a75", tealEdge: "#a5f3e6",
  violet: "#8f5bc4", violetShade: "#5c3b99", violetEdge: "#d9b8ff",
  magenta: "#d95bbd", magentaShade: "#a43a94", magentaEdge: "#f9c0ea",
  leaf: "#4fc27f", leafShade: "#2b8a68", leafEdge: "#b6f2cd",
  amber: "#fbbf24", amberShade: "#d98a1f", amberEdge: "#fde9ae",
  white: "#f1f5f9", whiteShade: "#b9c2dc", whiteDeep: "#8d98bd",

  hair: "#33276b", hairEdge: "#8b7cf0", silver: "#cfcbe6", silverShade: "#a39cc6", ink: "#1a1233",
  blush: "#e8645a",
} as const;

/** Skin tones, each with its shade. */
export const skin = {
  mid: { base: "#b9744a", shade: "#965636" },
  deep: { base: "#9a5c3b", shade: "#78432b" },
  light: { base: "#cd8d62", shade: "#a96a48" },
} as const;
export type Skin = (typeof skin)[keyof typeof skin];
