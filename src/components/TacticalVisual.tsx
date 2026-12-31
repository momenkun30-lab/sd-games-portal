import React from 'react';

interface TacticalVisualProps {
  visualKey?: string;
  title: string;
}

export const TacticalVisual: React.FC<TacticalVisualProps> = ({ visualKey, title }) => {
  if (visualKey === 'exterior_map') {
    return (
      <svg
        viewBox="0 0 800 450"
        className="w-full h-full object-cover bg-[#070709]"
        role="img"
        aria-label={title}
      >
        <defs>
          <pattern id="sd-grid-map" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C0C0C0" strokeOpacity="0.1" strokeWidth="1" />
          </pattern>
          <radialGradient id="sd-map-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#070709" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="#070709" />
        <rect width="800" height="450" fill="url(#sd-grid-map)" />
        <rect width="800" height="450" fill="url(#sd-map-glow)" />
        {/* Topographic contour rings */}
        <path d="M120,340 Q260,210 410,270 T710,160" fill="none" stroke="#C0C0C0" strokeOpacity="0.28" strokeWidth="1.5" />
        <path d="M90,290 Q240,140 430,220 T740,100" fill="none" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="6 6" />
        <path d="M180,390 Q350,270 510,330 T760,240" fill="none" stroke="#C0C0C0" strokeOpacity="0.18" strokeWidth="1" />
        {/* Runway axis */}
        <line x1="200" y1="260" x2="600" y2="190" stroke="#D4AF37" strokeWidth="3" strokeOpacity="0.85" />
        <line x1="200" y1="260" x2="600" y2="190" stroke="#070709" strokeWidth="1.5" strokeDasharray="12 10" />
        {/* Sector nodes */}
        <circle cx="240" cy="253" r="18" fill="none" stroke="#D4AF37" strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="240" cy="253" r="4" fill="#D4AF37" />
        <circle cx="400" cy="225" r="34" fill="none" stroke="#C0C0C0" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.6" />
        <circle cx="400" cy="225" r="5" fill="#FFFFFF" />
        <circle cx="565" cy="196" r="22" fill="none" stroke="#D4AF37" strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="565" cy="196" r="4" fill="#D4AF37" />
        {/* Compass frame */}
        <path d="M24 24 L64 24 M24 24 L24 64" stroke="#D4AF37" strokeWidth="2" />
        <path d="M776 24 L736 24 M776 24 L776 64" stroke="#D4AF37" strokeWidth="2" />
        <path d="M24 426 L64 426 M24 426 L24 386" stroke="#C0C0C0" strokeWidth="2" strokeOpacity="0.5" />
        <path d="M776 426 L736 426 M776 426 L776 386" stroke="#C0C0C0" strokeWidth="2" strokeOpacity="0.5" />
        <text x="400" y="390" textAnchor="middle" fill="#D4AF37" fontFamily="Cairo, sans-serif" fontSize="18" fontWeight="700">
          مخطط مسرح العمليات — قطاع القضارف
        </text>
        <text x="400" y="415" textAnchor="middle" fill="#C0C0C0" fontFamily="Tajawal, sans-serif" fontSize="13">
          14.0349° N · 35.3834° E
        </text>
      </svg>
    );
  }

  if (visualKey === 'exterior_radar') {
    return (
      <svg
        viewBox="0 0 800 450"
        className="w-full h-full object-cover bg-[#070709]"
        role="img"
        aria-label={title}
      >
        <defs>
          <radialGradient id="sd-radar-sweep" cx="50%" cy="48%" r="42%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#070709" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="#070709" />
        <circle cx="400" cy="215" r="185" fill="url(#sd-radar-sweep)" />
        <circle cx="400" cy="215" r="170" fill="none" stroke="#C0C0C0" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="400" cy="215" r="125" fill="none" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="1.2" />
        <circle cx="400" cy="215" r="80" fill="none" stroke="#C0C0C0" strokeOpacity="0.22" strokeWidth="1" />
        <circle cx="400" cy="215" r="35" fill="none" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1.2" />
        <line x1="210" y1="215" x2="590" y2="215" stroke="#C0C0C0" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="400" y1="30" x2="400" y2="400" stroke="#C0C0C0" strokeOpacity="0.18" strokeWidth="1" />
        <polygon points="400,215 535,112 560,165" fill="#D4AF37" fillOpacity="0.14" />
        <line x1="400" y1="215" x2="535" y2="112" stroke="#D4AF37" strokeWidth="2" />
        <circle cx="495" cy="148" r="5" fill="#D4AF37" />
        <circle cx="318" cy="172" r="4" fill="#FFFFFF" />
        <circle cx="448" cy="296" r="4" fill="#C0C0C0" />
        <text x="400" y="422" textAnchor="middle" fill="#D4AF37" fontFamily="Cairo, sans-serif" fontSize="18" fontWeight="700">
          منظومة الرصد والدفاع الجوي
        </text>
      </svg>
    );
  }

  if (visualKey === 'interior_command') {
    return (
      <svg
        viewBox="0 0 800 450"
        className="w-full h-full object-cover bg-[#070709]"
        role="img"
        aria-label={title}
      >
        <rect width="800" height="450" fill="#070709" />
        <rect x="60" y="55" width="680" height="295" fill="#0E0F13" stroke="#C0C0C0" strokeOpacity="0.28" strokeWidth="1.5" />
        {/* Tactical Wall Display */}
        <rect x="130" y="95" width="540" height="125" fill="#070709" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1.5" />
        <line x1="160" y1="158" x2="640" y2="158" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="1" />
        <polyline points="170,190 250,145 330,165 420,120 510,142 620,118" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
        <circle cx="420" cy="120" r="6" fill="#FFFFFF" />
        {/* Command consoles */}
        <polygon points="150,315 245,255 555,255 650,315" fill="none" stroke="#C0C0C0" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="290" y1="255" x2="260" y2="315" stroke="#C0C0C0" strokeOpacity="0.25" strokeWidth="1" />
        <line x1="400" y1="255" x2="400" y2="315" stroke="#C0C0C0" strokeOpacity="0.25" strokeWidth="1" />
        <line x1="510" y1="255" x2="540" y2="315" stroke="#C0C0C0" strokeOpacity="0.25" strokeWidth="1" />
        <text x="400" y="405" textAnchor="middle" fill="#D4AF37" fontFamily="Cairo, sans-serif" fontSize="18" fontWeight="700">
          غرفة القيادة والتحكم المحصنة
        </text>
      </svg>
    );
  }

  if (visualKey === 'interior_hangar') {
    return (
      <svg
        viewBox="0 0 800 450"
        className="w-full h-full object-cover bg-[#070709]"
        role="img"
        aria-label={title}
      >
        <rect width="800" height="450" fill="#070709" />
        {/* Arched Hangar Ribs */}
        <path d="M90,340 Q400,20 710,340" fill="none" stroke="#C0C0C0" strokeOpacity="0.25" strokeWidth="2" />
        <path d="M140,340 Q400,75 660,340" fill="none" stroke="#C0C0C0" strokeOpacity="0.2" strokeWidth="1.5" />
        <path d="M195,340 Q400,130 605,340" fill="none" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="1.5" />
        {/* Armored vehicle silhouette outline */}
        <path d="M245,305 L270,255 L345,235 L465,235 L540,260 L560,305 Z" fill="#0E0F13" stroke="#D4AF37" strokeWidth="2" />
        <rect x="360" y="218" width="90" height="17" fill="#0E0F13" stroke="#C0C0C0" strokeWidth="1.5" />
        <line x1="450" y1="226" x2="545" y2="218" stroke="#D4AF37" strokeWidth="3" />
        <circle cx="305" cy="308" r="24" fill="#070709" stroke="#C0C0C0" strokeWidth="2" />
        <circle cx="405" cy="308" r="24" fill="#070709" stroke="#C0C0C0" strokeWidth="2" />
        <circle cx="505" cy="308" r="24" fill="#070709" stroke="#C0C0C0" strokeWidth="2" />
        {/* Floor perspective */}
        <line x1="60" y1="335" x2="740" y2="335" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="1.2" />
        <text x="400" y="405" textAnchor="middle" fill="#D4AF37" fontFamily="Cairo, sans-serif" fontSize="18" fontWeight="700">
          حظيرة المدرعات والمركبات التكتيكية
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 450"
      className="w-full h-full object-cover bg-[#070709]"
      role="img"
      aria-label={title}
    >
      <rect width="800" height="450" fill="#070709" />
      {/* Interior floor plan walls */}
      <g fill="none" stroke="#C0C0C0" strokeOpacity="0.55" strokeWidth="2.5">
        <rect x="130" y="75" width="540" height="270" />
        <line x1="310" y1="75" x2="310" y2="235" />
        <line x1="495" y1="165" x2="495" y2="345" />
        <line x1="130" y1="210" x2="230" y2="210" />
        <line x1="380" y1="210" x2="495" y2="210" />
        <line x1="570" y1="165" x2="670" y2="165" />
      </g>
      {/* Tactical entry path */}
      <polyline points="175,305 265,305 265,145 435,145 435,280 610,280" fill="none" stroke="#D4AF37" strokeWidth="3" strokeDasharray="8 6" />
      <circle cx="175" cy="305" r="8" fill="#D4AF37" />
      <circle cx="610" cy="280" r="10" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="610" cy="280" r="3" fill="#FFFFFF" />
      <text x="400" y="405" textAnchor="middle" fill="#D4AF37" fontFamily="Cairo, sans-serif" fontSize="18" fontWeight="700">
        قطاع الاشتباك داخل المباني والمنشآت
      </text>
    </svg>
  );
};
