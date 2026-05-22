import { getBrowser } from '../browser-manager';
import { Event, StreamLink } from '@/lib/types';

const BASE_URL = 'https://v2.streameast.sk';

export async function getStreamEastEvents(): Promise<Event[]> {
    console.log('[StreamEast] Scraping events...');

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

            const eventCards = Array.from(document.querySelectorAll(
                'a[href*="/event/"], a[href*="/game/"], a[href*="/match/"], .event-card, .match-card, .game-card'
            ));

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
                let sport = 'Sports';
                let league = 'Various';
                let timestamp: number | undefined;

                const sportElement = card.querySelector('.sport, .category, [class*="sport"]');
                if (sportElement) {
                    sport = (sportElement as HTMLElement).innerText.trim();
                }

                const leagueElement = card.querySelector('.league, .competition, [class*="league"]');
                if (leagueElement) {
                    league = (leagueElement as HTMLElement).innerText.trim();
                }

                const teamElements = card.querySelectorAll('.team, .team-name, [class*="team"]');
                if (teamElements.length >= 2) {
                    team1 = (teamElements[0] as HTMLElement).innerText.trim();
                    team2 = (teamElements[1] as HTMLElement).innerText.trim();
                }

                const timeElement = card.querySelector('.time, .match-time, [class*="time"], [class*="date"]');
                if (timeElement) {
                    time = (timeElement as HTMLElement).innerText.trim();

                    try {
                        const timeMatch = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
                        if (timeMatch) {
                            const now = new Date();
                            let hours = parseInt(timeMatch[1]);
                            const minutes = parseInt(timeMatch[2]);
                            const isPM = timeMatch[3]?.toUpperCase() === 'PM';

                            if (isPM && hours < 12) hours += 12;
                            if (!isPM && timeMatch[3]?.toUpperCase() === 'AM' && hours === 12) hours = 0;

                            const eventDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
                            if (eventDate < now) eventDate.setDate(eventDate.getDate() + 1);

                            timestamp = eventDate.getTime();
                        }
                    } catch (e) { }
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

                const images = Array.from(card.querySelectorAll('img')).map(img => img.src);

                extracted.push({
                    id: `streameast_${index}_${Date.now()}`,
                    name: `${team1} vs ${team2}`,
                    commence_time: timestamp ? new Date(timestamp).toISOString() : time,
                    commence_time_timestamp: timestamp,
                    sport_key: sport.toLowerCase().replace(/\s+/g, '_'),
                    sport_title: sport,
                    home_team: team1,
                    away_team: team2,
                    league: {
                        id: `streameast_${league.toLowerCase().replace(/\s+/g, '_')}`,
                        name: league,
                        sport: sport.toLowerCase().replace(/\s+/g, '_'),
                        country: 'Various'
                    },
                    bookmakers: [],
                    streams: [],
                    url: href.startsWith('http') ? href : `${baseUrl}${href}`,
                    source: 'StreamEast',
                    images: images.filter(Boolean)
                });
            });

            return extracted;
        }, BASE_URL);

        await page.close();
        return events as Event[];

    } catch (error: any) {
        console.error('[StreamEast] Scrape Error:', error.message);
        return [];
    }
}

export async function getStreamEastStreams(url: string): Promise<StreamLink[]> {
    console.log(`[StreamEast] Seeking streams: ${url}`);

    const browser = await getBrowser();

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        const streams = await page.evaluate((pageUrl, baseUrl) => {
            const results: any[] = [];

            const iframes = Array.from(document.querySelectorAll('iframe[src]'));
            iframes.forEach((iframe, index) => {
                const src = iframe.getAttribute('src');
                if (src && (src.includes('embed') || src.includes('player') || src.includes('stream'))) {
                    results.push({
                        streamer: `StreamEast Embed ${index + 1}`,
                        link_name: `Embedded Player ${index + 1}`,
                        url: src.startsWith('http') ? src : `https:${src}`,
                        mobile: 'yes',
                        quality: 'HD',
                        ads: 2,
                        language: 'English'
                    });
                }
            });

            const streamElements = Array.from(document.querySelectorAll(
                'a[href*="stream"], .stream-link, .link-button, [class*="stream"], .data-row'
            ));

            streamElements.forEach((elem, index) => {
                const anchor = elem.tagName === 'A' ? elem : elem.querySelector('a');
                if (!anchor) return;

                const streamUrl = anchor.getAttribute('href');
                if (!streamUrl) return;

                const text = (elem as HTMLElement).innerText.trim();
                const quality = text.match(/HD|SD|4K|1080p|720p/i)?.[0] || 'HD';
                const language = text.match(/English|Spanish|French|German/i)?.[0] || 'English';

                results.push({
                    streamer: `StreamEast ${index + 1}`,
                    link_name: text || `Stream ${index + 1}`,
                    url: streamUrl.startsWith('http') ? streamUrl : `${baseUrl}${streamUrl}`,
                    mobile: 'yes',
                    quality: quality,
                    ads: 2,
                    language: language
                });
            });

            if (results.length === 0) {
                results.push({
                    streamer: 'StreamEast',
                    link_name: 'Watch on StreamEast (Manual)',
                    url: pageUrl,
                    mobile: 'yes',
                    quality: 'HD',
                    ads: 3,
                    language: 'Various'
                });
            }

            return results;
        }, url, BASE_URL);

        await page.close();
        return streams as StreamLink[];

    } catch (error: any) {
        console.error('[StreamEast] Stream Scrape Error:', error.message);
        return [{
            streamer: 'StreamEast',
            link_name: 'Watch Live',
            url: url,
            mobile: 'yes',
            quality: 'HD',
            ads: 3,
            language: 'Various'
        }];
    }
}
