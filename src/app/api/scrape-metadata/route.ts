import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    }).catch(() => null);

    clearTimeout(timeout);

    if (!response || !response.ok) {
      return NextResponse.json({
        title: '',
        image_url: '',
        description: '',
        brand: parsedUrl.hostname.replace(/^www\./, '').split('.')[0],
      });
    }

    const html = await response.text();

    // Regex extractors for meta tags
    const getMeta = (prop: string) => {
      const match = html.match(new RegExp(`<meta[^>]+(?:property|name)=["'](?:og:|twitter:)?${prop}["'][^>]+content=["']([^"']+)["']`, 'i')) ||
                    html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:|twitter:)?${prop}["']`, 'i'));
      return match ? match[1] : '';
    };

    let title = getMeta('title');
    if (!title) {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) title = titleMatch[1].trim();
    }

    // Clean up title (remove trailing brand suffixes like " | Amazon.com" or " - Sephora")
    if (title) {
      title = title.split(/[|\-–—]/)[0].trim();
    }

    let image = getMeta('image');
    if (image && !image.startsWith('http')) {
      image = new URL(image, parsedUrl.origin).toString();
    }

    const description = getMeta('description');
    const brand = getMeta('site_name') || parsedUrl.hostname.replace(/^www\./, '').split('.')[0];
    const priceMatch = html.match(/(?:price|amount)["']?\s*[:=]\s*["']?\$?([0-9]+(?:\.[0-9]{2})?)/i);
    const price = priceMatch ? parseFloat(priceMatch[1]) : null;

    return NextResponse.json({
      title: title || '',
      image_url: image || '',
      description: description ? description.slice(0, 300) : '',
      brand: brand ? brand.charAt(0).toUpperCase() + brand.slice(1) : '',
      price: price || null,
    });
  } catch (error: any) {
    console.error('Scrape metadata error:', error);
    return NextResponse.json({
      title: '',
      image_url: '',
      description: '',
      brand: '',
    });
  }
}
