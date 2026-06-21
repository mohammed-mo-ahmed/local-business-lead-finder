import puppeteer from 'puppeteer';
import UserAgent from 'user-agents';
import path from 'path';
import os from 'os';
import fs from 'fs';
import type { Business } from '../types';

function randomDelay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getTempUserDataDir(): string {
  return path.join(os.tmpdir(), `lbpf_social_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
}

export async function searchSocialMedia(
  businesses: Partial<Business>[],
  city: string,
  onProgress: (current: number, total: number, name: string) => void
): Promise<Business[]> {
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

  try {
    const results: Business[] = [];

    for (let i = 0; i < businesses.length; i++) {
      const biz = businesses[i];
      if (!biz.name) continue;

      const base: Business = {
        name: biz.name,
        category: biz.category ?? null,
        address: biz.address ?? null,
        phone: biz.phone ?? null,
        website: biz.website ?? null,
        mapsUrl: biz.mapsUrl ?? null,
        instagram: null,
        facebook: null,
        tiktok: null,
        linkedin: null,
        whatsapp: null,
        email: null,
      };

      try {
        const page = await browser.newPage();
        await page.setUserAgent(new UserAgent({ deviceCategory: 'desktop' }).toString());
        await page.setViewport({ width: 1920, height: 1080 });

        await page.evaluateOnNewDocument(() => {
          Object.defineProperty(navigator, 'webdriver', { get: () => false });
          Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
          Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
        });

        const query = `"${biz.name}" ${city} (site:instagram.com OR site:facebook.com OR site:tiktok.com OR site:linkedin.com)`;
        const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
        await randomDelay(2000, 4000);

        try {
          const cookieBtn = await page.waitForSelector(
            'button:has-text("Accept all"), button:has-text("Accept"), button:has-text("I agree"), button:has-text("Got it"), button[aria-label*="Accept"], form:has(button) button:first-child',
            { timeout: 3000 }
          );
          if (cookieBtn) {
            await cookieBtn.click();
            await randomDelay(1000, 2000);
          }
        } catch {
          // No cookie consent
        }

        const socialData = await page.evaluate(() => {
          const links = Array.from(document.querySelectorAll('a[href]'));
          const hrefs = links.map(a => a.getAttribute('href') || '');

          const matchUrl = (pattern: RegExp): string | null => {
            for (const h of hrefs) {
              if (pattern.test(h)) return h;
            }
            return null;
          };

          const instagram = matchUrl(/(?:www\.)?instagram\.com\/(?!$)/i);
          const facebook = matchUrl(/(?:www\.)?facebook\.com\/(?!$)/i);
          const tiktok = matchUrl(/(?:www\.)?tiktok\.com\/(?!$)/i);
          const linkedin = matchUrl(/(?:www\.)?linkedin\.com\/(?!$)/i);

          const fullText = document.body.innerText;

          const whatsappMatch = fullText.match(/(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)(\d+)/i);
          const whatsapp = whatsappMatch ? `https://wa.me/${whatsappMatch[1]}` : null;

          const emailMatch = fullText.match(/[\w.-]+@[\w.-]+\.\w+/);
          const email = emailMatch ? emailMatch[0] : null;

          const cleanUrl = (u: string | null): string | null => {
            if (!u) return null;
            if (u.startsWith('http')) return u;
            if (u.startsWith('/url?q=')) {
              const params = new URLSearchParams(u.slice(1));
              return params.get('q') || null;
            }
            if (u.startsWith('//')) return 'https:' + u;
            return null;
          };

          return {
            instagram: instagram ? cleanUrl(instagram) : null,
            facebook: facebook ? cleanUrl(facebook) : null,
            tiktok: tiktok ? cleanUrl(tiktok) : null,
            linkedin: linkedin ? cleanUrl(linkedin) : null,
            whatsapp,
            email,
          };
        });

        results.push({ ...base, ...socialData });
        await page.close();

        onProgress(i + 1, businesses.length, biz.name);
        await randomDelay(3000, 5000);
      } catch (err) {
        console.error(`Error searching social for ${biz.name}:`, err);
        results.push(base);
        onProgress(i + 1, businesses.length, biz.name);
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
