const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const ts=require('typescript');
function registry(file) {
 const result={};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
 new Function('exports',code)(result);
 return result;
}
const {services,solutions,caseProfiles,resources}=registry('src/app/site-content.ts');
function casePath(name){return '/casos/'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')}
const entries = [
  ['inicio', 'Sistemas digitales para empresas', 'WIS Agency'],
  ['soluciones', 'Soluciones digitales para empresas', 'Soluciones'],
  ['casos', 'Proyectos de WIS', 'Casos de clientes'],
  ['recursos', 'Guías de automatización para empresas', 'Recursos'],
  ...services.map(item => ['servicios--' + item.slug, item.keyword, 'Servicios']),
  ...solutions.map(item => ['soluciones--' + item.slug, item.title, 'Soluciones']),
  ...resources.map(item => ['recursos--' + item.slug, item.title, 'Guías prácticas']),
  ...caseProfiles.map(item => ['casos--' + casePath(item.name).split('/')[2], item.label + ' para ' + item.name, 'Casos de clientes']),
];

(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
 const page=await browser.newPage({viewport:{width:1200,height:630}});
 const dir='public/social';fs.mkdirSync(dir,{recursive:true});
 const logo=fs.readFileSync('public/logo-transparent.png').toString('base64');
 await page.setContent('<style>*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 95% 8%,#463b25,#101410 62%);color:#f3efe6;padding:55px 70px;font-family:Arial,sans-serif}header{display:flex;align-items:center;justify-content:space-between;color:#dfb963;font-size:24px}img{width:110px;height:82px;object-fit:contain}h1{margin:65px 0 0;max-width:1060px;font:64px/1.06 Georgia,serif}footer{position:absolute;bottom:52px;font-size:22px}</style><header><img src="data:image/png;base64,'+logo+'"><span></span></header><h1></h1><footer>WIS Agency · Argentina y LATAM</footer>');
 for(const [key,title,label] of entries){
 await page.evaluate(([title,label])=>{document.querySelector('h1').textContent=title;document.querySelector('header span').textContent=label},[title,label]);
 await page.screenshot({path:path.join(dir,key+'.png')});
 }
 console.log(entries.length+' PNG generated');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
