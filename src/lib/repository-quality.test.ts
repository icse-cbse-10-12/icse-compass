import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const root = process.cwd();
function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
function sourceFiles(directory: string): string[] {
  return walk(resolve(root, directory)).filter((path) => /\.(?:svelte|ts|js|mjs)$/.test(path));
}
describe('repository quality guardrails', () => {
  it('keeps alternative text on every rendered image', () => {
    const routeFiles = sourceFiles('src/routes').filter((path) => path.endsWith('.svelte'));
    const missingAlt = routeFiles.flatMap((path) => {
      const tags = readFileSync(path, 'utf8').match(/<img\b[^>]*>/gs) ?? [];
      return tags.filter((tag) => !/\balt\s*=/.test(tag)).map(() => path);
    });
    expect(missingAlt).toEqual([]);
  });
  it('contains no accidental console logging or debugger statements in runtime source', () => {
    const runtimeFiles = [...sourceFiles('src'), ...sourceFiles('scripts')].filter((path) => !/\.test\.(?:ts|js|mjs)$/.test(path));
    const consoleLog = new RegExp('\\bconsole\\s*\\.\\s*' + 'log\\s*\\(');
    const debuggerStatement = /\bdebugger\s*;?/;
    const violations = runtimeFiles.flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      return consoleLog.test(source) || debuggerStatement.test(source) ? [path] : [];
    });
    expect(violations).toEqual([]);
  });
  it('keeps the sitemap and robots policy aligned with public pages', () => {
    const sitemap = readFileSync(resolve(root, 'static/sitemap.xml'), 'utf8');
    const robots = readFileSync(resolve(root, 'static/robots.txt'), 'utf8');
    for (const route of ['/', '/materials/', '/creators/', '/school-papers/', '/syllabus/', '/chapter-player/', '/privacy/']) {
      expect(sitemap).toContain(`https://icse-cbse-10-12.github.io/icse-compass${route}`);
    }
    expect(robots).toContain('Sitemap: https://icse-cbse-10-12.github.io/icse-compass/sitemap.xml');
    expect(robots).toContain('Disallow: /icse-compass/saved/');
  });
  it('keeps social preview and app icons lightweight and discoverable', () => {
    const layoutSource = readFileSync(resolve(root, 'src/routes/+layout.svelte'), 'utf8');
    expect(layoutSource).toContain('og-compass.png');
    expect(layoutSource).toContain('og:image:alt');
    expect(layoutSource).toContain('favicon.svg');
    expect(statSync(resolve(root, 'static/og-compass.png')).size).toBeLessThan(100_000);
    expect(statSync(resolve(root, 'static/favicon.svg')).size).toBeLessThan(10_000);
    expect(statSync(resolve(root, 'static/apple-touch-icon.png')).size).toBeLessThan(20_000);
  });
  it('ships a branded non-indexable error view and keyboard focus coverage', () => {
    const errorPage = readFileSync(resolve(root, 'src/routes/+error.svelte'), 'utf8');
    const accessibility = readFileSync(resolve(root, 'src/accessibility.css'), 'utf8');
    expect(errorPage).toContain('This page is off the map.');
    expect(errorPage).toContain('noindex, nofollow');
    expect(errorPage).toContain("siteBase + '/'");
    expect(accessibility).toContain('textarea');
    expect(accessibility).toContain(':focus-visible');
  });
  it('requests responsive compressed homepage subject imagery', () => {
    const homepage = readFileSync(resolve(root, 'src/routes/+page.svelte'), 'utf8');
    expect(homepage).toContain('fit=crop&w=720&q=72');
  });
});
