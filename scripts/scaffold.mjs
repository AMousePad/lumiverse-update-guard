import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const usage = "node scaffold.mjs <worker-source> <frontend-source> [--write]";
const skill = fileURLToPath(new URL("../", import.meta.url));
const root = realpathSync(process.cwd());
const dest = join(root, "src", "lumiverse-update");
const read = path => readFileSync(path, "utf8");
function inside(parent, path) {
  const rel = relative(parent, path);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}
function source(spec) {
  const path = realpathSync(resolve(root, spec));
  if (!inside(root, path) || inside(dest, path) || !statSync(path).isFile() ||
      !/\.[jt]sx?$/.test(path) || /\.d\.ts$/.test(path) || /[?#]/.test(path)) {
    throw Error("Expected a JS or TS source file in this extension: " + spec);
  }
  return relative(dest, path).split(sep).join("/");
}
function main(args) {
  if (args.length === 1 && args[0] === "--help") return console.log(usage);
  const write = args.length === 3 && args[2] === "--write";
  if (args.length !== 2 && !write) throw Error(usage);
  const manifest = JSON.parse(read(join(root, "spindle.json")).replace(/^\uFEFF/, ""));
  if (typeof manifest.name !== "string" || !manifest.name.trim()) throw Error("Missing spindle.json name");
  for (const dir of [join(root, "src"), dest]) {
    if (existsSync(dir) && (realpathSync(dir) !== dir || !statSync(dir).isDirectory())) {
      throw Error("Expected a regular directory: " + dir);
    }
  }
  const worker = source(args[0]);
  const frontend = source(args[1]);
  if (worker === frontend) throw Error("Use separate frontend and worker sources");
  const files = new Map();
  for (const name of ["host-backend.ts", "host-frontend.ts", "host-update.ts", "staging-guide.ts"]) {
    let code = read(join(skill, "assets", name));
    // Keep imports extensionless for TypeScript bundler-mode projects.
    const spec = name === "host-backend.ts" ? worker : name === "host-frontend.ts" ? frontend : null;
    if (spec) {
      const target = name === "host-backend.ts" ? '"./backend"' : '"./frontend"';
      if (!code.includes(target)) throw Error("Unexpected template: " + name);
      code = code.replace(target, () => JSON.stringify(spec.replace(/\.[jt]sx?$/, "")));
    }
    files.set(name, "// SPDX-License-Identifier: AGPL-3.0-only\n" + code);
  }
  files.set("LICENSE", read(join(skill, "LICENSE")));
  console.log(JSON.stringify(manifest.name), write ? "write" : "dry run", dest);
  const pending = [];
  for (const [name, body] of files) {
    const path = join(dest, name);
    if (existsSync(path)) {
      if (realpathSync(path) !== path || !statSync(path).isFile() || read(path) !== body)
        throw Error("Existing file differs. Review it manually: " + path);
      console.log("unchanged", name);
    } else {
      pending.push([path, body]);
      console.log("create", name);
    }
  }
  if (write && pending.length) {
    mkdirSync(dest, {recursive: true});
    for (const [path, body] of pending) writeFileSync(path, body, {flag: "wx"});
  }
  console.log("Build inputs only. Keep the manifest's output paths.");
  console.log("worker   src/lumiverse-update/host-backend.ts ->", worker);
  console.log("browser  src/lumiverse-update/host-frontend.ts ->", frontend);
}
try { main(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
