import test from 'node:test';
import assert from 'node:assert/strict';
import {journalIndexPosts} from '../src/lib/journal-index-posts.ts';
import {readingMinutes} from '../src/content/journal-display.ts';
test('index payload preserves complete search bodies, translations and reading times without article ASTs',()=>{
 const content=[{type:'paragraph',text:'A searchable word at the end of the body.'}];
 const post={slug:'article',title:'Article',summary:'Summary',status:'published',date:'2026-12-07',category:'branding',content,markdownTree:{type:'root',children:[{type:'paragraph'}]},translations:{en:{title:'English',summary:'Summary',content,markdownTree:{type:'root'}}}};
 const [result]=journalIndexPosts([post]);
 assert.equal(result.content,content);
 assert.equal(result.translations.en.content,content);
 assert.equal(readingMinutes(result),readingMinutes(post));
 assert.ok(!JSON.stringify(result).includes('markdownTree'));
 assert.ok(post.markdownTree && post.translations.en.markdownTree);
});
