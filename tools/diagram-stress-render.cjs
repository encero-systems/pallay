// Development-only raster inspection. Diagram text is outlined by the QA tool.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const output = path.resolve(process.argv[2] || 'examples/diagram-lab/target/stress-review');
  const receipt = JSON.parse(fs.readFileSync(path.join(output, 'results.json'), 'utf8'));
  for (const item of receipt.cases.filter(item => item.rendered)) {
    await sharp(path.join(output, item.id + '-raster-input.svg')).png().toFile(path.join(output, item.id + '.png'));
  }
  const chosen = ['stress-fan-small', 'stress-fan-limit', 'stress-mesh', 'stress-loops', 'stress-boundaries', 'stress-typography', 'stress-sequence-wide', 'stress-sequence-nested', 'stress-state-loops'];
  const layers = [];
  for (let i = 0; i < chosen.length; i++) {
    const item = receipt.cases.find(item => item.id === chosen[i]);
    const x = i % 3 * 620;
    const y = Math.floor(i / 3) * 390;
    const title = (item.passed ? 'CHECKED: ' : 'FINDING: ') + item.id.replace('stress-', '');
    layers.push({ input: Buffer.from(`<svg width="600" height="48"><rect width="600" height="48" fill="white"/><text x="14" y="29" font-family="Pallay Sans" font-size="18" fill="#263744">${title}</text></svg>`), left: x + 10, top: y + 10 });
    if (item.rendered) {
      const input = await sharp(path.join(output, item.id + '.png')).resize(590, 310, {fit: 'inside', withoutEnlargement: true}).png().toBuffer();
      layers.push({input, left: x + 15, top: y + 64});
    } else {
      layers.push({input: Buffer.from('<svg width="590" height="180"><rect width="590" height="180" fill="#fff4f0"/><text x="16" y="48" font-family="Pallay Sans" font-size="18" fill="#813f36">No clear route and label space.</text><text x="16" y="80" font-family="Pallay Sans" font-size="16" fill="#813f36">No partial diagram emitted.</text></svg>'), left: x+15, top: y+64});
    }
  }
  await sharp({create: {width: 1860, height: 1170, channels: 3, background: '#e5eaee'}}).composite(layers).png().toFile(path.join(output, 'contact-sheet.png'));
  console.log('Rasterized all rendered probes; contact sheet written. Use SVG for native-size inspection.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
