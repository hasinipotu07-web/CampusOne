import { Link, Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import Logo from '@/components/common/Logo';

export default function Landing() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    if (user.role === 'student') return <Navigate to={ROUTES.DASHBOARD} replace />;
    if (user.role === 'canteen_staff') return <Navigate to={ROUTES.STAFF_CANTEEN} replace />;
    if (user.role === 'bookstore_staff') return <Navigate to={ROUTES.STAFF_BOOKSTORE} replace />;
  }

  return (
    <div
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 60px)',
        width: '100%',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(16, 217, 138, 0.14) 0%, transparent 65%), #08090E',
      }}
    >
      {/* Subtle grid texture */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Main centered hero */}
      <main
        style={{
          flex: 1,
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 'clamp(3rem, 8vw, 6rem) 1.5rem 3rem',
          maxWidth: 760,
          margin: '0 auto',
          width: '100%',
        }}
      >
        {/* Animated Logo Reveal (symbol -> wordmark, ~1.0s total) */}
        <div style={{ marginBottom: '2rem' }}>
          <Logo size="xl" animated className="justify-center" />
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: 'clamp(2.25rem, 6vw, 4rem)',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: '#F8FAFC',
            marginBottom: '1.1rem',
            opacity: 0,
            animation: 'campusFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.55s forwards',
          }}
        >
          Your Campus.{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #10D98A 0%, #38BDF8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Your Convenience.
          </span>
        </h1>

        {/* Minimal description */}
        <p
          style={{
            fontSize: 'clamp(1rem, 2vw, 1.15rem)',
            color: 'rgba(203, 213, 225, 0.8)',
            lineHeight: 1.6,
            maxWidth: 500,
            marginBottom: '2.5rem',
            opacity: 0,
            animation: 'campusFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.72s forwards',
          }}
        >
          Order canteen meals and reserve bookstore essentials ahead of time. Pick up with QR—no queues.
        </p>

        {/* Dual portal entries */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            width: '100%',
            maxWidth: 520,
            opacity: 0,
            animation: 'campusFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.88s forwards',
          }}
        >
          <Link
            to={ROUTES.LOGIN}
            id="landing-student-portal"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              padding: '0.95rem 1.5rem',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #10D98A 0%, #0CBF78 100%)',
              color: '#04120C',
              fontWeight: 700,
              fontSize: '0.98rem',
              textDecoration: 'none',
              boxShadow: '0 10px 30px rgba(16, 217, 138, 0.25)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 14px 36px rgba(16, 217, 138, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(16, 217, 138, 0.25)';
            }}
          >
            <span>Student Portal</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          <Link
            to={ROUTES.LOGIN_STAFF}
            id="landing-staff-portal"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              padding: '0.95rem 1.5rem',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#F8FAFC',
              fontWeight: 600,
              fontSize: '0.98rem',
              textDecoration: 'none',
              backdropFilter: 'blur(12px)',
              transition: 'transform 0.15s ease, background 0.15s ease, border-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.09)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.14)';
            }}
          >
            <span>Staff Portal</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </main>

      {/* Simple footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 1,
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          padding: '1.25rem 1.5rem',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'rgba(148, 163, 184, 0.75)',
        }}
      >
        © {new Date().getFullYear()} CampusOne · Campus Canteen &amp; Bookstore Ordering
      </footer>
    </div>
  );
}
