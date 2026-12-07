import test from 'node:test';
import assert from 'node:assert/strict';
import imageLoader from '../src/lib/image-loader.ts';
test('both local image libraries use build-time responsive variants; SVG and remote URLs stay intact',()=>{
 for(const namespace of ['media','images'])assert.equal(imageLoader({src:`/${namespace}/sample.webp`,width:320}),`/${namespace}/responsive/sample.webp/320.webp`);
 for(const src of ['/media/perception-ribbon.svg','/images/responsive/sample.webp/320.webp','https://example.com/photo.webp','/images/../private.webp'])assert.equal(imageLoader({src,width:320}),src);
});
