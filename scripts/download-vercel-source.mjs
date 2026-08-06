#!/usr/bin/env node
// Downloads the source file tree of the latest production deployment
// from Vercel into ./vercel-source/
//
// Usage: node scripts/download-vercel-source.mjs [deploymentId]

import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const AUTH_PATH = path.join(
  os.homedir(),
  "Library/Application Support/com.vercel.cli/auth.json"
);
const PROJECT_PATH = path.join(process.cwd(), ".vercel/project.json");
const OUT_DIR = path.join(process.cwd(), "vercel-source");

const token = JSON.parse(await fs.readFile(AUTH_PATH, "utf8")).token;
const { projectId, orgId: teamId } = JSON.parse(
  await fs.readFile(PROJECT_PATH, "utf8")
);

const H = { Authorization: `Bearer ${token}` };
const q = `teamId=${teamId}`;

async function api(url) {
  const r = await fetch(url, { headers: H });
  if (!r.ok) throw new Error(`${r.status} ${url}\n${await r.text()}`);
  return r.json();
}

// 1. Resolve deployment
let depId = process.argv[2];
if (!depId) {
  const list = await api(
    `https://api.vercel.com/v6/deployments?projectId=${projectId}&${q}&limit=1&target=production&state=READY`
  );
  depId = list.deployments[0].uid;
  console.log(`Latest READY prod deployment: ${depId} (${list.deployments[0].url})`);
}

// 2. Fetch file tree
const tree = await api(
  `https://api.vercel.com/v6/deployments/${depId}/files?${q}`
);

await fs.mkdir(OUT_DIR, { recursive: true });

let fileCount = 0;
let skipCount = 0;

async function walk(nodes, prefix = "") {
  for (const node of nodes) {
    const rel = path.join(prefix, node.name);
    if (node.type === "directory") {
      await fs.mkdir(path.join(OUT_DIR, rel), { recursive: true });
      if (node.children?.length) await walk(node.children, rel);
    } else if (node.type === "file") {
      // Skip build output & deps
      if (
        rel.startsWith(".next/") ||
        rel.startsWith("node_modules/") ||
        rel.startsWith(".vercel/")
      ) {
        skipCount++;
        continue;
      }
      const out = path.join(OUT_DIR, rel);
      await fs.mkdir(path.dirname(out), { recursive: true });
      const url = `https://api.vercel.com/v7/deployments/${depId}/files/${node.uid}?${q}`;
      const r = await fetch(url, { headers: H });
      if (!r.ok) {
        console.warn(`  ! ${rel} → ${r.status}`);
        continue;
      }
      const body = await r.json();
      // API returns { data: "<base64>" } for binary/text
      const buf = Buffer.from(body.data, "base64");
      await fs.writeFile(out, buf);
      fileCount++;
      if (fileCount % 25 === 0) process.stdout.write(`  ${fileCount} files\r`);
    }
  }
}

console.log("Downloading source files → ./vercel-source/");
await walk(tree);
console.log(`\n✓ Done. ${fileCount} files written, ${skipCount} skipped.`);
