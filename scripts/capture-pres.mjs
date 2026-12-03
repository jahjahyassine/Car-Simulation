import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5174/';
const OUT_DIR = '/home/yassine/Study/S3/WebGL/Project/presentation/assets';
const CHROME_PATH = '/home/yassine/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForAppReady(page) {
  // Wait for loading overlay to detach
  try {
    await page.waitForSelector('[data-testid="loading-overlay"]', { state: 'detached', timeout: 120000 });
  } catch (e) {
    console.warn('Warning: loading-overlay did not detach in time:', e?.message || e);
  }
  await sleep(1500);
}

async function safeClick(page, locator, desc) {
  try {
    await locator.first().click({ timeout: 10000 });
    await sleep(800);
    return true;
  } catch (e) {
    console.warn(`Failed to click: ${desc} -`, e?.message || e);
    return false;
  }
}

async function run() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu', '--no-sandbox'],
  });

  const results = [];

  try {
    // 1) Desktop 1920x1080
    const ctx = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 120000 });
    await waitForAppReady(page);

    // 01-overview.png
    try {
      // Try to ensure no panels open: click reset or go to overview
      await safeClick(page, page.getByRole('button', { name: /Véhicule/i }), 'Véhicule nav');
      await sleep(1000);
      const out1 = path.join(OUT_DIR, '01-overview.png');
      await page.screenshot({ path: out1, fullPage: false });
      results.push(out1);
    } catch (e) {
      console.warn('01-overview failed:', e?.message || e);
    }

    // 02-explorer-selected.png: open Explorer, select "Jantes" (or "Pneus")
    try {
      await safeClick(page, page.getByRole('button', { name: /Explorer/i }), 'Explorer nav');
      await sleep(1200);
      // click on Jantes in explorer list
      const jantes = page.getByText('Jantes', { exact: true }).first();
      if (await jantes.count() > 0) {
        await jantes.click({ timeout: 10000 });
      } else {
        // fallback to Pneus
        const pneus = page.getByText('Pneus', { exact: true }).first();
        await pneus.click({ timeout: 10000 });
      }
      await sleep(1500);
      const out2 = path.join(OUT_DIR, '02-explorer-selected.png');
      await page.screenshot({ path: out2, fullPage: false });
      results.push(out2);
    } catch (e) {
      console.warn('02-explorer-selected failed:', e?.message || e);
    }

    // 03-isolated-wheels.png: select "Roues" (or Jantes) to show isolation
    try {
      // make sure in explore
      await safeClick(page, page.getByRole('button', { name: /Explorer/i }), 'Explorer nav');
      await sleep(800);
      const roues = page.getByText('Roues', { exact: true }).first();
      if (await roues.count() > 0) {
        await roues.click({ timeout: 10000 });
      } else {
        const jantes2 = page.getByText('Jantes', { exact: true }).first();
        await jantes2.click({ timeout: 10000 });
      }
      await sleep(2000); // wait for focus/isolation
      const out3 = path.join(OUT_DIR, '03-isolated-wheels.png');
      await page.screenshot({ path: out3, fullPage: false });
      results.push(out3);
    } catch (e) {
      console.warn('03-isolated-wheels failed:', e?.message || e);
    }

    // 04-exploded.png: enable exploded view (~60%)
    try {
      // Go to exploded mode via tools or nav? "Vue éclatée" is in tools menu (TOOL_MODES). Or also maybe a button? Let's open tools
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Vue éclatée/i }), 'Vue éclatée');
      await sleep(1500);
      // Try to set slider to ~60%: look for range input
      const slider = page.locator('input[type="range"]').first();
      if (await slider.count() > 0) {
        await slider.fill('60'); // if value is 0-100 in UI? Or 0-1; but let's try
        // Some sliders use 0..1; try also setting via evaluate
        await page.evaluate(() => {
          const el = document.querySelector('input[type="range"]');
          if (!el) return;
          const min = Number(el.min || 0);
          const max = Number(el.max || 100);
          // set to ~60% of range
          el.value = String(min + (max - min) * 0.6);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
      await sleep(1200);
      const out4 = path.join(OUT_DIR, '04-exploded.png');
      await page.screenshot({ path: out4, fullPage: false });
      results.push(out4);
    } catch (e) {
      console.warn('04-exploded failed:', e?.message || e);
    }

    // 05-config.png: open Configurer mode
    try {
      await safeClick(page, page.getByRole('button', { name: /Configurer/i }), 'Configurer nav');
      await sleep(1500);
      const out5 = path.join(OUT_DIR, '05-config.png');
      await page.screenshot({ path: out5, fullPage: false });
      results.push(out5);
    } catch (e) {
      console.warn('05-config failed:', e?.message || e);
    }

    // 06-systems.png: Outils -> Systèmes
    try {
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Systèmes/i }), 'Systèmes');
      await sleep(1500);
      const out6 = path.join(OUT_DIR, '06-systems.png');
      await page.screenshot({ path: out6, fullPage: false });
      results.push(out6);
    } catch (e) {
      console.warn('06-systems failed:', e?.message || e);
    }

    // 07-disassembly.png: Outils -> Démontage
    try {
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Démontage/i }), 'Démontage');
      await sleep(1500);
      const out7 = path.join(OUT_DIR, '07-disassembly.png');
      await page.screenshot({ path: out7, fullPage: false });
      results.push(out7);
    } catch (e) {
      console.warn('07-disassembly failed:', e?.message || e);
    }

    // 08-maintenance.png: Outils -> Maintenance
    try {
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Maintenance/i }), 'Maintenance');
      await sleep(1500);
      const out8 = path.join(OUT_DIR, '08-maintenance.png');
      await page.screenshot({ path: out8, fullPage: false });
      results.push(out8);
    } catch (e) {
      console.warn('08-maintenance failed:', e?.message || e);
    }

    // 09-education.png: open Apprendre
    try {
      await safeClick(page, page.getByRole('button', { name: /Apprendre/i }), 'Apprendre nav');
      await sleep(1500);
      const out9 = path.join(OUT_DIR, '09-education.png');
      await page.screenshot({ path: out9, fullPage: false });
      results.push(out9);
    } catch (e) {
      console.warn('09-education failed:', e?.message || e);
    }

    // 10-drawing.png and 11-factory.png
    try {
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Dessin 2D/i }), 'Dessin 2D');
      await sleep(1500);
      const out10 = path.join(OUT_DIR, '10-drawing.png');
      await page.screenshot({ path: out10, fullPage: false });
      results.push(out10);
    } catch (e) {
      console.warn('10-drawing failed:', e?.message || e);
    }

    try {
      await safeClick(page, page.getByRole('button', { name: /Outils/i }), 'Outils menu');
      await sleep(500);
      await safeClick(page, page.getByRole('menuitem', { name: /Moteur procédural/i }), 'Moteur procédural');
      await sleep(2000);
      const out11 = path.join(OUT_DIR, '11-factory.png');
      await page.screenshot({ path: out11, fullPage: false });
      results.push(out11);
    } catch (e) {
      console.warn('11-factory failed:', e?.message || e);
    }

    await ctx.close();

    // 12-mobile-overview.png
    try {
      const mctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
      });
      const mpage = await mctx.newPage();
      await mpage.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 120000 });
      await waitForAppReady(mpage);
      await sleep(1000);
      const out12 = path.join(OUT_DIR, '12-mobile-overview.png');
      await mpage.screenshot({ path: out12, fullPage: false });
      results.push(out12);
      await mctx.close();
    } catch (e) {
      console.warn('12-mobile-overview failed:', e?.message || e);
    }

  } finally {
    await browser.close();
  }

  console.log('\n=== CAPTURE SUMMARY ===');
  console.log('Files created in:', OUT_DIR);
  if (results.length === 0) {
    console.log('(none)');
  } else {
    for (const f of results) {
      console.log(' -', path.basename(f));
    }
  }
  // also list directory
  try {
    const files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.png')).sort();
    console.log('\nAll PNGs currently in assets/:');
    for (const f of files) console.log(' -', f);
  } catch (e) {}
}

run().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});