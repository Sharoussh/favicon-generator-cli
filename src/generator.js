/**
 * Generate an SVG favicon from text, emoji, or initials
 */
function generateSVG({ text, bg = "#4f46e5", color = "#ffffff", size = 64, radius = 12, font = "sans-serif" } = {}) {
  if (!text) throw new Error("text is required");

  const label = text.trim().slice(0, 2); // max 2 chars
  const fontSize = label.length === 1 ? Math.round(size * 0.55) : Math.round(size * 0.42);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="${bg}"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
    font-family="${font}" font-size="${fontSize}" fill="${color}">${label}</text>
</svg>`;
}

/**
 * Generate an HTML <head> snippet with all favicon tags
 */
function generateHTML({ name = "App", bg = "#4f46e5" } = {}) {
  return `<!-- Favicon tags — paste into your <head> -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.svg">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.svg">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="${bg}">`;
}

/**
 * Generate a web manifest JSON
 */
function generateManifest({ name = "App", shortName = null, bg = "#4f46e5", color = "#ffffff" } = {}) {
  return JSON.stringify({
    name,
    short_name: shortName || name,
    icons: [
      { src: "/favicon.svg",        sizes: "any",    type: "image/svg+xml" },
      { src: "/favicon-192.svg",    sizes: "192x192",type: "image/svg+xml" },
      { src: "/favicon-512.svg",    sizes: "512x512",type: "image/svg+xml" }
    ],
    theme_color: bg,
    background_color: bg,
    display: "standalone"
  }, null, 2);
}

/**
 * Extract initials from a name string
 * "John Doe" => "JD", "Firebase" => "Fi"
 */
function initials(name) {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.trim().slice(0, 2);
}

/**
 * Validate a hex color string
 */
function isValidHex(color) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color);
}

module.exports = { generateSVG, generateHTML, generateManifest, initials, isValidHex };
