import puppeteer from 'puppeteer';
import { Event, StreamLink } from '@/lib/types';

const BASE_URL = 'https://f1.footybite.to';

export async function getF1FootybiteEvents(): Promise<Event[]> {
    console.log('Scraping F1 Footybite for live events...');

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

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

                let eventName = 'F1 Race';
                let time = 'Upcoming';
                let session = 'Race';

                // Look for race/session name
                const titleElement = card.querySelector('.title, .race-name, .event-name, h2, h3');
                if (titleElement) {
                    eventName = (titleElement as HTMLElement).innerText.trim();
                }

                // Look for session type (Practice, Qualifying, Race, Sprint)
                const sessionElement = card.querySelector('.session, .session-type, [class*="session"]');
                if (sessionElement) {
                    session = (sessionElement as HTMLElement).innerText.trim();
                }

                // Look for time
                const timeElement = card.querySelector('.time, .race-time, [class*="time"]');
                if (timeElement) {
                    time = (timeElement as HTMLElement).innerText.trim();
                }

                // Fallback parsing
                if (eventName === 'F1 Race' && lines.length > 0) {
                    eventName = lines[0];
                    if (lines.length > 1) {
                        session = lines[1];
                    }
                }

                const images = Array.from(card.querySelectorAll('img')).map(img => img.src);

                extracted.push({
                    id: `f1_footybite_${index}_${Date.now()}`,
                    name: `${eventName} - ${session}`,
                    commence_time: time,
                    sport_key: 'motorsport_f1',
                    sport_title: 'Formula 1',
                    home_team: eventName,
                    away_team: session,
                    league: {
                        id: 'f1',
                        name: 'Formula 1 World Championship',
                        sport: 'motorsport_f1',
                        country: 'International'
                    },
                    bookmakers: [],
                    streams: [],
                    url: href.startsWith('http') ? href : `${baseUrl}${href}`,
                    source: 'F1 Footybite',
                    images: images.filter(Boolean)
                });
            });

            return extracted;
        }, BASE_URL);

        console.log(`Found ${events.length} F1 events`);
        return events as Event[];

    } catch (error) {
        console.error('F1 Footybite scrape error:', error);
        return [];
    } finally {
        await browser.close();
    }
}

export async function getF1FootybiteStreams(url: string): Promise<StreamLink[]> {
    console.log(`Scraping F1 streams from: ${url}`);

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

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
                    streamer: `F1 Stream ${index + 1}`,
                    link_name: text || `Stream ${index + 1}`,
                    url: url.startsWith('http') ? url : `https://f1.footybite.to${url}`,
                    mobile: 'yes',
                    quality: quality,
                    ads: 2,
                    language: language
                });
            });

            return results;
        });

        console.log(`Found ${streams.length} F1 streams`);
        return streams as StreamLink[];

    } catch (error) {
        console.error('F1 Footybite stream scrape error:', error);
        return [];
    } finally {
        await browser.close();
    }
}
