import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const root = new URL('../', import.meta.url);
const file = path => fileURLToPath(new URL(path, root));
const markdown = await readFile(file('README.md'), 'utf8');
const renderer = new MarkdownIt({ html: true });
const github = 'https://github.com/AdityaGit8009/AdityaGit8009/blob/main/';
const originalLink = renderer.renderer.rules.link_open;
renderer.renderer.rules.link_open = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const href = token.attrGet('href');
  if (href && href.startsWith('./')) token.attrSet('href', new URL(href.slice(2), github).href);
  return originalLink ? originalLink(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
};

const article = renderer.render(markdown);
assert.match(article, /<h1>Aditya Pratap Vishwakarma<\/h1>/);
await mkdir(file('dist/assets/'), { recursive: true });
const images = [...article.matchAll(/<img\b[^>]*\bsrc="\.\/(assets\/[\w.-]+)"/g)];
for (const [, path] of images) await copyFile(file(path), file('dist/' + path));
await copyFile(file('assets/profile-site.css'), file('dist/profile.css'));
const output = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Aditya Pratap Vishwakarma's Java and PHP projects, live demos, and engineering background.">
<title>Aditya Pratap Vishwakarma · Developer profile</title><link rel="stylesheet" href="/profile.css"></head>
<body><main>${article}<footer><a href="https://github.com/AdityaGit8009">View GitHub profile</a></footer></main></body></html>\n`;
await writeFile(file('dist/index.html'), output);
console.log(`Rendered the profile and copied ${images.length} referenced images.`);
