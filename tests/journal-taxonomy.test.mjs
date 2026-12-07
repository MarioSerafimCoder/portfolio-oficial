import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
import vm from 'node:vm';
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/content/journal-taxonomy.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module,exports:module.exports});
const {categoryIsIndexable}=module.exports;
const article=(slug,changes={})=>({slug,status:'published',category:'branding',...changes});
test('a category becomes eligible as distinct public articles are published, separately per language',()=>{
 const posts=[article('one'),article('two')];
 assert.equal(categoryIsIndexable(posts,'branding'),false);
 posts.push(article('three'));
 assert.equal(categoryIsIndexable(posts,'branding'),true);
 assert.equal(categoryIsIndexable(posts,'branding','en'),false);
 for(const post of posts)post.translations={en:{title:post.slug}};
 assert.equal(categoryIsIndexable(posts,'branding','en'),true);
});
test('drafts, demos, other categories and duplicate slugs never satisfy the readiness guard',()=>{
 assert.equal(categoryIsIndexable([article('one'),article('one'),article('draft',{status:'draft'}),article('demo',{demo:true}),article('other',{category:'tecnologia'})],'branding'),false);
});
