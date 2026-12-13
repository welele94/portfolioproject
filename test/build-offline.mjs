import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const images=await fs.readdir('images');
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.gif':'image/gif'};
const assets={};
for(const name of images){const type=mime[path.extname(name).toLowerCase()];if(type)assets[name]='data:'+type+';base64,'+(await fs.readFile(path.join('images',name))).toString('base64');}
const result=await build({entryPoints:['src/campus.js'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',legalComments:'inline',define:{'import.meta.url':'document.baseURI'},plugins:[{name:'offline-assets',setup(b){b.onLoad({filter:/[\\/]src[\\/].*\.js$/},async({path:p})=>{let s=await fs.readFile(p,'utf8');s=s.replace(/new URL\(\s*(['"])(?:\.\.\/|\.\/)?images\/([^'"]+)\1\s*,\s*import\.meta\.url\s*\)\.href/g,(_,q,n)=>'globalThis.__portfolioAsset('+JSON.stringify(n)+')');s=s.replace(/new URL\(\s*(['"])\.\.\/images\/\1\s*\+\s*([^,]+),\s*import\.meta\.url\s*\)\.href/g,(_,q,n)=>'globalThis.__portfolioAsset('+n+')');return {contents:s,loader:'js'};});}}]});
let html=await fs.readFile('index.html','utf8');
const license=await fs.readFile('node_modules/three/LICENSE','utf8');
const bootstrap='globalThis.__portfolioAssets='+JSON.stringify(assets)+';globalThis.__portfolioAsset=function(n){return globalThis.__portfolioAssets[n]||n;};\n'+
`const resolveAsset=u=>typeof u==='string'&&/(?:^|\\/)images\\//.test(u)?globalThis.__portfolioAsset(u.split('/').pop()):u;
const imageSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
Object.defineProperty(HTMLImageElement.prototype,'src',{...imageSrc,set(v){imageSrc.set.call(this,resolveAsset(v));}});
const originalSet=Element.prototype.setAttribute;
Element.prototype.setAttribute=function(n,v){return originalSet.call(this,n,this instanceof HTMLImageElement&&n.toLowerCase()==='src'?resolveAsset(v):v);};\n`;
html=html.replace(/<script type="importmap">[\s\S]*?<\/script>/,'');
const tag=/<script type="module" id="campus-module" src="\.\/src\/campus\.js"><\/script>/;
if(!tag.test(html))throw Error('Campus entry not found');
html=html.replace(tag,()=>'<script id="campus-module">\n'+(bootstrap+result.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')+'\n</script>');
await fs.mkdir('dist',{recursive:true});
await fs.writeFile('dist/index.html',html);
await fs.writeFile('dist/THREE-LICENSE.txt',license);
console.log('Created dist/index.html ('+Buffer.byteLength(html)+' bytes)');
