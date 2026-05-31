import React, { useState } from 'react';
import { Plane } from 'lucide-react';

export const AIRLINE_LOGOS: Record<string, string> = {
  IndiGo: 'https://images.kiwi.com/airlines/64/6E.png',
  'Air India': 'https://images.kiwi.com/airlines/64/AI.png',
  Vistara: 'https://images.kiwi.com/airlines/64/UK.png',
  SpiceJet: 'https://images.kiwi.com/airlines/64/SG.png',
  Emirates: 'https://images.kiwi.com/airlines/64/EK.png',
  'Singapore Airlines': 'https://images.kiwi.com/airlines/64/SQ.png',
  'British Airways': 'https://images.kiwi.com/airlines/64/BA.png',
  United: 'https://images.kiwi.com/airlines/64/UA.png',
  'United Airlines': 'https://images.kiwi.com/airlines/64/UA.png',
  GoAir: 'https://images.kiwi.com/airlines/64/G8.png',
  AirAsia: 'https://images.kiwi.com/airlines/64/AK.png',
  'AirAsia India': 'https://images.kiwi.com/airlines/64/I5.png',
  'Akasa Air': 'https://images.kiwi.com/airlines/64/QP.png'
};

const isImageUrl = (value?: string) => Boolean(value && /^https?:\/\//i.test(value));

export const getAirlineLogo = (airlineName: string, fallbackUrl?: string) =>
  AIRLINE_LOGOS[airlineName] || (isImageUrl(fallbackUrl) ? fallbackUrl : '');

const AirlineLogo: React.FC<{ airline: string; fallback?: string }> = ({ airline, fallback }) => {
  const logoUrl = getAirlineLogo(airline, fallback);
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${airline} logo`}
        className="w-full h-full object-contain mix-blend-multiply"
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center text-slate-500">
      <Plane className="h-5 w-5" aria-label={`${airline} logo unavailable`} />
    </div>
  );
};

export default AirlineLogo;
