import fs from 'node:fs';
import assert from 'node:assert/strict';

const sitemap=fs.readFileSync('out/sitemap.xml','utf8');
const home=fs.readFileSync('out/index.html','utf8');
const origin='https://marioserafim.com.br';
const approved=/commercialSeoApproved\s*=\s*true/.test(fs.readFileSync('src/content/commercial-services.ts','utf8'));
const titles={
 'identidade-visual':'Identidade visual para empresas | Mário Serafim',
 'design-editorial':'Design editorial, catálogos e apresentações | Mário Serafim',
};
for(const [slug,title] of Object.entries(titles)){
 const path=`/servicos/${slug}`,html=fs.readFileSync(`out${path}.html`,'utf8');
 assert.ok(html.includes(`<title>${title}</title>`));
 assert.ok(html.includes(`rel="canonical" href="${origin+path}"`));
 assert.ok(html.includes(`name="robots" content="${approved?'index':'noindex'}, follow"`));
 assert.equal(sitemap.includes(`<loc>${origin+path}</loc>`),approved);
 assert.ok(!html.includes('hrefLang="en"'));
 assert.equal([...html.matchAll(/<h1\b/g)].length,1);
 assert.ok(home.includes(`href="${path}"`));
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1]));
 for(const type of ['Person','WebPage','Service','BreadcrumbList'])assert.ok(schemas.some(s=>s['@type']===type));
 assert.equal(schemas.find(s=>s['@type']==='Service').provider['@id'],`${origin}/#person`);
 assert.ok(html.includes('Estudo conceitual'));
}
assert.ok(!fs.existsSync('out/servicos/direcao-de-arte.html'));
assert.ok(!sitemap.includes('/servicos/direcao-de-arte'));
assert.ok(home.includes('<title>Diretor de arte e designer gráfico em Fortaleza | Mário Serafim</title>'));
assert.ok(fs.readFileSync('out/en.html','utf8').includes('<title>Art director and graphic designer in Fortaleza | Mário Serafim</title>'));
console.log(JSON.stringify({commercial_pages:2,approved,checks:['exact titles','one H1','canonical','robots follows approval','sitemap follows approval','no incomplete hreflang','initial HTML links','Person/WebPage/Service/BreadcrumbList','concept labels','P2 absent','English home preserved'],failures:[]},null,2));
