// Builds tools/nutrition-playground/index.html: the src/nutrition modules (types stripped) + the playground UI.
// Run: node tools/nutrition-playground/build.cjs
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '../../src/nutrition/');
let lib = '';
for (const f of ['foods', 'medications', 'rules', 'engine', 'plan']) {
  const js = ts.transpileModule(fs.readFileSync(src + f + '.ts', 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText;
  lib += '// ---- ' + f + '.ts\n' + js.replace(/^import[^;]*;\s*$/gm, '').replace(/^export \{\s*\};?\s*$/gm, '').replace(/^export /gm, '') + '\n';
}
const body = fs.readFileSync(path.join(__dirname, 'body.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), body.replace('/*LIB*/', () => lib).replace('/*APP*/', () => app));
console.log('wrote tools/nutrition-playground/index.html');
