
import { TapologyScraper } from '../lib/scrapers/implementations/tapology-scraper';

async function run() {
    console.log('Starting Tapology Scraper Test (Internal)...');
    const scraper = new TapologyScraper();
    try {
        const data = await scraper.scrape();
        console.log('Scrape Complete!');
        console.log(`Rankings: ${data.rankings.length}`);
        console.log(`Events: ${data.events.length}`);
        console.log(`Fighters: ${data.fighters.length}`);

        if (data.fighters.length > 0) {
            console.log('Sample Fighter:', JSON.stringify(data.fighters[0], null, 2));
        } else {
            console.log('No fighters scraped.');
        }

        if (data.events.length > 0) {
            console.log('Sample Event:', JSON.stringify(data.events[0], null, 2));
        }

    } catch (e) {
        console.error('Test Failed:', e);
    }
}

run();
