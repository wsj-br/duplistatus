#!/usr/bin/env node
/**
 * Reports whether packages/domutils-compat is still required.
 *
 * The wrapper can be removed only when every installed package that depends on
 * `domutils` accepts a patched 4.1+ release and no longer imports the helper
 * functions that 4.1 moved to `domhandler`.
 *
 * Run after dependency upgrades: `pnpm check:domutils-compat`
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const wrapperDir = path.join(root, 'packages', 'domutils-compat');
const PATCHED_VERSION = '4.1.2';
const HELPER_NAMES = [
  'isTag',
  'isText',
  'isCDATA',
  'isComment',
  'isDocument',
  'hasChildren',
  'findOneChild',
];
const SKIP_PACKAGE_NAMES = new Set(['domutils-compat', 'duplistatus', 'docs']);
const SOURCE_EXTENSIONS = new Set(['.js', '.cjs', '.mjs']);

/**
 * @typedef {{ name: string, version: string, dir: string, range: string, helpers: string[] }} Consumer
 */

/**
 * @param {string} dir
 * @returns {string[]}
 */
function listPackageJsonFiles(dir) {
  /** @type {string[]} */
  const found = [];
  if (!fs.existsSync(dir)) {
    return found;
  }

  /** @type {string[]} */
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) {
      continue;
    }
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '.bin' || entry.name === '.cache') {
          continue;
        }
        stack.push(fullPath);
        continue;
      }
      if (entry.name === 'package.json') {
        found.push(fullPath);
      }
    }
  }
  return found;
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

/**
 * @param {Record<string, unknown>} pkg
 * @returns {string | null}
 */
function declaredDomutilsRange(pkg) {
  for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    const deps = pkg[field];
    if (!isRecord(deps)) {
      continue;
    }
    const range = deps.domutils;
    if (typeof range === 'string' && range.length > 0) {
      return range;
    }
  }
  return null;
}

/**
 * @param {string} dir
 * @returns {string[]}
 */
function importedHelpers(dir) {
  /** @type {Set<string>} */
  const helpers = new Set();
  /** @type {string[]} */
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) {
      continue;
    }
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules') {
          continue;
        }
        stack.push(fullPath);
        continue;
      }
      if (!SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
        continue;
      }
      let source;
      try {
        source = fs.readFileSync(fullPath, 'utf8');
      } catch {
        continue;
      }
      if (!source.includes('domutils')) {
        continue;
      }
      for (const helper of HELPER_NAMES) {
        const namedImport = new RegExp(
          String.raw`(?:from\s+['"]domutils['"]|require\(\s*['"]domutils['"]\s*\))`
        );
        if (!namedImport.test(source) && !source.includes('DomUtils')) {
          continue;
        }
        if (
          source.includes(`DomUtils.${helper}`) ||
          source.includes(` ${helper}`) ||
          source.includes(`{${helper}`) ||
          source.includes(`{ ${helper}`) ||
          source.includes(`.${helper}`)
        ) {
          helpers.add(helper);
        }
      }
    }
  }
  return [...helpers].sort();
}

/**
 * @param {string} range
 * @returns {boolean}
 */
function rangeAcceptsPatched(range) {
  const normalized = range.replace(/^npm:/, '');
  if (normalized.startsWith('file:') || normalized.startsWith('workspace:')) {
    return true;
  }
  if (!semver.validRange(normalized)) {
    return false;
  }
  return semver.satisfies(PATCHED_VERSION, normalized);
}

function main() {
  if (!fs.existsSync(wrapperDir)) {
    console.log('packages/domutils-compat is already gone. No reminder is needed.');
    return;
  }

  const packageJsonFiles = [
    ...listPackageJsonFiles(path.join(root, 'node_modules')),
    ...listPackageJsonFiles(path.join(root, 'documentation', 'node_modules')),
  ];

  /** @type {Consumer[]} */
  const blockers = [];
  /** @type {Consumer[]} */
  const compatible = [];

  for (const packageJsonPath of packageJsonFiles) {
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    } catch {
      continue;
    }
    if (!isRecord(parsed) || typeof parsed.name !== 'string') {
      continue;
    }
    if (SKIP_PACKAGE_NAMES.has(parsed.name) || parsed.name === 'domutils') {
      continue;
    }
    const range = declaredDomutilsRange(parsed);
    if (!range) {
      continue;
    }
    const dir = path.dirname(packageJsonPath);
    const helpers = importedHelpers(dir);
    const consumer = {
      name: parsed.name,
      version: typeof parsed.version === 'string' ? parsed.version : 'unknown',
      dir: path.relative(root, dir),
      range,
      helpers,
    };
    if (!rangeAcceptsPatched(range) || helpers.length > 0) {
      blockers.push(consumer);
    } else {
      compatible.push(consumer);
    }
  }

  blockers.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
  compatible.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

  console.log('domutils-compat reminder');
  console.log(`Patched baseline: domutils@${PATCHED_VERSION}`);
  console.log('');

  if (blockers.length === 0) {
    console.log('No installed package still needs the wrapper.');
    console.log('You can try removing:');
    console.log('  - packages/domutils-compat');
    console.log('  - the packages/domutils-compat workspace entry');
    console.log('  - the domutils override in pnpm-workspace.yaml');
    console.log('  - the Dockerfile COPY for packages/domutils-compat');
    console.log('Then run pnpm install, pnpm audit, pnpm build, and the docs build.');
    if (compatible.length > 0) {
      console.log('');
      console.log('Packages that already accept patched domutils:');
      for (const consumer of compatible) {
        console.log(`  - ${consumer.name}@${consumer.version} (${consumer.range})`);
      }
    }
    return;
  }

  console.log('Keep packages/domutils-compat. These packages still need it:');
  for (const consumer of blockers) {
    const helperText =
      consumer.helpers.length > 0 ? `; imports ${consumer.helpers.join(', ')}` : '';
    console.log(
      `  - ${consumer.name}@${consumer.version} depends on domutils@${consumer.range}${helperText}`
    );
  }
  console.log('');
  console.log('Re-run this check after upgrading Cheerio, html-to-text, SVGO, css-select, htmlparser2, or Docusaurus.');
}

main();
