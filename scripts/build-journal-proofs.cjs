const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createCanvas, loadImage} = require('@napi-rs/canvas');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const {works,journalArt: art} = vm.runInNewContext(
  read('assets/portfolio-data.js') + '\n' + read('assets/pages/aigc.js') + '\n;({works,journalArt})', {window:{}}
);
const byId = new Map(works.map(w => [w.id,w]));
const refs = [...Object.values(art.contents), ...Object.values(art.plates).flat(), art.editor, art.brief,
  ...art.proofs, art.final, ...byId.get(art.archiveId).images.map((_,i) => [art.archiveId,i])];

async function build() {
  const files = new Map(refs.map(ref => [art.proof(ref),ref]));
  for (const [file,[id,i]] of files) {
    const source = await loadImage(path.join(root,decodeURIComponent(byId.get(id).images[i])));
    const width = Math.min(768,source.width), height = Math.round(width * source.height / source.width);
    const canvas = createCanvas(width,height), ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source,0,0,width,height);
    const dest = path.join(root,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,await canvas.encode('webp',90));
  }
  console.log('Built ' + files.size + ' journal proofs from the uncropped originals.');
}

build().catch(error => { console.error(error); process.exitCode = 1; });
