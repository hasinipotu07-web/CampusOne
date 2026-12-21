/**
 * imageMap.ts — per-item food & product image resolver for CampusOne.
 *
 * Priority order:
 *   1. item.image_url (Supabase DB / Supabase Storage — editable by staff)
 *   2. Exact / keyword per-item food image (distinct photo per dish!)
 *   3. Verified local asset under /images/items/ (only files that exist on disk)
 *   4. Category Unsplash CDN fallback
 *   5. Category emoji fallback (handled in <FoodImage /> onError)
 *
 * Removed broken references to non-existent local files:
 *   - /images/items/default.webp
 *   - /images/items/books.webp
 *   - /images/items/stationery.webp
 */

/** Verified local assets present in frontend/public/images/items/ */
export const categoryLocalImageMap: Record<string, string> = {
  Tiffins: '/images/items/tiffins.jpg',
  Breakfast: '/images/items/tiffins.jpg',
  Snacks: '/images/items/snacks.jpg',
  Beverages: '/images/items/beverages.jpg',
  Lunch: '/images/items/meals.jpg',
  Meals: '/images/items/meals.jpg',
  Curries: '/images/items/curries.jpg',
  Rice: '/images/items/meals.jpg',
  Drinks: '/images/items/beverages.jpg',
  _default: '/images/items/hero_dosa.jpg',
};

/**
 * Per-item matched food images (ordered from most specific to general keyword).
 * Each key matches case-insensitively against item.name.
 */
const ITEM_IMAGE_RULES: Array<{ match: string[]; url: string }> = [
  // ── Tiffins ──
  {
    match: ['masala dosa'],
    url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['paneer dosa'],
    url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['onion dosa'],
    url: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['butter dosa'],
    url: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['plain dosa', 'dosa'],
    url: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['ghee idli'],
    url: 'https://images.unsplash.com/photo-1589301773859-bb024d3ad558?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['idli'],
    url: 'https://images.unsplash.com/photo-1632104667384-06f58cb7ad44?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['sambar vada'],
    url: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['medu vada', 'vada'],
    url: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['poori', 'puri'],
    url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['pongal'],
    url: 'https://images.unsplash.com/photo-1616645258469-ec681c17f3ee?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['upma'],
    url: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&q=80&auto=format&fit=crop',
  },

  // ── Curries ──
  {
    match: ['paneer butter masala'],
    url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['kadai paneer', 'paneer'],
    url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['dal tadka', 'dal'],
    url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['chana masala', 'chole'],
    url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['aloo fry', 'potato'],
    url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['egg curry'],
    url: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['chicken curry', 'chicken'],
    url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['mixed vegetable', 'veg curry', 'vegetable curry'],
    url: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600&q=80&auto=format&fit=crop',
  },

  // ── Meals & Rice ──
  {
    match: ['south indian meals'],
    url: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['mini meals'],
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['veg meals'],
    url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['curd rice'],
    url: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['lemon rice'],
    url: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['jeera rice'],
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['biryani'],
    url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80&auto=format&fit=crop',
  },

  // ── Snacks ──
  {
    match: ['samosa'],
    url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['punugulu'],
    url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['mirchi bajji'],
    url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['bajji', 'pakora'],
    url: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['cutlet'],
    url: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['bread omelette', 'omelette'],
    url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['sandwich'],
    url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['puff', 'veg puff'],
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80&auto=format&fit=crop',
  },

  // ── Beverages ──
  {
    match: ['cold coffee', 'iced coffee'],
    url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['filter coffee', 'coffee'],
    url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['masala tea', 'chai'],
    url: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['tea'],
    url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['buttermilk', 'lassi'],
    url: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['fresh lime', 'lime juice', 'lemonade'],
    url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['mango juice', 'mango'],
    url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['juice'],
    url: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80&auto=format&fit=crop',
  },

  // ── Ice Creams ──
  {
    match: ['vanilla'],
    url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['chocolate ice', 'chocobar', 'choco bar'],
    url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['strawberry'],
    url: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['butterscotch'],
    url: 'https://images.unsplash.com/photo-1557142046-c704a3adf364?w=600&q=80&auto=format&fit=crop',
  },

  // ── Biscuits, Chips & Chocolates ──
  {
    match: ['biscuit', 'cookie', 'oreo', 'parle'],
    url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['chip', 'lays', 'kurkure', 'crisp'],
    url: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['chocolate', 'dairy milk', 'kitkat', 'snickers', 'brownie'],
    url: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=600&q=80&auto=format&fit=crop',
  },

  // ── Bookstore ──
  {
    match: ['lab manual', 'manual'],
    url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['notebook', 'pen', 'pencil', 'stationery', 'file', 'folder'],
    url: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=600&q=80&auto=format&fit=crop',
  },
  {
    match: ['book', 'textbook'],
    url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80&auto=format&fit=crop',
  },
];

