export type ColorPair = { color: string; fg: string; fgAuto: boolean };

function luminance(hex: string) {
  const color = parseInt(hex.slice(1), 16);
  return [color >> 16, (color >> 8) & 255, color & 255]
    .map((channel) => channel / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    )
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

export function contrast(fg: string, bg: string) {
  const light = luminance(fg);
  const dark = luminance(bg);
  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
}

export function automaticText(surface: string, fg: string, bg: string) {
  if (contrast(fg, surface) >= 4.5) return fg;
  if (contrast(bg, surface) >= 4.5) return bg;
  return contrast("#000000", surface) >= contrast("#ffffff", surface)
    ? "#000000"
    : "#ffffff";
}
