import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: eventId } = params;
  const db = getDb();

  const event = db.prepare('SELECT id, user_id FROM events WHERE id = ?').get(eventId) as any;
  if (!event || event.user_id !== user.id) {
    return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
  }

  const sampleGifts = [
    {
      title: 'Maison Margiela REPLICA — Coffee Break Eau de Toilette',
      imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.maisonmargiela-fragrances.us',
      brand: 'Maison Margiela',
      description: 'A comforting blend of warm roasted coffee, fresh lavender, and tender milk mousse.',
      price: 165,
      category: 'Beauty & Perfume',
      colorPreference: 'Clear glass bottle',
      sizePreference: '100 ml',
      scentOrFlavor: 'Coffee & Lavender / Warm Gourmand',
      personalNotes: 'This has been on my wishlist for months! Perfect for cozy evenings.',
      priority: 'Must have',
    },
    {
      title: 'Polène Numéro Un Nano Leather Bag',
      imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://eng.polene-paris.com',
      brand: 'Polène Paris',
      description: 'Handcrafted in Spain with certified Italian textured calf leather in a soft neutral taupe.',
      price: 380,
      category: 'Bags & Accessories',
      colorPreference: 'Taupe or Textured Chalk',
      sizePreference: 'Nano',
      personalNotes: 'Classic, durable, and goes with every outfit!',
      priority: 'Must have',
    },
    {
      title: 'Mejuri Croissant Dôme Hoop Earrings in 14k Gold',
      imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://mejuri.com',
      brand: 'Mejuri',
      description: 'Solid 14k yellow gold statement hoops inspired by French pastry texture. Tarnish-free.',
      price: 198,
      category: 'Jewellery',
      colorPreference: '14k Yellow Gold',
      sizePreference: 'Medium (18mm)',
      personalNotes: 'Everyday staple jewellery that never loses its shine.',
      priority: 'Would love',
    },
    {
      title: 'Drunk Elephant Protini Polypeptide Peptide Moisturizer',
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.sephora.com',
      brand: 'Drunk Elephant',
      description: 'Silky water-gel moisturizer packed with signal peptides, amino acids, and pygmy waterlily.',
      price: 68,
      category: 'Beauty & Perfume',
      colorPreference: 'Classic Teal Jar',
      sizePreference: '50 ml / 1.69 fl oz',
      personalNotes: 'My holy grail winter moisturizer.',
      priority: 'Would love',
    },
    {
      title: 'Kinfolk Islands — Hardcover Travel & Lifestyle Book',
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://kinfolk.com',
      brand: 'Artisan Books',
      description: 'An exploration of islands around the world, from quiet Greek shores to rugged Norwegian coasts.',
      price: 45,
      category: 'Books',
      colorPreference: 'Linen Bound',
      sizePreference: 'Hardcover',
      personalNotes: 'Would look lovely on the coffee table and inspires future adventures.',
      priority: 'Just an idea',
    },
    {
      title: 'Handcrafted Ceramic Stoneware Teapot & Cups Set',
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.etsy.com',
      brand: 'Artisan Studio',
      description: 'Minimalist matte oatmeal glaze teapot with brass handle and matching cups.',
      price: 92,
      category: 'Home & Decor',
      colorPreference: 'Speckled Oatmeal / Warm Cream',
      sizePreference: '650 ml teapot',
      personalNotes: 'For quiet morning tea rituals and chai with friends.',
      priority: 'Would love',
    },
    {
      title: 'Afternoon High Tea at The Orangery',
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://giftwish.app',
      brand: 'Experience',
      description: 'A relaxing afternoon tea voucher with warm scones, clotted cream, delicate pastries, and rose tea.',
      price: 85,
      category: 'Experiences',
      personalNotes: 'I would love to go together or with a friend! Memories over things.',
      priority: 'Would love',
    },
    {
      title: 'Fujifilm Instax Mini Evo Hybrid Instant Camera',
      imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.fujifilm.com',
      brand: 'Fujifilm',
      description: 'Hybrid digital/analog camera with 10 lens effects, 10 film effects, and Bluetooth photo printing.',
      price: 199,
      category: 'Technology',
      colorPreference: 'Brown / Silver Vintage Edition',
      modelSpec: 'Instax Mini Evo',
      personalNotes: 'To capture candid memories on our trips and family dinners.',
      priority: 'Must have',
    }
  ];

  const now = new Date().toISOString();
  const insertGift = db.prepare(`
    INSERT INTO wishlist_items (
      id, event_id, user_id, title, image_url, product_url, brand, description,
      price, currency, category, color_preference, size_preference, model_spec,
      scent_or_flavor, personal_notes, priority, quantity_desired, quantity_reserved,
      sort_order, is_demo, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, 1, ?, ?
    )
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    sampleGifts.forEach((gift, index) => {
      const id = 'gift_demo_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      insertGift.run(
        id,
        eventId,
        user.id,
        gift.title,
        gift.imageUrl,
        gift.productUrl,
        gift.brand,
        gift.description,
        gift.price,
        gift.category,
        gift.colorPreference || null,
        gift.sizePreference || null,
        (gift as any).modelSpec || null,
        (gift as any).scentOrFlavor || null,
        gift.personalNotes,
        gift.priority,
        index + 1,
        now,
        now
      );
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return NextResponse.json({ success: true, message: 'Demo gifts added successfully' });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: eventId } = params;
  const db = getDb();

  const event = db.prepare('SELECT id, user_id FROM events WHERE id = ?').get(eventId) as any;
  if (!event || event.user_id !== user.id) {
    return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
  }

  db.prepare('DELETE FROM wishlist_items WHERE event_id = ? AND user_id = ? AND is_demo = 1').run(eventId, user.id);
  return NextResponse.json({ success: true, message: 'Demo gifts deleted successfully' });
}
