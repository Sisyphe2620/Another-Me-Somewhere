const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

const prefix = '/Another-Me-Somewhere';
const entry = 'sticker-lab-02.html';
const cdn = 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const [rootArg, threeFile, output, compareWith] = process.argv.slice(2);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

async function serve(root, request, response) {
  const url = new URL(request.url, 'http://localhost');
  const relative = url.pathname.replace(/^\/Another-Me-Somewhere(?=\/)/, '').slice(1);
  const file = path.resolve(root, relative || 'index.html');
  try {
    if (!file.startsWith(root + path.sep)) throw new Error('Invalid path');
    const contents = await fs.readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    response.end(contents);
  } catch {
    response.writeHead(404).end();
  }
}

function installFrameClock() {
  const RealDate = Date;
  window.Date = class extends RealDate {
    constructor(...args) {
      super(...(args.length ? args : ['2026-11-30T18:45:00Z']));
    }
    static now() { return new Date().getTime(); }
  };
  let now = 100;
  let key = 0;
  const frames = new Map();
  performance.now = () => now;
  window.requestAnimationFrame = callback => {
    frames.set(++key, callback);
    return key;
  };
  window.cancelAnimationFrame = id => frames.delete(id);
  window.advanceFrames = duration => {
    const end = now + duration;
    while (now < end) {
      now = Math.min(end, now + 50);
      for (const [id, callback] of [...frames]) {
        if (frames.delete(id)) callback(now);
      }
    }
  };
}

const advance = (page, ms) => page.evaluate(ms => advanceFrames(ms), ms);
const progress = page => page.locator('#slider').inputValue().then(Number);

async function setup(browser, url, threeSource, mode, options = {}) {
  const { cover404, touch, reduced } = options;
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : reduced ? { width: 768, height: 540 } : { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    timezoneId: 'UTC',
    locale: 'en-US',
    hasTouch: Boolean(touch),
    isMobile: Boolean(touch),
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  const errors = [];
  const assets = new Set();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text());
  });
  page.on('requestfailed', request => {
    if (!(request.url() === cdn && mode === 'css')) errors.push('Failed request ' + request.url());
  });
  page.on('response', response => {
    const pathname = new URL(response.url()).pathname;
    if (response.status() >= 400 && !(cover404 && response.status() === 404 && pathname.endsWith('/assets/journal/cover.webp'))) {
      errors.push(response.status() + ' ' + pathname);
    }
    if (response.ok() && pathname.includes('/assets/')) assets.add(pathname);
  });
  await page.addInitScript(installFrameClock);
  await page.route(cdn, route => mode === 'css' ? route.abort() : route.fulfill({
    body: threeSource,
    contentType: 'text/javascript',
    headers: { 'Access-Control-Allow-Origin': '*' },
  }));
  if (cover404) await page.route('**/assets/journal/cover.webp', route => route.fulfill({ status: 404 }));
  assert.equal((await page.goto(url)).status(), 200);

  const isWebGL = mode === 'webgl' && !cover404;
  await page.waitForFunction(isWebGL => document.getElementById('mode').textContent === (
    isWebGL ? 'Three.js + CSS 3D' : 'CSS 3D 备用模式 · 3D 模块未加载'
  ), isWebGL, { polling: 50, timeout: 30000 });
  assert.equal(await page.locator('#threehost canvas').isVisible(), isWebGL);
  assert.equal(await page.locator('#csshost').isVisible(), !isWebGL);
  assert.equal(await page.locator(isWebGL ? '.chapter-access button' : '.chapter-bookmarks button').count(), 6);
  assert.equal(await page.locator('#stage img').count(), 14);
  await page.locator('#stage img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  assert.equal(assets.size, cover404 ? 15 : 16, [...assets].join('\n'));

  return {
    page,
    async done() {
      assert.deepEqual(errors, []);
      await page.close();
    },
  };
}

async function bookmarkPoint(page, mode, chapter) {
  const point = await page.evaluate(({ mode, chapter }) => {
    if (mode === 'css') {
      const button = document.querySelector('.chapter-bookmarks [data-chapter="' + chapter + '"]');
      const rect = button.getBoundingClientRect();
      for (let y = rect.top + rect.height * .6; y >= rect.top; y -= 1) {
        for (let x = rect.left + 1; x < rect.right; x += 1) {
          if (document.elementFromPoint(x, y) === button) return { x, y };
        }
      }
    } else {
      // Ask the existing raycaster for a point, then exercise the real pointer handlers.
      const rect = document.querySelector('#threehost canvas').getBoundingClientRect();
      const step = Math.max(1, Math.round(rect.width / 300));
      for (let y = rect.bottom - step; y >= rect.top + rect.height / 2; y -= step) {
        for (let x = rect.left + step; x < rect.right; x += step) {
          if (three.pick(x, y) === chapter) return { x, y };
        }
      }
    }
    return null;
  }, { mode, chapter });
  assert.ok(point, mode + ' chapter ' + chapter + ' has a pointer hit');
  return point;
}

