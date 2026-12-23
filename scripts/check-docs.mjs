import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { globSync } from 'node:fs';
import { stdout } from 'node:process';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = globSync(
  [
    '*.md',
    'docs/**/*.md',
    'project-planning/**/*.md',
    'apps/*/AGENTS.md',
    'packages/*/AGENTS.md',
    'tests/AGENTS.md',
    '.agents/skills/*/SKILL.md',
    '.github/*.md',
  ],
  { cwd: root },
);
const errors = [];
let links = 0;

// The handbook uses inline Markdown links and simple relative paths without spaces.
for (const file of files) {
  const text = await readFile(resolve(root, file), 'utf8');
  if ([...text].some((c) => c < ' ' && !'\t\n\r'.includes(c)))
    errors.push(`${file} contains a control character`);
  for (const [, href] of text.matchAll(/\]\(([^\s)]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const target = resolve(root, dirname(file), decodeURIComponent(href.split('#')[0]));
    const path = relative(root, target);
    if (path.startsWith('..') || !target.startsWith(root)) {
      errors.push(`${file} points outside the repository: ${href}`);
      continue;
    }
    try {
      await stat(target);
      // Windows file systems often resolve a wrong case. Linux CI would fail on it.
      let directory = root;
      for (const segment of path.split(sep)) {
        if (!(await readdir(directory)).includes(segment)) throw new Error('Case mismatch');
        directory = resolve(directory, segment);
      }
      links++;
    } catch {
      errors.push(`${file} -> ${href}`);
    }
  }
}

if (errors.length) throw new Error(errors.join('\n'));
stdout.write(`Checked ${links} local links in ${files.length} Markdown files.\n`);
