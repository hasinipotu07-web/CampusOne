import { useState, type CSSProperties } from 'react';
import { getItemImage, getItemImageFallback, getItemEmoji } from '@/services/imageMap';

interface FoodImageProps {
  src?: string | null;
  alt: string;
  category: string;
  aspectRatio?: string;
  style?: CSSProperties;
  className?: string;
}

/**
 * FoodImage — responsive product image with lazy loading, shimmer placeholder,
 * per-item matching, fallback URL, and final emoji fallback.
 */
export default function FoodImage({
  src,
  alt,
  category,
  aspectRatio = '4 / 3',
  style,
  className = '',
}: FoodImageProps) {
  const primaryUrl = getItemImage(src, category, alt);
  const fallbackUrl = getItemImageFallback(category);

  const [currentSrc, setCurrentSrc] = useState(primaryUrl);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (currentSrc !== fallbackUrl) {
      setCurrentSrc(fallbackUrl);
    } else {
      setFailed(true);
    }
  };

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        overflow: 'hidden',
        background: 'rgba(255,255,255,0.04)',
        ...style,
      }}
    >
      {/* Loading placeholder */}
      {!loaded && !failed && (
        <div
          className="skeleton"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 0,
          }}
        />
      )}

      {failed ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            background: 'rgba(255,255,255,0.03)',
          }}
          aria-label={alt}
        >
          {getItemEmoji(category)}
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
        />
      )}
    </div>
  );
}
