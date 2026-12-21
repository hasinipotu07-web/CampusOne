import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Plus,
  Check,
  Store,
  ChevronDown,
  ChevronUp,
  UtensilsCrossed,
} from 'lucide-react';
import { FOOD_CATEGORIES, ROUTES } from '@/constants';
import { getActiveCanteens, getAllItemsForMenu } from '@/services/items.service';
import { useCart } from '@/contexts/CartContext';
import BackgroundLayer from '@/components/common/BackgroundLayer';
import CategoryIcon from '@/components/common/CategoryIcon';
import FoodImage from '@/components/common/FoodImage';
import type { Canteen, Item } from '@/types';

const INITIAL_PER_CATEGORY = 4;

export default function TodaysMenu() {
  const { addToCart } = useCart();
  const [items, setItems] = useState<Item[]>([]);
  const [canteen, setCanteen] = useState<Canteen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      try {
        const [canteens, allItems] = await Promise.all([
          getActiveCanteens(),
          getAllItemsForMenu(),
        ]);
        if (!active) return;

        const mainCanteen = canteens.find((c) => c.type === 'canteen') ?? null;
        setCanteen(mainCanteen);

        const foodItems = mainCanteen
          ? allItems.filter((i) => i.canteen_id === mainCanteen.id)
          : allItems.filter((i) => i.canteen?.type !== 'bookstore');
        setItems(foodItems);
      } catch (err) {
        console.error("Failed to load Today's Menu:", err);
        if (active) setError("Could not load today's menu. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const present = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    const ordered = FOOD_CATEGORIES.map((c) => c.id as string).filter((id) => present.includes(id));
    const extras = present.filter((p) => !ordered.includes(p));
    return ['All', ...ordered, ...extras];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const catOk = activeCategory === 'All' || item.category === activeCategory;
      const qOk =
        !search.trim() ||
        item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        (item.description ?? '').toLowerCase().includes(search.trim().toLowerCase());
      return catOk && qOk;
    });
  }, [items, activeCategory, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const item of filtered) {
      const key = item.category || 'Other Products';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const handleAdd = (item: Item) => {
    addToCart(item, 1);
    setAddedId(item.id);
    setTimeout(() => setAddedId((prev) => (prev === item.id ? null : prev)), 1200);
  };

  const toggleExpand = (cat: string) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const isFilteredView = activeCategory !== 'All' || search.trim().length > 0;

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 60px)' }}>
      {/* Vibrant canteen background with lighter overlay so design is clearly visible */}
      <BackgroundLayer type="canteen" overlayOpacity={0.54} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1120, margin: '0 auto', padding: '1.5rem 1rem 5rem' }}>
        {/* Menu Header Card */}
        <div
          style={{
            padding: '1.4rem 1.5rem',
            borderRadius: 20,
            background:
              'linear-gradient(135deg, rgba(16,217,138,0.20) 0%, rgba(13,17,28,0.82) 60%)',
            border: '1px solid rgba(16,217,138,0.34)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            marginBottom: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            boxShadow: '0 16px 40px rgba(0,0,0,0.32)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem' }}>
              <Store size={14} color="#6EE7B7" />
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {todayLabel} · {canteen?.is_active !== false ? 'Open Now' : 'Closed'}
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
              Today&apos;s Menu
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(226,232,240,0.82)', margin: '0.2rem 0 0' }}>
              Curated live dishes from {canteen?.name ?? 'Campus Canteen'}.
            </p>
          </div>
          <Link
            to={ROUTES.CART}
            style={{
              padding: '0.7rem 1.15rem',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #10D98A 0%, #0CBF78 100%)',
              color: '#04120C',
              fontWeight: 700,
              fontSize: '0.9rem',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ShoppingCart size={16} strokeWidth={2.3} />
            View Cart
          </Link>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <Search
            size={18}
            color="rgba(226,232,240,0.65)"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes in today's menu…"
            style={{
              width: '100%',
              padding: '0.82rem 1rem 0.82rem 2.6rem',
              borderRadius: 12,
              background: 'rgba(13, 17, 28, 0.78)',
              border: '1px solid rgba(255,255,255,0.16)',
              backdropFilter: 'blur(14px)',
              color: '#FFFFFF',
              fontSize: '0.95rem',
              outline: 'none',
            }}
          />
        </div>

        {/* Category Chips with crisp Lucide icons */}
        <div className="category-scroll" style={{ marginBottom: '1.5rem' }}>
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={{
                  flexShrink: 0,
                  padding: '0.52rem 0.95rem',
                  borderRadius: 9999,
                  border: active ? '1px solid #10D98A' : '1px solid rgba(255,255,255,0.16)',
                  background: active ? 'rgba(16,217,138,0.22)' : 'rgba(13, 17, 28, 0.76)',
                  backdropFilter: 'blur(12px)',
                  color: active ? '#6EE7B7' : '#E2E8F0',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <CategoryIcon category={cat} size={15} />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />
            ))}
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '1rem',
              borderRadius: 12,
              background: 'rgba(239,68,68,0.18)',
              border: '1px solid rgba(239,68,68,0.4)',
              color: '#FECACA',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        {!loading && grouped.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem 1rem',
              borderRadius: 18,
              background: 'rgba(13, 17, 28, 0.76)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#CBD5E1',
            }}
          >
            <UtensilsCrossed size={32} color="#94A3B8" style={{ margin: '0 auto 0.75rem' }} />
            <p style={{ fontWeight: 700, color: '#FFFFFF', margin: '0 0 0.25rem' }}>No menu items found</p>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>Try another search or category.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {grouped.map(([category, catItems]) => {
              const isExpanded = isFilteredView || Boolean(expandedCategories[category]);
              const visibleItems = isExpanded ? catItems : catItems.slice(0, INITIAL_PER_CATEGORY);
              const hiddenCount = catItems.length - visibleItems.length;

              return (
                <section key={category}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <CategoryIcon category={category} size={16} withBadge />
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}>
                        {category}
                      </h2>
                    </div>

                    {!isFilteredView && catItems.length > INITIAL_PER_CATEGORY ? (
                      <button
                        type="button"
                        onClick={() => toggleExpand(category)}
                        style={{
                          background: 'rgba(13, 17, 28, 0.72)',
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: 9999,
                          padding: '0.3rem 0.75rem',
                          color: '#6EE7B7',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                        }}
                      >
                        {isExpanded ? (
                          <>Show less <ChevronUp size={14} /></>
                        ) : (
                          <>Show {hiddenCount} more <ChevronDown size={14} /></>
                        )}
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'rgba(226,232,240,0.75)', fontWeight: 600 }}>
                        {catItems.length} item{catItems.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                      gap: '0.9rem',
                    }}
                  >
                    {visibleItems.map((item) => {
                      const soldOut = !item.is_available || item.available_quantity <= 0;
                      const justAdded = addedId === item.id;
                      return (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            gap: '0.85rem',
                            padding: '0.8rem',
                            borderRadius: 16,
                            background: 'rgba(13, 17, 28, 0.78)',
                            border: '1px solid rgba(255,255,255,0.14)',
                            backdropFilter: 'blur(14px)',
                            opacity: soldOut ? 0.65 : 1,
                            alignItems: 'center',
                            boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
                          }}
                        >
                          <Link
                            to={`/items/${item.id}`}
                            style={{ width: 92, flexShrink: 0, borderRadius: 12, overflow: 'hidden', display: 'block' }}
                          >
                            <FoodImage
                              src={item.image_url}
                              alt={item.name}
                              category={item.category}
                              aspectRatio="1 / 1"
                            />
                          </Link>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <Link
                              to={`/items/${item.id}`}
                              style={{ textDecoration: 'none', color: '#FFFFFF', fontWeight: 700, fontSize: '0.95rem', display: 'block' }}
                            >
                              {item.name}
                            </Link>
                            {item.description && (
                              <p
                                style={{
                                  fontSize: '0.78rem',
                                  color: 'rgba(203,213,225,0.78)',
                                  margin: '0.2rem 0 0.55rem',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                }}
                              >
                                {item.description}
                              </p>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                              <span style={{ fontWeight: 800, color: '#6EE7B7', fontSize: '0.98rem' }}>
                                ₹{item.price}
                              </span>
                              {soldOut ? (
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    color: '#FCA5A5',
                                    background: 'rgba(239,68,68,0.18)',
                                    border: '1px solid rgba(239,68,68,0.35)',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: 9999,
                                  }}
                                >
                                  Sold Out
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAdd(item)}
                                  style={{
                                    padding: '0.35rem 0.85rem',
                                    borderRadius: 10,
                                    border: 'none',
                                    background: justAdded ? '#10D98A' : 'rgba(16,217,138,0.20)',
                                    color: justAdded ? '#04120C' : '#6EE7B7',
                                    fontWeight: 700,
                                    fontSize: '0.8rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                  }}
                                >
                                  {justAdded ? <Check size={14} strokeWidth={2.5} /> : <Plus size={14} strokeWidth={2.5} />}
                                  {justAdded ? 'Added' : 'Add'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
