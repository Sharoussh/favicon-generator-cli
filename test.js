const { generateSVG, generateHTML, generateManifest, initials, isValidHex } = require("./src/generator");

let passed = 0, failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (err) { console.log(`  ✗ ${name}\n    → ${err.message}`); failed++; }
}

function assert(actual, expected, msg) {
  if (actual !== expected)
    throw new Error(`${msg}\n    Expected: ${JSON.stringify(expected)}\n    Got:      ${JSON.stringify(actual)}`);
}

function contains(str, sub, msg) {
  if (!str.includes(sub)) throw new Error(`${msg}\n    Expected to contain: ${sub}`);
}

console.log("\nfavicon-generator tests\n");

console.log("initials");
test("two words",        () => assert(initials("John Doe"), "JD", "two words"));
test("single word",      () => assert(initials("Firebase"), "Fi", "single word"));
test("three words",      () => assert(initials("My Cool App"), "MC", "three words"));
test("uppercase result", () => assert(initials("john doe"), "JD", "uppercase"));

console.log("\nisValidHex");
test("valid 6-char hex",  () => assert(isValidHex("#4f46e5"), true, "6-char"));
test("valid 3-char hex",  () => assert(isValidHex("#fff"), true, "3-char"));
test("invalid no hash",   () => assert(isValidHex("4f46e5"), false, "no hash"));
test("invalid length",    () => assert(isValidHex("#fffff"), false, "bad length"));
test("invalid chars",     () => assert(isValidHex("#zzzzzz"), false, "bad chars"));

console.log("\ngenerateSVG");
test("returns svg tag",         () => contains(generateSVG({ text: "AB" }), "<svg", "svg tag"));
test("contains text",           () => contains(generateSVG({ text: "AB" }), "AB", "text content"));
test("uses custom bg",          () => contains(generateSVG({ text: "A", bg: "#ff0000" }), "#ff0000", "bg color"));
test("uses custom text color",  () => contains(generateSVG({ text: "A", color: "#000000" }), "#000000", "text color"));
test("respects size",           () => contains(generateSVG({ text: "A", size: 32 }), 'width="32"', "size"));
test("truncates to 2 chars",    () => { const s = generateSVG({ text: "ABCD" }); contains(s, "AB", "truncated"); });
test("throws without text",     () => {
  let threw = false;
  try { generateSVG({}); } catch { threw = true; }
  assert(threw, true, "should throw");
});

console.log("\ngenerateHTML");
test("has favicon link",        () => contains(generateHTML(), 'rel="icon"', "icon link"));
test("has apple-touch-icon",    () => contains(generateHTML(), "apple-touch-icon", "apple icon"));
test("has theme-color meta",    () => contains(generateHTML({ bg: "#ff0000" }), "#ff0000", "theme color"));

console.log("\ngenerateManifest");
test("valid JSON",              () => { JSON.parse(generateManifest()); });
test("contains name",           () => contains(generateManifest({ name: "MyApp" }), "MyApp", "name"));
test("has icons array",         () => { const m = JSON.parse(generateManifest()); assert(Array.isArray(m.icons), true, "icons array"); });

console.log(`\n${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
