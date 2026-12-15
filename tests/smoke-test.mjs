import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('style.css', 'utf8');
const js = readFileSync('game.js', 'utf8');
const workflow = readFileSync('.github/workflows/pages.yml', 'utf8');

for (const id of ['game', 'overlay', 'hud', 'upgrade-panel', 'start-btn', 'endless-btn', 'touch-controls']) {
  assert.ok(html.includes(`id="${id}"`), `Missing required UI element: ${id}`);
}
assert.ok(html.includes('style.css'), 'Stylesheet is not linked');
assert.ok(html.includes('game.js'), 'Game script is not linked');
assert.ok(css.includes('#game-stage'), 'Game stage styles are missing');
for (const feature of ['DARK CITY', 'ROBOT FACTORY', 'UNDERGROUND LAB', 'NUCLEAR ZONE', 'NEXUS TOWER']) {
  assert.ok(js.includes(feature), `Missing campaign chapter: ${feature}`);
}
assert.ok(js.includes('function gameOver()'), 'Hardcore game-over flow is missing');
assert.ok(js.includes('function pauseForUpgrade()'), 'Level-up upgrade flow is missing');
assert.ok(js.includes("chapters.slice(0,state.chapter+1).reduce((total,chapter)=>total+chapter.goal,0)"), 'Campaign boss thresholds must accumulate chapter goals');
assert.ok(js.includes('pickups.push({x:e.x,y:e.y,value:22'), 'Enemies must drop collectible XP');
assert.ok(js.includes('if(state.shield>0){state.shield--'), 'Shield upgrade must block damage');
assert.ok(js.includes('state.nextBossAt=60'), 'New runs must reset the endless boss timer');
assert.ok(workflow.includes('actions/deploy-pages'), 'Pages deploy action is missing');

console.log('ZEVRON smoke tests passed.');
