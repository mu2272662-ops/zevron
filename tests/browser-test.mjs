import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const root = process.cwd();
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    assert.ok(file.startsWith(root + sep), 'Invalid static path');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});
await new Promise(resolveListen => server.listen(4173, '127.0.0.1', resolveListen));

const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
  assert.equal(await desktop.title(), 'ZEVRON: Shadow Protocol');
  assert.ok(await desktop.locator('#game').evaluate(canvas => canvas.width > 0 && canvas.height > 0), 'Desktop canvas did not initialize');
  await desktop.locator('#start-btn').click();
  await desktop.locator('#hud').waitFor({ state: 'visible' });
  assert.equal(await desktop.locator('#mission-name').textContent(), 'DARK CITY');
  await desktop.keyboard.down('d');
  await desktop.waitForTimeout(600);
  await desktop.keyboard.up('d');
  await desktop.waitForTimeout(25000);
  assert.ok(await desktop.locator('#menu-copy').textContent().then(t => t.includes('SIGNAL LOST')), 'Hardcore run did not reach game-over state');
  await desktop.locator('#endless-btn').click();
  await desktop.locator('#hud').waitFor({ state: 'visible' });
  assert.ok((await desktop.locator('#chapter-label').textContent()).includes('ENDLESS'), 'Endless mode did not start');
  assert.ok(errors.length === 0, 'Desktop runtime errors: ' + errors.join(' | '));

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
  await mobile.locator('#start-btn').click();
  await mobile.locator('#touch-controls').waitFor({ state: 'visible' });
  assert.ok(await mobile.locator('#joystick').isVisible(), 'Mobile joystick is not visible');
  assert.ok(errors.length === 0, 'Mobile runtime errors: ' + errors.join(' | '));
  console.log('ZEVRON browser tests passed: desktop start/movement/game-over and mobile touch UI.');
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