async function assertChapter(page, chapter) {
  const current = page.locator('.chapter-bookmarks [aria-current="true"]');
  assert.equal(await current.getAttribute('data-chapter'), String(chapter));
  const pages = await page.locator('.pageNum').allTextContents();
  const number = value => String(value).padStart(2, '0');
  assert.deepEqual(pages, [number(chapter * 2), number(chapter * 2 - 1)]);
}

async function clickBookmark(page, mode, chapter, touch = false) {
  const { x, y } = await bookmarkPoint(page, mode, chapter);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function remember(page, name) {
  const screenshot = await page.screenshot({ path: path.join(output, name + '.png') });
  if (!compareWith) return;
  const before = PNG.sync.read(await fs.readFile(path.join(compareWith, name + '.png')));
  const after = PNG.sync.read(screenshot);
  assert.deepEqual([after.width, after.height], [before.width, before.height]);
  const version = await page.locator('.footnote').boundingBox();
  const shadow = 4;
  let footerPixels = 0;
  let roundingPixels = 0;
  let unexpectedPixels = 0;
  for (let y = 0; y < after.height; y++) {
    for (let x = 0; x < after.width; x++) {
      const i = (y * after.width + x) * 4;
      if (before.data.readUInt32LE(i) === after.data.readUInt32LE(i)) continue;
      if (x >= Math.floor(version.x) - shadow && x < Math.ceil(version.x + version.width) + shadow &&
          y >= Math.floor(version.y) - shadow && y < Math.ceil(version.y + version.height) + shadow) {
        footerPixels++;
        continue;
      }
      const delta = Math.max(...[0, 1, 2, 3].map(channel => Math.abs(before.data[i + channel] - after.data[i + channel])));
      if (delta <= 2) roundingPixels++;
      else unexpectedPixels++;
    }
  }
  assert.equal(unexpectedPixels, 0, name + ' unexpected differing pixels');
  // Same-build Chromium screenshots also showed scattered 1–2 level differences.
  assert.ok(roundingPixels <= after.width * after.height * .00025, name + ' has too many rounding pixels: ' + roundingPixels);
  console.log(name + ': ' + footerPixels + ' version pixels, ' + roundingPixels + ' other pixels within 2/255');
}

const motion = page => page.evaluate(() => ({
  ...trainMotion.getState(),
  positions: ['#far', '#near', '#tunnel', '.spinwheel', '.drive-rod'].map(selector => document.querySelector(selector).style.transform),
  steam: [...document.querySelectorAll('#steam-particles use')].filter(particle => particle.style.display !== 'none')
    .map(particle => [particle.getAttribute('href'), particle.getAttribute('transform')]),
}));

async function exerciseDesktop(browser, url, threeSource, mode) {
  const { page, done } = await setup(browser, url, threeSource, mode);
  await advance(page, 900);
  await remember(page, mode + '-closed');
  await page.locator('#toggle').click();
  await advance(page, 1300);
  assert.equal(await progress(page), 50);
  await remember(page, mode + '-half-open');
  await advance(page, 1300);
  assert.equal(await progress(page), 100);
  await page.locator('#toggle').click();
  await advance(page, 2200);
  assert.equal(await progress(page), 0);

  await clickBookmark(page, mode, 3);
  await assertChapter(page, 3);
  await advance(page, 2600);
  for (const chapter of [1, 2, 4, 5, 6]) {
    await clickBookmark(page, mode, chapter);
    assert.equal(await page.locator('#toggle').isDisabled(), true);
    if (chapter === 4) {
      await advance(page, 700);
      await remember(page, mode + '-turning');
    }
    await advance(page, 1450);
    await assertChapter(page, chapter);
    assert.equal(await page.locator('#toggle').isEnabled(), true);
  }

  await page.mouse.move(661, 365);
  await page.mouse.down();
  await page.mouse.move(721, 400, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await page.locator('#cssbook').evaluate(book => book.style.getPropertyValue('--roll')), '-2deg');
  await clickBookmark(page, mode, 4);
  await advance(page, 1450);
  await assertChapter(page, 4);
  await remember(page, mode + '-rotated');
  await page.locator('#reset').click();
  assert.equal(await page.locator('#cssbook').evaluate(book => book.style.getPropertyValue('--roll')), '-2deg');

  const keyboard = page.locator((mode === 'css' ? '.chapter-bookmarks' : '.chapter-access') + ' [data-chapter="2"]');
  await page.keyboard.press('Tab');
  await keyboard.focus();
  assert.equal(await keyboard.evaluate(button => button.matches(':focus-visible')), true);
  await page.keyboard.press('Enter');
  await advance(page, 1450);
  await assertChapter(page, 2);

  const pause = page.locator('#pause');
  const running = await motion(page);
  await pause.click();
  assert.equal((await motion(page)).dist, running.dist);
  await advance(page, 1200);
  const braking = await motion(page);
  assert.equal(braking.phase, 'braking');
  assert.ok(braking.speed > 0 && braking.speed < running.speed && braking.dist > running.dist);
  await advance(page, 5500);
  const stopped = await motion(page);
  assert.equal(stopped.phase, 'stopped');
  assert.equal(stopped.speed, 0);
  assert.equal(await pause.getAttribute('aria-pressed'), 'true');
  await advance(page, 800);
  assert.deepEqual(await motion(page), stopped);
  await pause.click();
  assert.equal((await motion(page)).dist, stopped.dist);
  await advance(page, 250);
  const startup = await motion(page);
  assert.ok(startup.steam.some(([href, transform]) => href === '#steam-cloud' && transform));
  assert.equal(startup.dist, stopped.dist, 'startup holds position for the initial steam burst');
  await advance(page, 850);
  const moving = await motion(page);
  assert.equal(moving.phase, 'starting');
  assert.ok(moving.dist > stopped.dist && moving.speed > 0 && moving.speed < 1);
  moving.positions.forEach((value, index) => assert.notEqual(value, stopped.positions[index]));
  await remember(page, mode + '-train-starting');
  await advance(page, 4400);
  assert.equal((await motion(page)).phase, 'running');

  if (mode === 'webgl') {
    assert.equal(await page.locator('#threehost canvas').evaluate(canvas => {
      const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
      const extension = context?.getExtension('WEBGL_lose_context');
      extension?.loseContext();
      return Boolean(extension);
    }), true);
    await page.waitForFunction(() => document.getElementById('mode').textContent === 'CSS 3D 备用模式', null, { polling: 50 });
    assert.equal(await progress(page), 100);
    await assertChapter(page, 2);
    await clickBookmark(page, 'css', 3);
    await advance(page, 1450);
    await assertChapter(page, 3);
  }
  await done();
  console.log(mode + ': desktop, six pointer hits, keyboard, train and assets passed');
}

async function exerciseVariants(browser, origin, threeSource) {
  for (const mode of ['webgl', 'css']) {
    const { page, done } = await setup(browser, origin + prefix + '/' + entry, threeSource, mode, { touch: true });
    await clickBookmark(page, mode, 3, true);
    await advance(page, 2600);
    await assertChapter(page, 3);
    assert.equal(await progress(page), 100);
    await done();
  }
  const { page, done } = await setup(browser, origin + '/' + entry, threeSource, 'css', { reduced: true });
  await page.locator('#slider').fill('100');
  assert.equal(await progress(page), 100);
  await clickBookmark(page, 'css', 2);
  await advance(page, 120);
  await assertChapter(page, 2);
  assert.equal(await page.locator('#toggle').isEnabled(), true);
  assert.equal((await motion(page)).particles, 0);
  await done();

  const cover = await setup(browser, origin + prefix + '/' + entry, threeSource, 'webgl', { cover404: true });
  await clickBookmark(cover.page, 'css', 4);
  await advance(cover.page, 2600);
  await assertChapter(cover.page, 4);
  await cover.done();

  for (const file of ['index.html', 'journal-3d-preview.html', 'sticker-popup-test.html']) {
    const legacy = await browser.newPage();
    const errors = [];
    legacy.on('pageerror', error => errors.push(error.message));
    legacy.on('response', response => {
      if (!response.ok() && response.url().startsWith(origin) &&
          !(file === 'index.html' && response.status() === 404 && response.url().endsWith('/bedroom-v05.webp'))) {
        errors.push(response.status() + ' ' + response.url());
      }
    });
    await legacy.route('https://cdn.jsdelivr.net/**', route => route.abort());
    assert.equal((await legacy.goto(origin + prefix + '/' + file)).status(), 200);
    assert.ok(await legacy.title());
    assert.deepEqual(errors, []);
    await legacy.close();
  }
  console.log('Portrait touch in both modes, root path, reduced motion, cover 404 and three legacy entries passed');
}

async function main() {
  assert.ok(rootArg && threeFile && output, 'Usage: node tests/core-004.cjs SITE_DIR THREE_FILE SCREENSHOTS [BASELINE_SCREENSHOTS]');
  const threeSource = await fs.readFile(threeFile);
  assert.equal(createHash('sha256').update(threeSource).digest('hex'), '76dea8151bc9352aef3528b4262e249b2604f62543828328db978d060d61a495');
  await fs.mkdir(output, { recursive: true });
  const root = path.resolve(rootArg);
  const server = http.createServer((request, response) => serve(root, request, response));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-rasterization'],
    });
    console.log('Chromium ' + browser.version() + ', Playwright ' + require('playwright/package.json').version);
    const origin = 'http://127.0.0.1:' + server.address().port;
    for (const mode of ['webgl', 'css']) {
      await exerciseDesktop(browser, origin + prefix + '/' + entry, threeSource, mode);
    }
    await exerciseVariants(browser, origin, threeSource);
  } finally {
    await browser?.close();
    server.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
