import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from '@playwright/test';

const roots = { '/my-blog': resolve('../my-blog/dist'), '/totp': resolve('../totp/dist'), '/pg-playground': resolve('../pg-playground/dist'), '': resolve('dist') };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const prefix = Object.keys(roots).find(prefix => path === prefix || path.startsWith(prefix + '/')) ?? '';
    const root = roots[prefix];
    let file = resolve(root, '.' + (path.slice(prefix.length) || '/'));
    if (file !== root && !file.startsWith(root + sep)) throw Error('outside root');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch { response.writeHead(404); response.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox'] } : {}) });
await mkdir('artifacts/site-ui', { recursive: true });
try {
  for (const width of [375, 1280]) for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width, height: 960 }, reducedMotion: 'reduce' });
    await context.addInitScript(theme => localStorage.setItem('neil-homepage:theme', theme), theme);
    for (const path of ['/', '/projects/', '/engineering-notes/', '/my-blog/', '/totp/', '/pg-playground/']) {
      const page = await context.newPage();
      const errors = [];
      const githubRequests = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => { if (new URL(request.url()).hostname === 'api.github.com') githubRequests.push(request.url()); });
      // Avoid live catalog requests in a deterministic local visual check.
      await page.route('**/api.github.com/**', route => route.abort());
      await page.goto(base + path, { waitUntil: 'networkidle' });
      const style = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      assert.equal(style.theme, theme, `${path}: theme`);
      assert.equal(style.overflow, false, `${path} at ${width}px: horizontal overflow`);
      assert.deepEqual(errors, [], `${path}: browser errors`);
      assert.equal(await page.locator('.site-ui-header').count(),1,`${path}: exactly one shared header`);
      assert.equal(await page.locator('.site-ui-footer').count(),1,`${path}: exactly one shared footer`);
      assert.equal(await page.locator('.site-ui-header .site-ui-brand').getAttribute('href'),'/',`${path}: brand link`);
      assert.equal(await page.locator('.site-ui-nav > a[href="/projects/"]').count(),1,`${path}: works navigation`);
      assert.equal(await page.locator('.site-ui-nav > a[href="/my-blog/"]').count(),1,`${path}: blog navigation`);
      assert.equal(await page.locator('[data-site-theme]').count(),1,`${path}: exactly one theme control`);
      const metrics = await page.locator('.site-ui-inner').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,sticky:getComputedStyle(el.closest('header')).position}));
      assert.equal(metrics.sticky,'sticky',`${path}: shared header behavior`);
      assert.ok(Math.abs(metrics.width - (width===375?335:1120)) < 2,`${path}: common header width`);
      const headerMenu=page.locator('.site-ui-header .tools-menu');
      assert.equal(await headerMenu.getAttribute('data-tools-static'),'');
      await headerMenu.locator('summary').click();
      const items=headerMenu.locator('[data-tools-list] a');
      assert.ok(await items.count()>=1);
      assert.equal(await headerMenu.locator('a[href*="/engineering-notes/"]').count(),0);
      assert.equal(await headerMenu.locator('[data-repository="pg-internals-explorer"]').count(),0,'the repository-only game has no tool entry');
      assert.ok(await headerMenu.locator('small').evaluateAll(nodes=>nodes.every(node=>node.textContent.length<=34)));
      await page.keyboard.press('Escape');
      assert.equal(await headerMenu.getAttribute('open'),null);
      if(path==='/my-blog/') assert.equal(await page.getByRole('navigation',{name:'博客导航'}).isVisible(),true);
      if(path==='/pg-playground/') assert.equal(await page.locator('#editor').isVisible(),true);
      assert.deepEqual(githubRequests,[],`${path}: no live GitHub requests`);
      const button = page.locator('[data-site-theme]');
      await button.click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme === 'dark' ? 'light' : 'dark');
      await button.click();
      if (path === '/') {
        const summary = page.locator('.site-ui-header summary');
        await summary.click();
        const menu = page.locator('.site-ui-header .tools-popover');
        await menu.locator('a[href="/totp/"], a[href="https://cznail.github.io/totp/"]').waitFor();
        assert.equal(await menu.locator('a[href="/projects/"]').isVisible(), true);
        assert.equal(await menu.locator('a[href="https://cznail.github.io/engineering-notes/"]').count(), 0, 'notes are not a utility');
        assert.ok(await menu.locator('[data-tools-list] small').evaluateAll(items=>items.every(item=>item.textContent.length<=34)), 'short tool descriptions');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.site-ui-header details').getAttribute('open'), null);
        await summary.evaluate(element => element.blur());
        assert.equal(await page.locator('.hero-links a[href="/projects/"]').count(),1);
        assert.equal(await page.locator('.focus-card').isVisible(),true);
        assert.equal(await page.locator('.focus-card a[href="/projects/"]').isVisible(),true,'works shortcut');
        assert.equal(await page.locator('.project-card').count(),0,'home has no works list');
        assert.equal(await page.locator('.featured-reading,.recommendation').count(),0,'no duplicate recommendations');
        assert.equal(await page.locator('#engineering [data-topic-link]').count(),5);
        assert.equal(await page.locator('#engineering [data-topic-link="learning"]').getAttribute('href'),'/engineering-notes/#topic-learning');
        assert.ok(await page.locator('#writing').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#engineering')) & Node.DOCUMENT_POSITION_FOLLOWING)));
        const latest = JSON.parse(await readFile('src/data/posts.json', 'utf8'))[0];
        assert.equal(await page.locator('.featured-post').getAttribute('href'),latest.url);
        assert.equal(await page.locator('.post-cover .pattern-reading').isVisible(),true);
        const homeLayout = await page.evaluate(() => {
          const rect = selector => document.querySelector(selector).getBoundingClientRect();
          const grid = selector => getComputedStyle(document.querySelector(selector)).gridTemplateColumns.split(' ').length;
          return {
            left: rect('.home-page').left, right: rect('.home-page').right,
            headerLeft: rect('.site-ui-inner').left, headerRight: rect('.site-ui-inner').right,
            heroColumns: grid('.hero'), writingColumns: grid('.writing-grid'), mapColumns: grid('.home-atlas'),
            focusLeft: rect('.focus-card').left, articlesLeft: rect('.post-list').left,
            featuredHeight: rect('.featured-post').height, articlesHeight: rect('.post-list').height,
            writingTitleSize: getComputedStyle(document.querySelector('#writing-title')).fontSize,
            mapTitleSize: getComputedStyle(document.querySelector('#engineering-title')).fontSize,
          };
        });
        assert.ok(Math.abs(homeLayout.left-homeLayout.headerLeft)<2 && Math.abs(homeLayout.right-homeLayout.headerRight)<2,'home and navigation share content edges');
        assert.equal(homeLayout.heroColumns,width===375?1:2);
        assert.equal(homeLayout.writingColumns,homeLayout.heroColumns);
        assert.equal(homeLayout.mapColumns,homeLayout.heroColumns);
        assert.equal(homeLayout.writingTitleSize,homeLayout.mapTitleSize,'consistent section heading sizes');
        if(width===1280){
          assert.ok(Math.abs(homeLayout.focusLeft-homeLayout.articlesLeft)<2,'hero and article columns align');
          assert.ok(Math.abs(homeLayout.featuredHeight-homeLayout.articlesHeight)<2,'article surfaces have matching row height');
        }
        assert.deepEqual(githubRequests,[],'homepage must not contact GitHub');
      }
      if(path === '/projects/') {
        const cards=page.locator('.project-card');
        const repositories=await cards.evaluateAll(elements=>elements.map(element=>element.dataset.repository));
        const snapshot=JSON.parse(await readFile('src/data/repositories.json','utf8'));
        assert.deepEqual([...repositories].sort(),snapshot.repositories.map(repo=>repo.name).sort(),'all snapshot repositories are present exactly once');
        assert.equal(new Set(repositories).size,repositories.length);
        const gridColumns=await page.locator('#projects .project-grid').evaluate(grid=>getComputedStyle(grid).gridTemplateColumns.split(' ').length);
        assert.equal(gridColumns,width===375?1:2,'responsive project grid');
        assert.ok(await page.locator('#projects .project-card').count()>=1);
        assert.equal(await page.locator('#contributions .project-card').count(),snapshot.repositories.filter(repo=>repo.fork).length,'fork contributions are separated');
        assert.equal(repositories[0],'pg-playground');
        const designGame=page.locator('[data-repository="pg-internals-explorer"].project-card');
        if (await designGame.count()) {
          assert.equal(await designGame.locator('.work-primary').getAttribute('href'),'https://github.com/czNail/pg-internals-explorer');
          assert.equal(await designGame.locator('.availability').count(),0);
        }
        assert.equal(await page.locator('[data-repository="pg-playground"] .work-primary').getAttribute('href'),'https://cznail.github.io/pg-playground/');
        assert.equal(await page.locator('[data-repository="pg-playground"] .source-link').getAttribute('href'),'https://github.com/czNail/pg-playground');
        assert.equal(await page.locator('.site-ui-nav > a[href="/projects/"]').getAttribute('aria-current'),'page');
        if(repositories.includes('miuread-koreader')){
          const contribution=page.locator('[data-repository="miuread-koreader"]');
          assert.equal(await contribution.locator('.fork-label').isVisible(),true);
          assert.equal(await contribution.locator('.upstream-link').getAttribute('href'),'https://github.com/miumiupy98-art/miuread-koreader');
          assert.equal(await contribution.locator('a[href*="/commit/"]').count(),0,'no individual contribution commits in portfolio');
          assert.equal(await contribution.locator('.contribution-note').count(),0,'same static card layout');
        }
        for(const image of await page.locator('.project-preview img').all()){
          await image.scrollIntoViewIfNeeded();
          await image.evaluate(element=>element.decode());
          assert.ok(await image.evaluate(element=>element.naturalWidth>0));
        }
        assert.deepEqual(githubRequests,[],'works page must not contact GitHub');
        await page.evaluate(()=>window.scrollTo(0,0));
      }
      if (path === '/engineering-notes/') {
        assert.equal(await page.locator('[data-topic="design"]').isVisible(), true, 'default design topic');
        assert.equal(await page.locator('[data-topic-link]').count(), 5, 'five map topics');
        await page.locator('[data-topic-link="learning"]').click();
        await page.locator('[data-topic="learning"]').waitFor({state:'visible'});
        assert.equal(await page.locator('[data-topic="design"]').isVisible(), false);
        await page.locator('[data-view-link="cards"]').click();
        await page.locator('#cards-view').waitFor({state:'visible'});
        assert.ok(await page.locator('.idea-card').count() >= 20, 'cards derived from the notes');
        assert.equal(await page.locator('#map-view').isVisible(), false);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'cards overflow');
        await page.locator('[data-view-link="reading"]').click();
        await page.locator('#reading-view').waitFor({state:'visible'});
        await page.locator('[data-read-link="design"]').click();
        await page.locator('#read-design').waitFor({state:'visible'});
        assert.equal(await page.locator('#read-design h1').innerText(),'问题与设计');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'reading overflow');
        await page.locator('#read-design a[href="#read-validation"]').first().click();
        await page.locator('#read-validation').waitFor({state:'visible'});
        assert.equal(await page.locator('#read-design').isVisible(), false, 'internal note links switch reading topic');
        assert.deepEqual(errors, [], 'engineering notes browser errors');
        assert.deepEqual(githubRequests, [], 'engineering notes must not contact GitHub');
        await page.goto(base + '/engineering-notes/', {waitUntil:'networkidle'});
      }
      await page.screenshot({ path: `artifacts/site-ui/${path.replaceAll('/', '') || 'home'}-${width}-${theme}.png`, fullPage: true });
      // Long-form typography and client-side blog navigation need their own check.
      if (path === '/my-blog/' && width === 375 && theme === 'dark') {
        await page.locator('main a[href*="/posts/"]').first().click();
        await page.waitForLoadState('networkidle');
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, 'blog article overflow');
        assert.equal(await page.locator('.site-ui-header .site-ui-brand').getAttribute('href'), '/');
        assert.equal(await page.getByRole('navigation', { name: '博客导航' }).getByRole('link', { name: '搜索' }).isVisible(), true);
        await page.screenshot({ path: 'artifacts/site-ui/blog-article-375-dark.png', fullPage: true });
      }
      await page.close();
    }
    await context.close();
  }
  // Homepage-specific breakpoint coverage without rebuilding or opening the other apps.
  for (const width of [320, 700, 760, 800, 900, 1024]) {
    const homeContext=await browser.newContext({viewport:{width,height:960},reducedMotion:'reduce'});
    const homePage=await homeContext.newPage();
    await homePage.goto(base+'/',{waitUntil:'networkidle'});
    const metrics=await homePage.evaluate(()=>{
      const main=document.querySelector('.home-page').getBoundingClientRect();
      const nav=document.querySelector('.site-ui-inner').getBoundingClientRect();
      const columns=selector=>getComputedStyle(document.querySelector(selector)).gridTemplateColumns.split(' ').length;
      return {overflow:document.documentElement.scrollWidth>innerWidth+1,alignment:Math.abs(main.left-nav.left)<2&&Math.abs(main.right-nav.right)<2,columns:['.hero','.writing-grid','.home-atlas'].map(columns)};
    });
    assert.equal(metrics.overflow,false,`home at ${width}px: horizontal overflow`);
    assert.equal(metrics.alignment,true,`home at ${width}px: aligned page/header`);
    assert.deepEqual(metrics.columns,Array(3).fill(width<=760?1:2),`home at ${width}px: common breakpoint`);
    if(width===800) await homePage.screenshot({path:'artifacts/site-ui/home-800-light.png',fullPage:true});
    await homeContext.close();
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base + '/');
  await page.locator('[data-site-theme]').click();
  for (const path of ['/my-blog/', '/totp/', '/pg-playground/']) {
    await page.goto(base + path);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', `theme lost entering ${path}`);
  }
  const other = await context.newPage();
  await other.goto(base + '/');
  await other.locator('[data-site-theme]').click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await other.goto(base + '/projects/');
  const workCount = await other.locator('.project-card').count();
  await context.close();
  const noJS = await browser.newContext({ javaScriptEnabled: false, viewport: {width:375,height:960} });
  const staticPage = await noJS.newPage();
  await staticPage.goto(base + '/');
  assert.equal(await staticPage.locator('#engineering [data-topic-link]').count(),5,'home atlas works without JS');
  await staticPage.locator('.site-ui-header summary').click();
  assert.equal(await staticPage.locator('.site-ui-header .tools-popover').isVisible(), true, 'native menu works without JS');
  await staticPage.goto(base + '/projects/');
  assert.equal(await staticPage.locator('.project-card').count(),workCount,'all works render without JS');
  assert.equal(await staticPage.locator('[data-repository="pg-playground"] .work-primary').getAttribute('href'), 'https://cznail.github.io/pg-playground/');
  await staticPage.goto(base + '/engineering-notes/');
  assert.equal(await staticPage.locator('.note-document:visible').count(), 5, 'all notes are readable without JS');
  for (const path of ['/my-blog/','/totp/','/pg-playground/']) {
    await staticPage.goto(base+path);
    assert.equal(await staticPage.locator('.site-ui-header').count(),1,`${path}: shared navigation is static HTML`);
    await staticPage.locator('.site-ui-header summary').click();
    assert.equal(await staticPage.locator('.site-ui-header .tools-popover').isVisible(),true);
  }
  await noJS.close();
  console.log('All site views: desktop/mobile, light/dark, navigation and cross-tab theme checks passed. Screenshots: artifacts/site-ui');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
