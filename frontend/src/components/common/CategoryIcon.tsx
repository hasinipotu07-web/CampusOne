import {
  UtensilsCrossed,
  Soup,
  Flame,
  Cookie,
  Coffee,
  IceCreamCone,
  Candy,
  ShoppingBag,
  Sparkles,
  BookOpen,
  ChefHat,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, { Icon: LucideIcon; color: string; bg: string }> = {
  All: { Icon: Sparkles, color: '#10D98A', bg: 'rgba(16,217,138,0.16)' },
  Tiffins: { Icon: UtensilsCrossed, color: '#F59E0B', bg: 'rgba(245,158,11,0.16)' },
  Meals: { Icon: Soup, color: '#22C55E', bg: 'rgba(34,197,94,0.16)' },
  Curries: { Icon: Flame, color: '#F97316', bg: 'rgba(249,115,22,0.16)' },
  Snacks: { Icon: ChefHat, color: '#EC4899', bg: 'rgba(236,72,153,0.16)' },
  Beverages: { Icon: Coffee, color: '#A78BFA', bg: 'rgba(167,139,250,0.16)' },
  'Ice Creams': { Icon: IceCreamCone, color: '#38BDF8', bg: 'rgba(56,189,248,0.16)' },
  Biscuits: { Icon: Cookie, color: '#FBBF24', bg: 'rgba(251,191,36,0.16)' },
  Chocolates: { Icon: Candy, color: '#C084FC', bg: 'rgba(192,132,252,0.16)' },
  'Other Products': { Icon: ShoppingBag, color: '#2DD4BF', bg: 'rgba(45,212,191,0.16)' },
  Books: { Icon: BookOpen, color: '#60A5FA', bg: 'rgba(96,165,250,0.16)' },
};

export function getCategoryMeta(category: string) {
  return ICON_MAP[category] ?? { Icon: UtensilsCrossed, color: '#10D98A', bg: 'rgba(16,217,138,0.14)' };
}

interface CategoryIconProps {
  category: string;
  size?: number;
  withBadge?: boolean;
}

export default function CategoryIcon({ category, size = 18, withBadge = false }: CategoryIconProps) {
  const { Icon, color, bg } = getCategoryMeta(category);

  if (!withBadge) {
    return <Icon size={size} color={color} strokeWidth={2.2} />;
  }

  return (
    <span
      style={{
        width: size + 20,
        height: size + 20,
        borderRadius: 12,
        background: bg,
        border: `1px solid ${color}33`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={size} color={color} strokeWidth={2.2} />
    </span>
  );
}
