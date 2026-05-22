
import { getSoccerData } from './lib/scrapers/index';

async function main() {
    console.log("Running Soccer Scraper Test...");
    try {
        const data = await getSoccerData();
        console.log("------------------------------------------------Data Extracted------------------------------------------------");
        console.log(`Tables Found: ${data.tables.length}`);
        if (data.tables.length > 0) {
            console.log(`First Table Entries: ${data.tables[0].entries.length}`);
            console.log(`Top Team: ${JSON.stringify(data.tables[0].entries[0] || 'None', null, 2)}`);
        }
        console.log(`Events Found: ${data.events.length}`);
        if (data.events.length > 0) {
            console.log(`First Event: ${JSON.stringify(data.events[0], null, 2)}`);
        }
        console.log("------------------------------------------------------------------------------------------------------------------");
    } catch (e) {
        console.error("Scraper Failed:", e);
    }
}

main();
