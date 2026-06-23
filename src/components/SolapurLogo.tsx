/**
 * सोलापूर Live 24x7 - Brand Logo Component
 * SVG-based logo for crisp rendering at all sizes
 */
import React from 'react';

interface SolapurLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  xs:  { w: 40,  h: 40,  circle: 32, fontSize: 9,  bannerH: 14, bannerFont: 6  },
  sm:  { w: 56,  h: 56,  circle: 46, fontSize: 12, bannerH: 16, bannerFont: 7  },
  md:  { w: 88,  h: 88,  circle: 70, fontSize: 16, bannerH: 20, bannerFont: 9  },
  lg:  { w: 120, h: 120, circle: 96, fontSize: 22, bannerH: 26, bannerFont: 11 },
  xl:  { w: 180, h: 180, circle: 144,fontSize: 32, bannerH: 36, bannerFont: 15 },
};

export const SolapurLogo: React.FC<SolapurLogoProps> = ({ className = '', size = 'md' }) => {
  const s = sizeMap[size];
  const cx = s.w / 2;
  const r = s.circle / 2;
  const bannerY = cx + r * 0.72;

  return (
    <svg
      width={s.w}
      height={s.h}
      viewBox={`0 0 ${s.w} ${s.h}`}
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none flex-shrink-0 transition-transform duration-200 hover:scale-105 ${className}`}
      role="img"
      aria-label="सोलापूर Live 24x7 Logo"
    >
      {/* Drop shadow */}
      <defs>
        <filter id="logo-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Red circle */}
      <circle
        cx={cx}
        cy={cx}
        r={r}
        fill="#c8201a"
        filter="url(#logo-shadow)"
      />

      {/* Inner white ring */}
      <circle cx={cx} cy={cx} r={r - 2} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

      {/* सोलापूर text */}
      <text
        x={cx}
        y={cx + s.fontSize * 0.35}
        textAnchor="middle"
        fill="white"
        fontSize={s.fontSize}
        fontWeight="900"
        fontFamily="'Noto Sans Devanagari', 'Noto Sans', sans-serif"
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
      >
        सोलापूर
      </text>

      {/* Blue banner */}
      <rect
        x={cx - s.w * 0.38}
        y={bannerY - s.bannerH / 2}
        width={s.w * 0.76}
        height={s.bannerH}
        rx="3"
        fill="#0c2b53"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="0.5"
      />

      {/* Live 24x7 text */}
      <text
        x={cx}
        y={bannerY + s.bannerFont * 0.38}
        textAnchor="middle"
        fill="white"
        fontSize={s.bannerFont}
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
        letterSpacing="1"
      >
        Live 24x7
      </text>
    </svg>
  );
};
