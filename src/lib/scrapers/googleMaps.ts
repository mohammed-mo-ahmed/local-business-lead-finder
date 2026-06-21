import puppeteer from 'puppeteer';
import UserAgent from 'user-agents';
import path from 'path';
import os from 'os';
import fs from 'fs';
import type { Business, SearchParams } from '../types';
import type { Page } from 'puppeteer';

function randomDelay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getTempUserDataDir(): string {
  return path.join(os.tmpdir(), `lbpf_chrome_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
}

const FEED_SELECTORS = [
  'div[role="feed"]',
  'div[aria-label*="Results"]',
  'div.section-result',
  'div[jsaction*="mouseover"]',
];

const MAIN_PANEL_SELECTORS = [
  'div[role="main"]',
  'div[aria-label*="Info"]',
  'div.widget-pane',
  'div.section-hero-header',
];

export async function scrapeGoogleMaps(
  params: SearchParams,
  onProgress: (current: number, total: number) => void
): Promise<Partial<Business>[]> {
  const userDataDir = getTempUserDataDir();
  const browser = await puppeteer.launch({
    headless: true,
    userDataDir,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process',
      '--single-process',
      '--no-zygote',
      '--disable-gpu',
    ],
  });

  let results: Partial<Business>[] = [];
  try {
    const page = await browser.newPage();
    const userAgent = new UserAgent({ deviceCategory: 'desktop' }).toString();
    await page.setUserAgent(userAgent);
    await page.setViewport({ width: 1920, height: 1080 });

    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
      Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    });

    const searchQuery = `${params.businessType} in ${params.city}, ${params.country}`;
    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}/`;

    console.log(`Navigating to: ${searchUrl}`);
    await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await randomDelay(3000, 5000);

    // Accept cookie consent if shown — try multiple possible button texts
    try {
      const cookieBtn = await page.waitForSelector(
        'button:has-text("Accept all"), button:has-text("Accept"), button:has-text("I agree"), button:has-text("Got it"), button[aria-label*="Accept"], form:has(button) button:first-child',
        { timeout: 5000 }
      );
      if (cookieBtn) {
        await cookieBtn.click();
        await randomDelay(2000, 3000);
      }
    } catch {
      // No cookie consent needed
    }

    // Wait for results feed using multiple selector attempts
    const feedSelector = await waitForAnySelector(page, FEED_SELECTORS, 15000);
    if (!feedSelector) {
      await new Promise(r => setTimeout(r, 3000));
    }

    // Scroll the results panel to load more entries
    for (let attempt = 0; attempt < 15; attempt++) {
      const scrolled = await page.evaluate(() => {
        const feed = document.querySelector('div[role="feed"]')
          || document.querySelector('[aria-label*="Results"]')
          || document.querySelector('.section-result')
          || document.querySelector('[role="region"]');
        if (!feed) return false;
        feed.scrollTop = feed.scrollHeight;
        return true;
      });

      if (!scrolled) {
        // Try scrolling the main window
        await page.evaluate(() => window.scrollBy(0, 800));
      }

      await randomDelay(1000, 2000);

      const cardCount = await page.evaluate(() => {
        return document.querySelectorAll(
          'a[href*="maps/place"], div[data-result-index], div.section-result, div[role="feed"] > div > div, [jsaction*="pane"]'
        ).length;
      });

      if (cardCount >= params.maxResults * 2) break;
    }

    await randomDelay(2000, 3000);

    // Collect result items — try multiple selectors
    const resultItems = await page.$$(
      'a[href*="maps/place"], div[data-result-index], div.section-result'
    );

    const cards = resultItems.length > 0
      ? resultItems
      : await page.$$('div[role="feed"] > div > div, [jsaction*="pane"] > a, [role="feed"] a[href*="maps/place"]');

    if (cards.length === 0) {
      console.log('No result cards found, returning empty');
      return [];
    }

    const processedUrls = new Set<string>();

    for (let i = 0; i < Math.min(cards.length, params.maxResults); i++) {
      try {
        const card = cards[i];

        // Try to click the card
        try {
          await card.click();
        } catch {
          try {
            await page.evaluate((el: any) => el.click(), card);
          } catch {
            continue;
          }
        }

        await randomDelay(2000, 4000);

        // Wait for details panel
        let panelFound = false;
        for (const selector of MAIN_PANEL_SELECTORS) {
          try {
            await page.waitForSelector(selector, { timeout: 5000 });
            panelFound = true;
            break;
          } catch {
            continue;
          }
        }

        if (!panelFound) {
          await new Promise(r => setTimeout(r, 2000));
        }

        const bizData = await extractBusinessData(page);
        const mapsUrl = page.url();

        if (bizData && bizData.name && !processedUrls.has(mapsUrl)) {
          processedUrls.add(mapsUrl);
          results.push({
            ...bizData,
            mapsUrl,
          });
        }

        onProgress(i + 1, params.maxResults);
      } catch (err) {
        console.error(`Error extracting card ${i + 1}:`, err);
        continue;
      }
    }

    return results;
  } finally {
    try {
      await browser.close();
    } catch {
      // Ignore cleanup errors (e.g. EBUSY on Windows lockfile)
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 500 });
    } catch {
      // Temp dir cleanup is best-effort
    }
  }
}

