import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as jsxRuntime from 'react/jsx-runtime';

function load(file, imports) {
  const module = {exports: {}};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  }}).outputText;
  vm.runInNewContext(code, {module, exports: module.exports, require: name => {
    if (name in imports) return imports[name];
    throw new Error(`Unexpected import: ${name}`);
  }});
  return module.exports;
}

const display = load('src/content/journal-display.ts', {});
const journal = load('src/content/journal.ts', {'./journal-generated.json': [], './journal-display': display});
const copy = load('src/content/journal-i18n.ts', {'./journal-display': display});
const taxonomy = load('src/content/journal-taxonomy.ts', {});
function render(posts, locale = 'pt') {
  const {JournalIndex} = load('src/components/journal-index.tsx', {
    react: React, 'react/jsx-runtime': jsxRuntime,
    'next/image': () => null,
    '@/lib/journal-cover-url': {journalCoverUrl: value => value},
    './journal-image': {JournalImage: () => null},
    '@/i18n/use-translation': {useSiteTranslation: () => ({
      i18nText: value => value, i18nHref: path => locale === 'en' ? `/en${path}` : path,
    })},
    '@/content/journal-i18n': copy, '@/content/journal': journal,
    '@/content/journal-display': display,
    '@/content/journal-taxonomy': taxonomy,
    '@/lib/analytics': {trackEvent: () => {}},
    './journal-preferences': {useJournalPreferences: () => ({locale, query: '', setQuery: () => {}})},
    './newsletter': {Newsletter: () => null}, './fortune-cookie': {FortuneCookie: () => null},
  });
  return renderToStaticMarkup(React.createElement(JournalIndex, {posts}));
}
const posts = Array.from({length: 9}, (_, index) => ({
  slug: `article-${index}`, title: `Artigo ${index}`, summary: 'Resumo público',
  date: '2026-11-01', status: 'published', category: 'processo', content: [],
  translations: {en: {title: `Article ${index}`, summary: 'Public summary', content: []}},
}));

for (const locale of ['pt', 'en']) {
  test(`all public articles remain linked in the initial HTML beyond the first page (${locale})`, () => {
    const html = render([...posts, {...posts[0], slug: 'demo', demo: true}, {...posts[0], slug: 'private', status: 'draft'}], locale);
    // Googlebot does not click pagination buttons. Inspect the actual server HTML.
    const archive = html.match(/<nav class="journal-complete-archive[\s\S]*?<\/nav>/)?.[0];
    assert.ok(archive, 'complete archive must be present before hydration');
    for (const post of posts) assert.ok(archive.includes(`href="${locale === 'en' ? '/en' : ''}/blog/${post.slug}"`), post.slug);
    assert.ok(!archive.includes('/blog/demo') && !archive.includes('/blog/private'));
    assert.ok(!html.includes('/blog/private'));
    assert.equal((html.match(/<article class="journal-editorial-card /g) || []).length, 6, 'keep the visual page size');
  });
}

test('small archives retain their existing layout', () => {
  assert.ok(!render(posts.slice(0, 5)).includes('journal-complete-archive'));
});
