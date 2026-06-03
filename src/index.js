#!/usr/bin/env node

const fs   = require("fs");
const path = require("path");
const { generateSVG, generateHTML, generateManifest, initials, isValidHex } = require("./generator");

const RESET = "\x1b[0m";
const GREEN = "\x1b[32m";
const CYAN  = "\x1b[36m";
const RED   = "\x1b[31m";
const BOLD  = "\x1b[1m";
const DIM   = "\x1b[2m";

function printHelp() {
  console.log(`
  favicon-gen — Generate SVG favicons from text or emoji

  Usage:
    favicon-gen "AB"              # text/initials
    favicon-gen "🚀"              # emoji
    favicon-gen --name "My App"   # auto-extract initials

  Options:
    --name=TEXT      App name (auto-extracts initials)
    --text=TEXT      Custom text or emoji (max 2 chars)
    --bg=COLOR       Background color (default: #4f46e5)
    --color=COLOR    Text color (default: #ffffff)
    --radius=N       Corner radius (default: 12)
    --out=DIR        Output directory (default: ./favicons)
    --no-manifest    Skip generating site.webmanifest
    --no-html        Skip generating html-snippet.html
    --help           Show this help

  Examples:
    favicon-gen --name "Firebase"
    favicon-gen --text "🔥" --bg "#ff6600"
    favicon-gen --text "AB" --bg "#000000" --color "#ffffff" --out ./public
  `);
}

function parseArgs(args) {
  const opts = {
    text: null, name: null,
    bg: "#4f46e5", color: "#ffffff",
    radius: 12, out: "./favicons",
    manifest: true, html: true,
  };
  for (const arg of args) {
    if (arg === "--help" || arg === "-h")    { opts.help = true; }
    else if (arg === "--no-manifest")        { opts.manifest = false; }
    else if (arg === "--no-html")            { opts.html = false; }
    else if (arg.startsWith("--name="))     { opts.name = arg.slice(7); }
    else if (arg.startsWith("--text="))     { opts.text = arg.slice(7); }
    else if (arg.startsWith("--bg="))       { opts.bg = arg.slice(5); }
    else if (arg.startsWith("--color="))    { opts.color = arg.slice(8); }
    else if (arg.startsWith("--radius="))   { opts.radius = parseInt(arg.slice(9), 10); }
    else if (arg.startsWith("--out="))      { opts.out = arg.slice(6); }
    else if (!arg.startsWith("--"))         { opts.text = arg; }
  }
  return opts;
}

function main() {
  const args = process.argv.slice(2);
  const opts = parseArgs(args);

  if (opts.help || args.length === 0) { printHelp(); process.exit(0); }

  // Resolve text
  let label = opts.text;
  if (!label && opts.name) label = initials(opts.name);
  if (!label) {
    console.error(`\n  ${RED}Error: Provide --text or --name${RESET}\n`);
    process.exit(1);
  }

  // Validate colors
  if (!isValidHex(opts.bg)) {
    console.error(`\n  ${RED}Error: Invalid --bg color "${opts.bg}" (use hex like #4f46e5)${RESET}\n`);
    process.exit(1);
  }
  if (!isValidHex(opts.color)) {
    console.error(`\n  ${RED}Error: Invalid --color "${opts.color}" (use hex like #ffffff)${RESET}\n`);
    process.exit(1);
  }

  // Create output dir
  if (!fs.existsSync(opts.out)) fs.mkdirSync(opts.out, { recursive: true });

  const appName = opts.name || label;
  const files = [];

  // Generate SVGs at multiple sizes
  const sizes = [
    { name: "favicon.svg",         size: 64  },
    { name: "favicon-32.svg",      size: 32  },
    { name: "favicon-192.svg",     size: 192 },
    { name: "favicon-512.svg",     size: 512 },
    { name: "apple-touch-icon.svg",size: 180 },
  ];

  for (const { name, size } of sizes) {
    const svg = generateSVG({ text: label, bg: opts.bg, color: opts.color, size, radius: Math.round(opts.radius * size / 64) });
    const outPath = path.join(opts.out, name);
    fs.writeFileSync(outPath, svg, "utf8");
    files.push(name);
  }

  // Generate HTML snippet
  if (opts.html) {
    const html = generateHTML({ name: appName, bg: opts.bg });
    const outPath = path.join(opts.out, "html-snippet.html");
    fs.writeFileSync(outPath, html, "utf8");
    files.push("html-snippet.html");
  }

  // Generate manifest
  if (opts.manifest) {
    const manifest = generateManifest({ name: appName, bg: opts.bg, color: opts.color });
    const outPath = path.join(opts.out, "site.webmanifest");
    fs.writeFileSync(outPath, manifest, "utf8");
    files.push("site.webmanifest");
  }

  console.log(`\n  ${BOLD}favicon-gen${RESET} — generated for "${label}"\n`);
  files.forEach(f => console.log(`  ${GREEN}✓${RESET} ${opts.out}/${f}`));
  console.log(`\n  ${DIM}Paste html-snippet.html content into your <head>${RESET}\n`);
}

main();
