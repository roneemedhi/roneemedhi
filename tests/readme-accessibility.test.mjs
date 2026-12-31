// Accessibility and link-hygiene guards for the profile README.
// Profile content is intentionally not asserted here: wording, positioning
// and metrics stay exactly as the owner set them. This only checks that
// images keep meaningful alt text, links keep descriptive text and safe
// destinations, and local file references keep pointing at real files.
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readme = readFileSync(join(root, "README.md"), "utf8");

// Exactly one top-level heading, so screen-reader navigation stays clear.
const h1s = readme.match(/^#\s+\S.*$/gm) ?? [];
assert.equal(h1s.length, 1, `expected exactly one H1, found ${h1s.length}`);

// Every Markdown image needs non-empty, meaningful alt text.
const images = [...readme.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)];
assert.ok(images.length > 0, "expected at least one README image");
for (const [, alt, src] of images) {
  assert.ok(alt.trim().length >= 8, `image ${src} needs descriptive alt text`);
  assert.ok(
    !/^(image|img|photo|picture|screenshot)$/i.test(alt.trim()),
    `image ${src} alt text is too generic`,
  );
}

// Every link needs descriptive text and an https or local destination.
const links = [...readme.matchAll(/(?<!!)\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)];
assert.ok(links.length > 0, "expected README links");
for (const [, text, href] of links) {
  assert.ok(text.trim().length > 0, `link to ${href} has empty text`);
  assert.ok(
    !/^(click here|here|link|this)$/i.test(text.trim()),
    `link text "${text}" is not descriptive`,
  );
  assert.ok(
    href.startsWith("https://") || href.startsWith("#") || !/^[a-z][a-z0-9+.-]*:/i.test(href),
    `link ${href} must use https or a local path`,
  );
}

// Local references (images and relative links) must resolve to real files,
// so a rename cannot silently break the profile page.
const localRefs = [...images, ...links]
  .map((match) => match[2].split("#")[0])
  .filter((ref) => ref && !ref.startsWith("https://"));
for (const ref of localRefs) {
  assert.ok(existsSync(join(root, ref)), `local reference ${ref} does not exist`);
}

console.log(
  `readme accessibility tests passed (${images.length} image(s), ${links.length} link(s), ${localRefs.length} local reference(s))`,
);