/** Category-level CDN fallbacks */
export const categoryImageMap: Record<string, string> = {
  Tiffins: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80&auto=format&fit=crop',
  Breakfast: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80&auto=format&fit=crop',
  Snacks: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80&auto=format&fit=crop',
  Beverages: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80&auto=format&fit=crop',
  Lunch: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80&auto=format&fit=crop',
  Meals: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&q=80&auto=format&fit=crop',
  Curries: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80&auto=format&fit=crop',
  Chips: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=600&q=80&auto=format&fit=crop',
  Biscuits: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80&auto=format&fit=crop',
  Chocolates: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=600&q=80&auto=format&fit=crop',
  'Ice Creams': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80&auto=format&fit=crop',
  'Other Products': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&auto=format&fit=crop',
  Rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80&auto=format&fit=crop',
  Drinks: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80&auto=format&fit=crop',
  Books: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80&auto=format&fit=crop',
  Stationery: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=600&q=80&auto=format&fit=crop',
  Textbooks: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80&auto=format&fit=crop',
  'Lab Manuals': 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80&auto=format&fit=crop',
  _default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&auto=format&fit=crop',
};

/** Emoji fallbacks — final safety net when all images fail */
export const categoryEmojiMap: Record<string, string> = {
  Tiffins: '🥞',
  Breakfast: '🥞',
  Snacks: '🥟',
  Beverages: '☕',
  Lunch: '🍱',
  Meals: '🍚',
  Curries: '🍛',
  Chips: '🥔',
  Biscuits: '🍪',
  Chocolates: '🍫',
  'Ice Creams': '🍦',
  'Other Products': '🛍️',
  Rice: '🍚',
  Drinks: '🥤',
  Books: '📚',
  Stationery: '✏️',
  Textbooks: '📖',
  'Lab Manuals': '🔬',
  _default: '🍽️',
};

/**
 * Get the primary image URL for an item.
 * Priority: DB image_url → per-item matched photo → category CDN → local asset
 */
export function getItemImage(
  imageUrl: string | null | undefined,
  category: string,
  itemName?: string
): string {
  if (imageUrl && imageUrl.trim() !== '') return imageUrl.trim();

  if (itemName) {
    const normalized = itemName.trim().toLowerCase();
    for (const rule of ITEM_IMAGE_RULES) {
      if (rule.match.some((kw) => normalized.includes(kw))) {
        return rule.url;
      }
    }
  }

  return (
    categoryImageMap[category] ??
    categoryLocalImageMap[category] ??
    categoryImageMap._default
  );
}

/** Secondary fallback URL if the primary image fails to load */
export function getItemImageFallback(category: string): string {
  return categoryLocalImageMap[category] ?? categoryImageMap._default;
}

/** Emoji fallback for a category */
export function getItemEmoji(category: string): string {
  return categoryEmojiMap[category] ?? categoryEmojiMap._default;
}
