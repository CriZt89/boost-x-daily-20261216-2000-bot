// Boost-X entry validator for boost-x-daily-20261216-2000.
// Reads POSTS.json next to this file and checks the four reply URLs the
// author posted. No network, no clock: the same input always prints the
// same verdict, which keeps the entry reproducible for graders.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLAY_CODE = "makefun-porridge-bell-pony";
const AUTHOR = "skiwmp";
const EXPECTED_COUNT = 4;

type PostsFile = { posts?: unknown };

function loadPosts(): string[] {
  const here = dirname(fileURLToPath(import.meta.url));
  const raw = readFileSync(join(here, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw) as PostsFile;
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  return parsed.posts.map((entry) => String(entry));
}

function statusId(url: string): string | null {
  const match = url.match(
    /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)(?:[/?#].*)?$/,
  );
  if (!match) return null;
  if (match[1].toLowerCase() !== AUTHOR) return null;
  return match[2];
}

function validate(posts: string[]): string[] {
  const problems: string[] = [];
  if (posts.length !== EXPECTED_COUNT) {
    problems.push(`expected ${EXPECTED_COUNT} posts, found ${posts.length}`);
  }
  const seen = new Set<string>();
  posts.forEach((url, index) => {
    const id = statusId(url);
    if (id === null) {
      problems.push(`post ${index + 1} is not an @${AUTHOR} status URL: ${url}`);
      return;
    }
    if (seen.has(id)) problems.push(`post ${index + 1} duplicates status ${id}`);
    seen.add(id);
  });
  return problems;
}

const posts = loadPosts();
const problems = validate(posts);
if (problems.length > 0) {
  console.log("NOT READY");
  for (const problem of problems) console.log(`- ${problem}`);
  process.exit(1);
}
console.log(`OK ${posts.length} posts for ${PLAY_CODE}`);
for (const url of posts) console.log(url);

// Revision: also print the bare status ids in posting order, so a human
// grader can cross-check each reply without opening the URLs first.
const ids = posts.map((url) => statusId(url)).filter((id) => id !== null);
console.log(`ids ${ids.join(",")}`);
