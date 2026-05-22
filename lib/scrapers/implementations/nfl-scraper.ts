import { getBrowser } from '../browser-manager';
import { Event, StreamLink } from '@/lib/types';

const BASE_URL = 'https://www.nflbite.is';

export async function getNFLEvents(): Promise<Event[]> {
    console.log('[NFLBite] Scraping events...');

    const browser = await getBrowser();

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(`${BASE_URL}/live`, {
            waitUntil: 'domcontentloaded',
            timeout: 30000
        });

        await page.waitForSelector('body', { timeout: 10000 }).catch(() => { });

        const events = await page.evaluate((baseUrl: string) => {
            const extracted: any[] = [];
            const eventCards = Array.from(document.querySelectorAll('a[href*="/game/"], .event-card, .match-card, .game-card'));

            eventCards.forEach((card, index) => {
                const anchor = card.tagName === 'A' ? card : card.querySelector('a');
                if (!anchor) return;

                const href = anchor.getAttribute('href');
                if (!href) return;

                const text = (card as HTMLElement).innerText || '';
                const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

                let team1 = 'Unknown Team 1';
                let team2 = 'Unknown Team 2';
                let time = 'Upcoming';

                const teamElements = card.querySelectorAll('.team, .team-name, [class*="team"]');
                if (teamElements.length >= 2) {
                    team1 = (teamElements[0] as HTMLElement).innerText.trim();
                    team2 = (teamElements[1] as HTMLElement).innerText.trim();
                }

                const timeElement = card.querySelector('.time, .match-time, [class*="time"]');
                if (timeElement) {
                    time = (timeElement as HTMLElement).innerText.trim();
                }

                if (team1 === 'Unknown Team 1' && lines.length >= 2) {
                    const vsMatch = lines.find(l => l.includes(' vs ') || l.includes(' @ '));
                    if (vsMatch) {
                        const teams = vsMatch.split(/\s+(?:vs|@)\s+/i);
                        team1 = teams[0] || team1;
                        team2 = teams[1] || team2;
                    } else if (lines.length >= 2) {
                        team1 = lines[0];
                        team2 = lines[1];
                    }
                }

                if (team1.includes('Unknown') || team2.includes('Unknown')) return;

                const images = Array.from(card.querySelectorAll('img')).map(img => img.src);

                extracted.push({
                    id: `nfl_${index}_${Date.now()}`,
                    name: `${team1} vs ${team2}`,
                    commence_time: time,
                    sport_key: 'americanfootball_nfl',
                    sport_title: 'NFL',
                    home_team: team1,
                    away_team: team2,
                    league: {
                        id: 'nfl',
                        name: 'National Football League',
                        sport: 'americanfootball_nfl',
                        country: 'USA'
                    },
                    bookmakers: [],
                    streams: [],
                    url: href.startsWith('http') ? href : `${baseUrl}${href}`,
                    source: 'NFLBite',
                    images: images.filter(Boolean)
                });
            });

            return extracted;
        }, BASE_URL);

        await page.close();
        return events as Event[];

    } catch (error: any) {
        console.error('[NFLBite] Scrape error:', error.message);
        return [];
    }
}

export async function getNFLStreams(url: string): Promise<StreamLink[]> {
    console.log(`[NFLBite] Seeking streams: ${url}`);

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
                'a[href*="stream"], .stream-link, .link-button, [class*="stream"]'
            ));

            streamElements.forEach((elem, index) => {
                const anchor = elem.tagName === 'A' ? elem : elem.querySelector('a');
                if (!anchor) return;

                const url = anchor.getAttribute('href');
                if (!url) return;

                const text = (elem as HTMLElement).innerText.trim();
                const quality = text.match(/HD|SD|4K|1080p|720p/i)?.[0] || 'SD';
                const language = text.match(/English|Spanish|French|German/i)?.[0] || 'English';

                results.push({
                    streamer: `NFLBite Stream ${index + 1}`,
                    link_name: text || `Stream ${index + 1}`,
                    url: url.startsWith('http') ? url : `https://www.nflbite.is${url}`,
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
        console.error('[NFLBite] Stream scrape error:', error.message);
        return [];
    }
}
