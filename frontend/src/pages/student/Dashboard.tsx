import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ClipboardList,
  Package,
  ShoppingCart,
  BookOpen,
  ArrowRight,
  Plus,
  Check,
  Store,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { FOOD_CATEGORIES, ROUTES } from '@/constants';
import { getActiveCanteens, getAllItemsForMenu } from '@/services/items.service';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import BackgroundLayer from '@/components/common/BackgroundLayer';
import CategoryIcon from '@/components/common/CategoryIcon';
import FoodImage from '@/components/common/FoodImage';
import type { Canteen, Item } from '@/types';

const FEATURED_CATEGORIES = FOOD_CATEGORIES.slice(0, 6);

export default function StudentDashboard() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState<string>(user?.name ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [canteen, setCanteen] = useState<Canteen | null>(null);
  const [hasBookstore, setHasBookstore] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [canteens, allItems] = await Promise.all([
          getActiveCanteens(),
          getAllItemsForMenu(),
        ]);
        if (!active) return;

        const mainCanteen = canteens.find((c) => c.type === 'canteen') ?? null;
        setCanteen(mainCanteen);
        setHasBookstore(canteens.some((c) => c.type === 'bookstore'));
        setItems(allItems.filter((i) => i.canteen?.type !== 'bookstore'));

        if (user?.id) {
          const { data } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', user.id)
            .maybeSingle();
          if (active && data && typeof (data as { name?: string }).name === 'string') {
            setStudentName((data as { name: string }).name);
          }
        }
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  // Keep Home clean and uncluttered: show top 4 available items
  const popularItems = useMemo(
    () => items.filter((i) => i.is_available && i.available_quantity > 0).slice(0, 4),
    [items]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `${ROUTES.ITEMS}?shop=canteen&q=${encodeURIComponent(q)}` : ROUTES.TODAYS_MENU);
  };

  const handleAdd = (item: Item) => {
    addToCart(item, 1);
    setAddedId(item.id);
    setTimeout(() => setAddedId((prev) => (prev === item.id ? null : prev)), 1100);
  };

  const firstName = studentName ? studentName.split(' ')[0] : 'there';

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 60px)' }}>
      {/* Visible campus background with lighter overlay so design shines through */}
      <BackgroundLayer type="dashboard" overlayOpacity={0.52} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1120, margin: '0 auto', padding: '1.5rem 1rem 4.5rem' }}>
        {/* Frosted Welcome Header */}
        <div
          style={{
            padding: '1.25rem 1.4rem',
            borderRadius: 20,
            background: 'rgba(13, 17, 28, 0.72)',
            border: '1px solid rgba(255,255,255,0.14)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            marginBottom: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.9rem',
            boxShadow: '0 16px 40px rgba(0,0,0,0.32)',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'clamp(1.35rem, 3vw, 1.85rem)', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
              {greeting}, {firstName}
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(226,232,240,0.82)', margin: '0.2rem 0 0' }}>
              Fresh food, ready for quick campus pickup.
            </p>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.45rem 0.9rem',
              borderRadius: 9999,
              background: canteen?.is_active !== false ? 'rgba(16,217,138,0.18)' : 'rgba(239,68,68,0.18)',
              border: canteen?.is_active !== false ? '1px solid rgba(16,217,138,0.45)' : '1px solid rgba(239,68,68,0.45)',
              color: canteen?.is_active !== false ? '#6EE7B7' : '#FCA5A5',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            <Store size={14} strokeWidth={2.2} />
            {canteen?.name ?? 'Canteen'} · {canteen?.is_active !== false ? 'Open' : 'Closed'}
          </span>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.55rem', marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={18}
              color="rgba(226,232,240,0.65)"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dosa, idli, coffee, snacks…"
              style={{
                width: '100%',
                padding: '0.88rem 1rem 0.88rem 2.6rem',
                borderRadius: 14,
                background: 'rgba(13, 17, 28, 0.78)',
                border: '1px solid rgba(255,255,255,0.16)',
                backdropFilter: 'blur(14px)',
                color: '#FFFFFF',
                fontSize: '0.95rem',
                outline: 'none',
              }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: '0 1.3rem',
              borderRadius: 14,
              border: 'none',
              background: 'linear-gradient(135deg, #10D98A 0%, #0CBF78 100%)',
              color: '#04120C',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Search
          </button>
        </form>

        {/* Compact Categories (6 featured, crisp vector icons) */}
        <section style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}>
              Categories
            </h2>
            <Link
              to={ROUTES.TODAYS_MENU}
              style={{ fontSize: '0.82rem', color: '#6EE7B7', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              All categories <ArrowRight size={14} />
            </Link>
          </div>
          <div className="category-scroll">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`${ROUTES.ITEMS}?shop=canteen&category=${encodeURIComponent(cat.id)}`}
                style={{
                  flexShrink: 0,
                  minWidth: 112,
                  padding: '0.85rem 0.9rem',
                  borderRadius: 16,
                  background: 'rgba(13, 17, 28, 0.72)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  backdropFilter: 'blur(14px)',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CategoryIcon category={cat.id} size={20} withBadge />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F1F5F9', whiteSpace: 'nowrap' }}>
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick Actions (clean Lucide icons, no emojis) */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '0.85rem',
            marginBottom: '1.75rem',
          }}
        >
          <Link
            to={ROUTES.TODAYS_MENU}
            style={{
              ...quickCardStyle,
              background: 'linear-gradient(135deg, rgba(16,217,138,0.28) 0%, rgba(13,17,28,0.82) 100%)',
              border: '1px solid rgba(16,217,138,0.42)',
            }}
          >
            <div>
              <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>
                Live Now
              </p>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', margin: '0.15rem 0 0' }}>
                Today&apos;s Menu
              </h3>
            </div>
            <span style={iconCircle('rgba(16,217,138,0.22)', '#6EE7B7')}>
              <ClipboardList size={20} strokeWidth={2.2} />
            </span>
          </Link>

          <Link to={ROUTES.RESERVATIONS} style={quickCardStyle}>
            <div>
              <p style={{ fontSize: '0.72rem', color: 'rgba(203,213,225,0.8)', margin: 0 }}>Track Pickup</p>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#FFFFFF', margin: '0.15rem 0 0' }}>
                My Orders
              </h3>
            </div>
            <span style={iconCircle('rgba(167,139,250,0.20)', '#C4B5FD')}>
              <Package size={20} strokeWidth={2.2} />
            </span>
          </Link>

          <Link to={ROUTES.CART} style={quickCardStyle}>
            <div>
              <p style={{ fontSize: '0.72rem', color: 'rgba(203,213,225,0.8)', margin: 0 }}>Checkout</p>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#FFFFFF', margin: '0.15rem 0 0' }}>
                My Cart
              </h3>
            </div>
            <span style={iconCircle('rgba(56,189,248,0.20)', '#7DD3FC')}>
              <ShoppingCart size={20} strokeWidth={2.2} />
            </span>
          </Link>

          {hasBookstore && (
            <Link to={`${ROUTES.ITEMS}?shop=bookstore`} style={quickCardStyle}>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#7DD3FC', margin: 0 }}>Essentials</p>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#FFFFFF', margin: '0.15rem 0 0' }}>
                  Bookstore
                </h3>
              </div>
              <span style={iconCircle('rgba(59,130,246,0.22)', '#93C5FD')}>
                <BookOpen size={20} strokeWidth={2.2} />
              </span>
            </Link>
          )}
        </section>

        {/* Focused Popular Items (4 items only — clean & scannable) */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
            <h2 style={{ fontSize: '1.12rem', fontWeight: 700, color: '#FFFFFF', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}>
              Popular Picks
            </h2>
            <Link
              to={ROUTES.TODAYS_MENU}
              style={{ fontSize: '0.82rem', color: '#6EE7B7', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              View full menu <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '1rem' }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 240, borderRadius: 16 }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '1rem' }}>
              {popularItems.map((item) => {
                const isAdded = addedId === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      borderRadius: 18,
                      overflow: 'hidden',
                      background: 'rgba(13, 17, 28, 0.78)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      backdropFilter: 'blur(14px)',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
                    }}
                  >
                    <Link to={`/items/${item.id}`} style={{ display: 'block' }}>
                      <FoodImage src={item.image_url} alt={item.name} category={item.category} aspectRatio="4 / 3" />
                    </Link>
                    <div style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <span style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                        {item.category}
                      </span>
                      <Link
                        to={`/items/${item.id}`}
                        style={{ textDecoration: 'none', color: '#FFFFFF', fontWeight: 700, fontSize: '0.96rem', margin: '0.2rem 0 0.7rem' }}
                      >
                        {item.name}
                      </Link>
                      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 800, color: '#6EE7B7', fontSize: '1.02rem' }}>₹{item.price}</span>
                        <button
                          type="button"
                          onClick={() => handleAdd(item)}
                          style={{
                            padding: '0.38rem 0.85rem',
                            borderRadius: 10,
                            border: 'none',
                            background: isAdded ? '#10D98A' : 'rgba(16,217,138,0.20)',
                            color: isAdded ? '#04120C' : '#6EE7B7',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          {isAdded ? <Check size={14} strokeWidth={2.5} /> : <Plus size={14} strokeWidth={2.5} />}
                          {isAdded ? 'Added' : 'Add'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const quickCardStyle: React.CSSProperties = {
  padding: '1.1rem 1.2rem',
  borderRadius: 18,
  background: 'rgba(13, 17, 28, 0.74)',
  border: '1px solid rgba(255,255,255,0.14)',
  backdropFilter: 'blur(14px)',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.75rem',
};

const iconCircle = (bg: string, color: string): React.CSSProperties => ({
  width: 42,
  height: 42,
  borderRadius: 12,
  background: bg,
  color,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});
