import { getBrowser } from '../browser-manager';
import { Event, StreamLink } from '@/lib/types';

const BASE_URL = 'https://motogp.footybite.to';

export async function getMotoGPEvents(): Promise<Event[]> {
    console.log('[MotoGP] Scraping events...');

    const browser = await getBrowser();

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(BASE_URL, {
            waitUntil: 'domcontentloaded',
            timeout: 30000
        });

        await page.waitForSelector('body', { timeout: 10000 }).catch(() => { });

        const events = await page.evaluate((baseUrl) => {
            const extracted: any[] = [];
            const eventCards = Array.from(document.querySelectorAll('a[href*="/race/"], a[href*="/event/"], .event-card, .race-card'));

            eventCards.forEach((card, index) => {
                const anchor = card.tagName === 'A' ? card : card.querySelector('a');
                if (!anchor) return;

                const href = anchor.getAttribute('href');
                if (!href) return;

                const text = (card as HTMLElement).innerText || '';
                const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

                let eventName = 'MotoGP Race';
                let time = 'Upcoming';
                let session = 'Race';
                let category = 'MotoGP';

                const titleElement = card.querySelector('.title, .race-name, .event-name, h2, h3');
                if (titleElement) {
                    eventName = (titleElement as HTMLElement).innerText.trim();
                }

                const categoryElement = card.querySelector('.category, .class, [class*="category"]');
                if (categoryElement) {
                    category = (categoryElement as HTMLElement).innerText.trim();
                }

                const sessionElement = card.querySelector('.session, .session-type, [class*="session"]');
                if (sessionElement) {
                    session = (sessionElement as HTMLElement).innerText.trim();
                }

                const timeElement = card.querySelector('.time, .race-time, [class*="time"]');
                if (timeElement) {
                    time = (timeElement as HTMLElement).innerText.trim();
                }

                if (eventName === 'MotoGP Race' && lines.length > 0) {
                    eventName = lines[0];
                    if (lines.length > 1) {
                        session = lines[1];
                    }
                }

                const images = Array.from(card.querySelectorAll('img')).map(img => img.src);

                extracted.push({
                    id: `motogp_${index}_${Date.now()}`,
                    name: `${eventName} - ${category} ${session}`,
                    commence_time: time,
                    sport_key: 'motorsport_motogp',
                    sport_title: 'MotoGP',
                    home_team: eventName,
                    away_team: `${category} ${session}`,
                    league: {
                        id: 'motogp',
                        name: 'MotoGP World Championship',
                        sport: 'motorsport_motogp',
                        country: 'International'
                    },
                    bookmakers: [],
                    streams: [],
                    url: href.startsWith('http') ? href : `${baseUrl}${href}`,
                    source: 'MotoGP Footybite',
                    images: images.filter(Boolean)
                });
            });

            return extracted;
        }, BASE_URL);

        await page.close();
        return events as Event[];

    } catch (error: any) {
        console.error('[MotoGP] Scrape error:', error.message);
        return [];
    }
}

export async function getMotoGPStreams(url: string): Promise<StreamLink[]> {
    console.log(`[MotoGP] Seeking streams: ${url}`);

    const browser = await getBrowser();

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        const streams = await page.evaluate(() => {
            const results: any[] = [];
            const streamElements = Array.from(document.querySelectorAll(
                'a[href*="stream"], .stream-link, .link-button, [class*="stream"], .data-row'
            ));

            streamElements.forEach((elem, index) => {
                const anchor = elem.tagName === 'A' ? elem : elem.querySelector('a');
                if (!anchor) return;

                const url = anchor.getAttribute('href');
                if (!url) return;

                const text = (elem as HTMLElement).innerText.trim();
                const quality = text.match(/HD|SD|4K|1080p|720p/i)?.[0] || 'HD';
                const language = text.match(/English|Spanish|French|German|International/i)?.[0] || 'English';

                results.push({
                    streamer: `MotoGP Stream ${index + 1}`,
                    link_name: text || `Stream ${index + 1}`,
                    url: url.startsWith('http') ? url : `https://motogp.footybite.to${url}`,
                    mobile: 'yes',
                    quality: quality,
                    ads: 2,
                    language: language
                });
            });

            return results;
        });

        await page.close();
        return streams as StreamLink[];

    } catch (error: any) {
        console.error('[MotoGP] Stream scrape error:', error.message);
        return [];
    }
}
