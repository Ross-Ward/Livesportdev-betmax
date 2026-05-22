import { NextRequest, NextResponse } from 'next/server';
import { getEventStreams } from '@/lib/scrapers';


export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
        return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
    }

    try {
        const streams = await getEventStreams(url);
        return NextResponse.json({ streams });
    } catch (error) {
        console.error('API Stream Scrape Error:', error);
        return NextResponse.json({ error: 'Failed to fetch streams' }, { status: 500 });
    }
}
