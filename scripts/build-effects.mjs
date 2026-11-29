import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {eyeWavePreset} from '../src/effects/eye-wave-preset.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const result = await build({
  absWorkingDir:root,
  entryPoints:['src/effects/index.mjs'],
  outfile:'assets/effects.js',
  bundle:true,
  minify:true,
  format:'iife',
  target:['es2020'],
  metafile:true,
  legalComments:'none',
  banner:{js:'/*! Bencho Watcher, thinking-orbs, Distortion Waves & Ashima webgl-noise (MIT). See ../THIRD_PARTY_NOTICES.txt. */'},
  plugins:[{
    name:'precompute-eye-wave',
    setup(builder) {
      builder.onLoad({filter:/[\\/]eye-wave-preset\.mjs$/}, () => ({
        contents:`export const eyeWavePreset = ${JSON.stringify(eyeWavePreset)};`
      }));
    }
  }],
  write:!process.argv.includes('--check')
});
if (Object.keys(result.metafile.inputs).some(input => /node_modules\/react(?:-dom)?\//.test(input))) {
  throw new Error('The static effects bundle must not contain React.');
}
if (process.argv.includes('--check')) {
  const {readFileSync} = await import('node:fs');
  const actual = readFileSync(new URL('../assets/effects.js', import.meta.url));
  const expected = result.outputFiles[0].text;
  if (actual.toString('utf8').replaceAll('\r\n', '\n') !== expected) throw new Error('Run npm run build:effects to update the checked-in bundle.');
  console.log(`Effects bundle verified: ${actual.length} bytes, ${gzipSync(actual).length} bytes gzip, no React runtime.`);
}
