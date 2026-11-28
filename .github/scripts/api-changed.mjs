// Prints "true" when the commits from <before> to <after> change what the
// API's Docker image is built from, otherwise "false". Used by deploy.yml;
// anything it cannot check counts as a change, so a deploy is never skipped
// by mistake.
//
//   node .github/scripts/api-changed.mjs <before> <after>
import { execFileSync } from "node:child_process";

const SERVER_PACKAGE = "@my-app/server";

// what the image is built from, apart from the server's dependencies
const API_FILES =
  /^(apps\/server\/|packages\/shared\/|caddy\/|docker-compose(\.prod)?\.yml$|\.dockerignore$|tsconfig\.base\.json$)/;

function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function commitExists(rev) {
  try {
    git("cat-file", "-e", `${rev}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

// Node's lookup: the package's own node_modules, then each parent's, up to
// the root
function locate(packages, fromPath, name) {
  let dir = fromPath;
  for (;;) {
    const candidate =
      dir === "" ? `node_modules/${name}` : `${dir}/node_modules/${name}`;
    if (packages[candidate]) return candidate;
    if (dir === "") return undefined;
    const parent = dir.lastIndexOf("/node_modules/");
    dir = parent === -1 ? "" : dir.slice(0, parent);
  }
}

function nameFromPath(path) {
  return path.slice(path.lastIndexOf("node_modules/") + "node_modules/".length);
}

// The lockfile covers every workspace, so a web-only dependency bump changes
// it too. The image installs the server's production dependencies: follow
// its dependencies, optional dependencies and required peers through the
// lockfile, skip optional peers (better-auth lists react and vitest, which
// the server never loads), and list the name@version of each package reached.
function serverDependencies(rev) {
  const { packages } = JSON.parse(git("show", `${rev}:package-lock.json`));
  const start = Object.keys(packages).find(
    (path) => packages[path].name === SERVER_PACKAGE && !packages[path].link,
  );
  if (start === undefined) {
    throw new Error(`${SERVER_PACKAGE} is not in the lockfile at ${rev}`);
  }

  const visited = new Set();
  const reached = new Set();
  const queue = [start];

  while (queue.length > 0) {
    const path = queue.pop();
    if (visited.has(path)) continue;
    visited.add(path);

    const entry = packages[path];
    if (path !== start) {
      reached.add(`${entry.name ?? nameFromPath(path)}@${entry.version}`);
    }

    const optionalPeers = new Set(
      Object.entries(entry.peerDependenciesMeta ?? {})
        .filter(([, meta]) => meta.optional)
        .map(([name]) => name),
    );
    const names = [
      ...Object.keys(entry.dependencies ?? {}),
      ...Object.keys(entry.optionalDependencies ?? {}),
      ...Object.keys(entry.peerDependencies ?? {}).filter(
        (name) => !optionalPeers.has(name),
      ),
    ];

    for (const name of names) {
      const target = locate(packages, path, name);
      // an optional dependency the lockfile leaves out
      if (target === undefined) continue;
      queue.push(packages[target].link ? packages[target].resolved : target);
    }
  }

  return [...reached].sort().join("\n");
}

function apiChanged(before, after) {
  // a branch's first push has no previous commit to compare against
  if (!commitExists(before)) return true;

  const changed = git("diff", "--name-only", before, after)
    .split("\n")
    .filter(Boolean);
  if (changed.some((file) => API_FILES.test(file))) return true;
  if (!changed.includes("package-lock.json")) return false;

  return serverDependencies(before) !== serverDependencies(after);
}

const [before, after] = process.argv.slice(2);

try {
  if (!before || !after) {
    throw new Error("usage: api-changed.mjs <before> <after>");
  }
  console.log(apiChanged(before, after));
} catch (error) {
  console.error("Could not tell whether the API changed:", error);
  console.log(true);
}
