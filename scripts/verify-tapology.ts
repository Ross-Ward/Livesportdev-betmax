
import { TapologyScraper } from '../lib/scrapers/implementations/tapology-scraper';
import * as fs from 'fs';
import * as path from 'path';

async function run() {
    console.log('--- PRODUCTION VERIFICATION START ---');
    console.log('Target: Tapology.com (Multi-Sport Orchestrator)');
    console.log('Timestamp:', new Date().toLocaleString());

    const scraper = new TapologyScraper();

    try {
        console.log('Initializing scraper batch...');
        // Execute scrape session
        const data = await scraper.scrape();

        console.log('\n--- VERIFICATION SUMMARY ---');
        console.log(`Rankings Collected: ${data.rankings.length}`);
        console.log(`Events Collected: ${data.events.length}`);
        console.log(`Fighters Collected: ${data.fighters.length}`);

        // Check Queue Persistence
        const queuePath = path.join(__dirname, '../lib/data/tapology/queue.json');
        if (fs.existsSync(queuePath)) {
            const queueData = JSON.parse(fs.readFileSync(queuePath, 'utf-8'));
            const complete = Object.values(queueData).filter((v: any) => v.status === 'completed').length;
            const pending = Object.values(queueData).filter((v: any) => v.status === 'pending').length;
            const failed = Object.values(queueData).filter((v: any) => v.status === 'failed').length;

            console.log('\nQueue Persistence Check:');
            console.log(`- Total Items in Queue: ${Object.keys(queueData).length}`);
            console.log(`- Completed: ${complete}`);
            console.log(`- Pending: ${pending}`);
            console.log(`- Failed: ${failed}`);
        } else {
            console.error('ERROR: Queue file not found at', queuePath);
        }

        if (data.fighters.length > 0) {
            console.log('\nSample Deep Stats Extraction:');
            const sample = data.fighters[0];
            console.log(`Name: ${sample.name}`);
            console.log(`Sport: ${sample.sport}`);
            console.log(`Record: ${sample.stats?.record}`);
            console.log(`Fight History Count: ${sample.stats?.fight_history?.length || 0}`);
            if (sample.stats?.fight_history && sample.stats.fight_history.length > 0) {
                console.log('First Bout Detail:', JSON.stringify(sample.stats.fight_history[0], null, 2));
            }
        }

    } catch (e) {
        console.error('CRITICAL VERIFICATION FAILURE:', e);
    }
}

run();
