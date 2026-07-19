// One-off icon rasterizer. Run with: node scripts/gen-icons.mjs
// Requires sharp (installed transiently). Outputs PNGs to /public.
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

const gradient = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#22d3ee"/>
    </linearGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#131a22"/>
      <stop offset="100%" stop-color="#0b0f14"/>
    </linearGradient>
  </defs>`

const dumbbell = `
  <g fill="url(#g)">
    <rect x="92" y="176" width="42" height="160" rx="18"/>
    <rect x="144" y="200" width="32" height="112" rx="12"/>
    <rect x="176" y="241" width="160" height="30" rx="15"/>
    <rect x="336" y="200" width="32" height="112" rx="12"/>
    <rect x="378" y="176" width="42" height="160" rx="18"/>
  </g>`

const rounded = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${gradient}
  <rect width="512" height="512" rx="${rx}" fill="url(#bg)"/>
  ${dumbbell}
</svg>`

async function render(svg, size, out) {
  const png = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()
  await writeFile(new URL(`../public/${out}`, import.meta.url), png)
  console.log('wrote', out, size)
}

await render(rounded(112), 192, 'pwa-192.png')
await render(rounded(112), 512, 'pwa-512.png')
await render(rounded(0), 512, 'pwa-512-maskable.png')
await render(rounded(0), 180, 'apple-touch-icon.png')
console.log('done')
