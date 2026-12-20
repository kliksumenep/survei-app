export const REPORT_PALETTE_SURVEI_GREEN = Object.freeze({
  id: "survei-green",
  name: "Survei Green",
  tokens: Object.freeze({
    primary: "#176B55",
    mint: "#E7F5EF",
    white: "#FFFFFF",
    ink: "#182230",
    sec: "#64748B"
  })
});

export const REPORT_PALETTE_SLOTS = Object.freeze([
  REPORT_PALETTE_SURVEI_GREEN,
  null,
  null,
  null,
  null
]);

export const REPORT_LAYOUT_DEFAULTS = Object.freeze({
  format: "a4",
  orientation: "portrait",
  unit: "mm",
  margin: Object.freeze({
    left: 18,
    right: 18,
    top: 23,
    bottom: 20
  }),
  textWidth: 174,
  topBandHeight: 9
});

export const REPORT_FONT_REGISTRY = Object.freeze({
  jakarta: Object.freeze({
    family: "PlusJakartaSans",
    displayName: "Plus Jakarta Sans",
    regular: Object.freeze({
      file: "PlusJakartaSans-Regular.ttf",
      path: "assets/fonts/plus-jakarta-sans/PlusJakartaSans-Regular.ttf",
      weight: 400
    }),
    bold: Object.freeze({
      file: "PlusJakartaSans-Bold.ttf",
      path: "assets/fonts/plus-jakarta-sans/PlusJakartaSans-Bold.ttf",
      weight: 700
    }),
    extraBold: Object.freeze({
      file: "PlusJakartaSans-ExtraBold.ttf",
      path: "assets/fonts/plus-jakarta-sans/PlusJakartaSans-ExtraBold.ttf",
      weight: 800
    }),
    license: "assets/fonts/plus-jakarta-sans/OFL.txt"
  }),
  inter: Object.freeze({
    family: "Inter",
    displayName: "Inter",
    regular: Object.freeze({
      file: "Inter-Regular.ttf",
      path: "assets/fonts/inter/Inter-Regular.ttf",
      weight: 400
    }),
    medium: Object.freeze({
      file: "Inter-Medium.ttf",
      path: "assets/fonts/inter/Inter-Medium.ttf",
      weight: 500
    }),
    bold: Object.freeze({
      file: "Inter-Bold.ttf",
      path: "assets/fonts/inter/Inter-Bold.ttf",
      weight: 700
    }),
    license: "assets/fonts/inter/OFL.txt"
  })
});

function normalizeHex(hex) {
  const value = String(hex || "").trim();
  if (!/^#[0-9a-f]{6}$/i.test(value)) {
    throw new TypeError(`Warna hex tidak valid: ${hex}`);
  }
  return value.toUpperCase();
}

export function hexToRgb(hex) {
  const normalized = normalizeHex(hex).slice(1);
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16)
  ];
}

export function rgbToHex(rgb) {
  if (!Array.isArray(rgb) || rgb.length !== 3 ||
      rgb.some(value => !Number.isInteger(value) || value < 0 || value > 255)) {
    throw new TypeError("RGB harus berisi tiga bilangan bulat 0–255.");
  }
  return `#${rgb.map(value => value.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function mixHex(foregroundHex, backgroundHex, foregroundWeight) {
  const weight = Number(foregroundWeight);
  if (!Number.isFinite(weight) || weight < 0 || weight > 1) {
    throw new RangeError("Bobot warna harus berada pada rentang 0–1.");
  }
  const foreground = hexToRgb(foregroundHex);
  const background = hexToRgb(backgroundHex);
  const mixed = foreground.map((value, index) =>
    Math.round(value * weight + background[index] * (1 - weight))
  );
  return rgbToHex(mixed);
}

export function getRelativeLuminance(hex) {
  const channels = hexToRgb(hex).map(value => {
    const channel = value / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return (0.2126 * channels[0]) +
    (0.7152 * channels[1]) +
    (0.0722 * channels[2]);
}

export function getContrastRatio(firstHex, secondHex) {
  const first = getRelativeLuminance(firstHex);
  const second = getRelativeLuminance(secondHex);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function buildSurveiGreenDerivedColors() {
  const tokens = REPORT_PALETTE_SURVEI_GREEN.tokens;
  return Object.freeze({
    primary55: mixHex(tokens.primary, tokens.white, 0.55),
    primary25: mixHex(tokens.primary, tokens.white, 0.25),
    sec55: mixHex(tokens.sec, tokens.white, 0.55),
    ink12: mixHex(tokens.ink, tokens.white, 0.12),
    ink3: mixHex(tokens.ink, tokens.white, 0.03)
  });
}

export function getSurveiGreenContrastChecks() {
  const tokens = REPORT_PALETTE_SURVEI_GREEN.tokens;
  return Object.freeze([
    Object.freeze({
      name: "Teks putih di atas Primary",
      foreground: tokens.white,
      background: tokens.primary,
      minimum: 4.5
    }),
    Object.freeze({
      name: "Teks Dark di atas Mint",
      foreground: tokens.ink,
      background: tokens.mint,
      minimum: 4.5
    }),
    Object.freeze({
      name: "Teks Dark di atas Putih",
      foreground: tokens.ink,
      background: tokens.white,
      minimum: 4.5
    }),
    Object.freeze({
      name: "Teks Secondary di atas Putih",
      foreground: tokens.sec,
      background: tokens.white,
      minimum: 4.5
    }),
    Object.freeze({
      name: "Teks Primary di atas Putih",
      foreground: tokens.primary,
      background: tokens.white,
      minimum: 4.5
    }),
    Object.freeze({
      name: "Teks Primary di atas Mint",
      foreground: tokens.primary,
      background: tokens.mint,
      minimum: 4.5
    })
  ].map(check => Object.freeze({
    ...check,
    ratio: getContrastRatio(check.foreground, check.background),
    passes: getContrastRatio(check.foreground, check.background) >= check.minimum
  })));
}