async function waitForAnySelector(
  page: Page,
  selectors: string[],
  timeout: number
): Promise<string | null> {
  for (const selector of selectors) {
    try {
      await page.waitForSelector(selector, { timeout });
      return selector;
    } catch {
      continue;
    }
  }
  return null;
}

async function extractBusinessData(page: Page): Promise<Partial<Business> | null> {
  return page.evaluate(() => {
    const main = document.querySelector('div[role="main"]')
      || document.querySelector('[aria-label*="Info"]')
      || document.querySelector('.widget-pane')
      || document.querySelector('div.section-hero-header')
      || document.body;

    const nameEl = main.querySelector('h1') || main.querySelector('.section-hero-header-title-title');
    const name = nameEl ? nameEl.textContent?.trim() || null : null;

    if (!name) return null;

    // Category — try multiple patterns
    let category: string | null = null;
    const categoryEl = main.querySelector('button[jsaction*="category"] span')
      || main.querySelector('[data-item-id*="category"]')
      || main.querySelector('.section-hero-header-description');
    if (categoryEl) {
      category = categoryEl.textContent?.trim() || null;
    }

    // Address
    let address: string | null = null;
    const addrEl = main.querySelector('button[data-item-id*="address"]')
      || main.querySelector('[data-tooltip*="Address"]')
      || main.querySelector('[aria-label*="Address"]');
    if (addrEl) {
      address = addrEl.getAttribute('aria-label') || addrEl.textContent?.trim() || null;
    }

    // Phone
    let phone: string | null = null;
    const phoneEl = main.querySelector('button[data-item-id*="phone:tel:"]')
      || main.querySelector('[data-tooltip*="Phone"]')
      || main.querySelector('[aria-label*="Phone"]');
    if (phoneEl) {
      phone = (phoneEl.getAttribute('aria-label') || phoneEl.textContent || '')
        .replace(/^phone:?\s*/i, '').trim() || null;
    }

    // Website
    let website: string | null = null;
    const websiteEl = main.querySelector('a[data-item-id*="authority"]')
      || main.querySelector('a[href*="http"][data-tooltip*="Website"]')
      || main.querySelector('a[href*="http"]:not([href*="google.com"])');
    if (websiteEl) {
      const href = websiteEl.getAttribute('href');
      if (href && !href.includes('google.com/maps') && !href.includes('google.com/search')) {
        website = href;
      }
    }

    // Also look in the entire page for website links in the info section
    if (!website) {
      const allLinks = document.querySelectorAll('a[href*="http"]');
      for (const link of allLinks) {
        const href = link.getAttribute('href') || '';
        if (
          href &&
          !href.includes('google.com') &&
          !href.includes('maps.google') &&
          !href.includes('g.co') &&
          link.closest('[role="main"], .widget-pane, [aria-label*="Info"]')
        ) {
          website = href;
          break;
        }
      }
    }

    return { name, category, address, phone, website };
  });
}
