import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plane, Building, Car, Package, Star, ArrowRight, Shield, Clock, Headphones, TrendingDown, ArrowRightLeft, Sparkles, Zap, ChevronDown, Users, Minus, Plus, BedDouble, MapPin, Loader2 } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatBot from '../components/common/Chatbot';
import api from '../utils/api';
import { deals, testimonials, popularCities } from '../data/mockData';
import { airports } from '../data/airports';
import { format } from 'date-fns';
import LocationAutocomplete from '../components/common/LocationAutocomplete';

interface CabAirport {
  name: string;
  code: string;
  city: string;
  coords: [number, number];
  countryCode: string;
}

interface CabSuggestion {
  id: string;
  title: string;
  subtitle: string;
  value: string;
  coords?: [number, number];
  airport?: CabAirport;
}

const CAB_AIRPORTS: CabAirport[] = airports;

const CAB_POPULAR_DESTINATIONS: Record<string, Array<{ name: string; subtitle: string; coords: [number, number] }>> = {
  DEL: [
    { name: 'India Gate, New Delhi', subtitle: 'Landmark near Central Delhi', coords: [28.6129, 77.2295] },
    { name: 'Connaught Place, New Delhi', subtitle: 'Central Delhi', coords: [28.6304, 77.2177] },
    { name: 'Red Fort, Old Delhi', subtitle: 'Historic landmark', coords: [28.6562, 77.241] },
    { name: 'Qutub Minar, New Delhi', subtitle: 'Mehrauli', coords: [28.5245, 77.1855] },
    { name: 'Cyber City, Gurugram', subtitle: 'Business district', coords: [28.495, 77.0895] },
    { name: 'Noida Sector 62, Uttar Pradesh', subtitle: 'Noida', coords: [28.6219, 77.3639] }
  ],
  BOM: [
    { name: 'Taj Mahal Palace, Mumbai', subtitle: 'Apollo Bandar, Colaba', coords: [18.921778, 72.8332848] },
    { name: 'Gateway of India, Mumbai', subtitle: 'Colaba', coords: [18.922, 72.8347] },
    { name: 'Bandra Kurla Complex, Mumbai', subtitle: 'BKC', coords: [19.0607, 72.8686] },
    { name: 'Juhu Beach, Mumbai', subtitle: 'Juhu', coords: [19.0988, 72.8267] },
    { name: 'Nariman Point, Mumbai', subtitle: 'South Mumbai', coords: [18.9269, 72.8224] }
  ],
  BLR: [
    { name: 'MG Road, Bengaluru', subtitle: 'Central Bengaluru', coords: [12.974, 77.601] },
    { name: 'Indiranagar, Bengaluru', subtitle: 'East Bengaluru', coords: [12.9784, 77.6408] },
    { name: 'Whitefield, Bengaluru', subtitle: 'IT corridor', coords: [12.9698, 77.75] },
    { name: 'Electronic City, Bengaluru', subtitle: 'South Bengaluru', coords: [12.8399, 77.677] }
  ],
  HYD: [
    { name: 'HITEC City, Hyderabad', subtitle: 'Madhapur', coords: [17.4435, 78.3772] },
    { name: 'Charminar, Hyderabad', subtitle: 'Old City', coords: [17.3616, 78.4747] },
    { name: 'Gachibowli, Hyderabad', subtitle: 'Financial district', coords: [17.44, 78.35] }
  ]
};

const normalizeText = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const getLocalCabDropoffSuggestions = (query: string, airport: CabAirport): CabSuggestion[] => {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  return (CAB_POPULAR_DESTINATIONS[airport.code] || [])
    .filter(destination => normalizeText(`${destination.name} ${destination.subtitle}`).includes(normalizedQuery))
    .map(destination => ({
      id: `local-${airport.code}-${destination.name}`,
      title: destination.name.split(',')[0],
      subtitle: destination.subtitle,
      value: destination.name,
      coords: destination.coords
    }));
};

const findCabAirport = (value: string) => {
  const normalized = normalizeText(value);
  if (!normalized) return null;

  return (
    CAB_AIRPORTS.find(airport => {
      const searchable = normalizeText(`${airport.city} ${airport.name} ${airport.code}`);
      return searchable.includes(normalized) || normalized.includes(airport.code.toLowerCase()) || normalized.includes(normalizeText(airport.city));
    }) || null
  );
};

const cabSearchViewbox = (airport: CabAirport) => {
  const [lat, lng] = airport.coords;
  const delta = airport.countryCode === 'in' ? 1.4 : 0.7;
  return `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
};

const CabAutocomplete: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onSelect?: (suggestion: CabSuggestion) => void;
  placeholder: string;
  mode: 'pickup' | 'dropoff';
  airport?: CabAirport | null;
}> = ({ value, onChange, onSelect, placeholder, mode, airport }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<CabSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const query = value.trim();

    if (!isOpen) return;

    if (mode === 'pickup') {
      const normalized = normalizeText(query);
      setSuggestions(
        CAB_AIRPORTS.filter(airport => {
          if (!normalized) return true;
          return normalizeText(`${airport.city} ${airport.name} ${airport.code}`).includes(normalized);
        }).map(airport => ({
          id: airport.code,
          title: `${airport.city} (${airport.code})`,
          subtitle: airport.name,
          value: `${airport.city} (${airport.code})`,
          coords: airport.coords,
          airport
        }))
      );
      return;
    }

    if (query.length < 2 || !airport) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const localSuggestions = getLocalCabDropoffSuggestions(query, airport);
    setSuggestions(localSuggestions);

    const controller = new AbortController();
    const delay = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          q: `${query}, ${airport.city}`,
          limit: '7',
          addressdetails: '1',
          dedupe: '1',
          viewbox: cabSearchViewbox(airport),
          countrycodes: airport.countryCode,
          'accept-language': 'en'
        });

        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal
        });
        const results = await response.json();
        const remoteSuggestions = (Array.isArray(results) ? results : [])
            .map((result: any): CabSuggestion | null => {
              const lat = Number.parseFloat(result.lat);
              const lon = Number.parseFloat(result.lon);
              if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

              const displayName = String(result.display_name || '');
              const [title, ...rest] = displayName.split(',').map(part => part.trim()).filter(Boolean);
              return {
                id: String(result.place_id || `${lat}-${lon}-${displayName}`),
                title: title || query,
                subtitle: rest.slice(0, 3).join(', '),
                value: displayName,
                coords: [lat, lon]
              };
            })
            .filter(Boolean) as CabSuggestion[];
        const existingNames = new Set(localSuggestions.map(suggestion => normalizeText(suggestion.value)));
        setSuggestions([
          ...localSuggestions,
          ...remoteSuggestions.filter(suggestion => !existingNames.has(normalizeText(suggestion.value)))
        ].slice(0, 7));
      } catch (error: any) {
        if (error?.name !== 'AbortError') setSuggestions(localSuggestions);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(delay);
    };
  }, [airport, isOpen, mode, value]);

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        type="text"
        value={value}
        onChange={event => {
          onChange(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        required
        className="block w-full text-lg font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5"
      />

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 rounded-2xl shadow-2xl border max-h-64 overflow-y-auto bg-slate-800/95 backdrop-blur-xl border-white/10 shadow-black/40">
          {loading && (
            <div className="px-4 py-3 text-sm text-gray-300 font-bold flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              Searching near {airport?.city || 'selected airport'}...
            </div>
          )}

          {!loading && suggestions.length === 0 && (
            <div className="px-4 py-3 text-sm text-gray-400">
              {mode === 'dropoff' && !airport ? 'Select pickup airport first.' : 'Start typing for suggestions.'}
            </div>
          )}

          {suggestions.map(suggestion => (
              <button
                key={suggestion.id}
                type="button"
                className="w-full text-left px-4 py-3 border-b last:border-0 border-white/5 flex items-start gap-3 hover:bg-white/10 transition-colors"
                onClick={() => {
                  onChange(suggestion.value);
                  onSelect?.(suggestion);
                  setIsOpen(false);
                }}
              >
                {mode === 'pickup' ? <Plane className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" /> : <MapPin className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />}
                <span className="min-w-0">
                  <span className="block font-bold text-white truncate">{suggestion.title}</span>
                  <span className="block text-xs text-gray-400 truncate">{suggestion.subtitle}</span>
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<string>('flights');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab && ['flights', 'hotels', 'cabs'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [location.search]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departDate, setDepartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [returnDate, setReturnDate] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [tripType, setTripType] = useState<'oneWay' | 'roundTrip'>('oneWay');
  const [travellers, setTravellers] = useState(1);
  const [cabinClass, setCabinClass] = useState<'economy' | 'premium' | 'business' | 'first'>('economy');
  const [showPaxDropdown, setShowPaxDropdown] = useState(false);
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [hotelGuests, setHotelGuests] = useState(2);
  const [hotelRooms, setHotelRooms] = useState(1);
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [selectedCabAirport, setSelectedCabAirport] = useState<CabAirport | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<[number, number] | null>(null);

  const paxRef = useRef<HTMLDivElement>(null);
  const guestRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paxRef.current && !paxRef.current.contains(e.target as Node)) setShowPaxDropdown(false);
      if (guestRef.current && !guestRef.current.contains(e.target as Node)) setShowGuestDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cabinLabels: Record<string, string> = { economy: 'Economy', premium: 'Premium', business: 'Business', first: 'First' };

  const swapCities = () => { const t = from; setFrom(to); setTo(t); };

  const handleSearch = () => {
    if (activeTab === 'flights') {
      let url = `/flights?from=${from}&to=${to}&date=${departDate}&passengers=${travellers}&class=${cabinClass}&tripType=${tripType}`;
      if (tripType === 'roundTrip') url += `&returnDate=${returnDate}`;
      navigate(url);
    } else if (activeTab === 'hotels') {
      navigate(`/hotels?city=${destination}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${hotelGuests}&rooms=${hotelRooms}`);
    } else {
      const airport = selectedCabAirport || findCabAirport(pickup);
      const params = new URLSearchParams({
        pickup: airport ? `${airport.city} (${airport.code})` : pickup,
        dropoff
      });

      if (dropoffCoords) {
        params.set('dropoffLat', String(dropoffCoords[0]));
        params.set('dropoffLng', String(dropoffCoords[1]));
      }

      navigate(`/cabs?${params.toString()}`);
    }
  };

  const handleBentoClick = (e: React.MouseEvent, tabId: string) => {
    if (['flights', 'hotels', 'cabs'].includes(tabId)) {
      e.preventDefault();
      setActiveTab(tabId);
      searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Navbar />

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative overflow-hidden" style={{ minHeight: '620px' }}>
        <div className="absolute inset-0 z-0">
          <img src="/images/hero-bg.jpeg" alt="Airplane taking off at night" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f8f9fb] via-transparent to-transparent" />
        </div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl z-[1]" />
        <div className="absolute bottom-20 right-20 w-60 h-60 bg-orange-500/8 rounded-full blur-3xl z-[1]" />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

            {/* LEFT */}
            <div className="text-white anim-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2 mb-6">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-medium text-gray-300">AI-Powered Travel Planning</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] mb-5">
                Travel <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Smarter,</span>
                <br />Not Harder.
              </h1>

              <p className="text-lg text-gray-400 mb-8 max-w-md leading-relaxed">
                Compare prices across 100+ providers. Book flights, hotels & cabs — all in one place.
              </p>

              <div className="flex gap-8 mb-8">
                {[{ val: '2M+', label: 'Travelers' }, { val: '500+', label: 'Routes' }, { val: '4.8★', label: 'Rating' }].map((s, i) => (
                  <div key={i}>
                    <p className="text-2xl font-bold text-white">{s.val}</p>
                    <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                {['Instant Confirmation', 'Free Cancellation', '24/7 Support'].map((t, i) => (
                  <span key={i} className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />{t}
                  </span>
                ))}
              </div>
            </div>

            {/* RIGHT — Glass Search */}
            <div className="anim-fade-up" style={{ animationDelay: '150ms' }}>
              <form ref={searchRef} onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="glass rounded-3xl p-6 md:p-7 shadow-2xl shadow-black/20">
                {/* Tabs */}
                <div className="flex bg-white/5 rounded-2xl p-1 mb-6">
                  {[
                    { id: 'flights', label: 'Flights', icon: <Plane className="h-4 w-4" /> },
                    { id: 'hotels', label: 'Hotels', icon: <Building className="h-4 w-4" /> },
                    { id: 'cabs', label: 'Cabs', icon: <Car className="h-4 w-4" /> },
                  ].map(tab => (
                    <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}>{tab.icon} {tab.label}</button>
                  ))}
                </div>

                {/* FLIGHTS */}
                {activeTab === 'flights' && (
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      {(['oneWay', 'roundTrip'] as const).map(t => (
                        <label key={t} className="flex items-center cursor-pointer">
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mr-2 ${tripType === t ? 'border-amber-400' : 'border-gray-600'}`}>
                            {tripType === t && <div className="w-2 h-2 rounded-full bg-amber-400" />}
                          </div>
                          <input type="radio" name="trip" checked={tripType === t} onChange={() => setTripType(t)} className="sr-only" />
                          <span className={`text-sm font-medium ${tripType === t ? 'text-white' : 'text-gray-500'}`}>
                            {t === 'oneWay' ? 'One Way' : 'Round Trip'}
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="relative">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:bg-white/8 transition-colors">
                          <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">From</label>
                          <LocationAutocomplete value={from} onChange={(val) => setFrom(val)} placeholder="Delhi (DEL)" type="flights" theme="dark" required
                            className="block w-full text-lg font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5" />
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:bg-white/8 transition-colors">
                          <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">To</label>
                          <LocationAutocomplete value={to} onChange={(val) => setTo(val)} placeholder="Mumbai (BOM)" type="flights" theme="dark" required
                            className="block w-full text-lg font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5" />
                        </div>
                      </div>
                      <button type="button" onClick={swapCities}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 hover:bg-amber-400 transition-all hover:rotate-180 duration-300 hidden md:flex">
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className={`grid ${tripType === 'roundTrip' ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Departure</label>
                        <input type="date" value={departDate} onChange={e => setDepartDate(e.target.value)}
                          min={new Date().toLocaleDateString('en-CA')}
                          className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                      </div>
                      {tripType === 'roundTrip' && (
                        <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Return</label>
                          <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)}
                            min={departDate || new Date().toLocaleDateString('en-CA')}
                            className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                        </div>
                      )}
                      <div className="relative" ref={paxRef}>
                        <button type="button" onClick={() => setShowPaxDropdown(!showPaxDropdown)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-left hover:bg-white/8 transition-colors">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Travellers & Class</label>
                          <div className="flex items-center justify-between mt-0.5">
                            <div className="flex items-baseline gap-1">
                              <span className="text-xl font-bold text-white">{travellers}</span>
                              <span className="text-xs text-gray-500">pax · {cabinLabels[cabinClass]}</span>
                            </div>
                            <ChevronDown className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${showPaxDropdown ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                        {showPaxDropdown && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 z-50 shadow-2xl shadow-black/40 animate-in fade-in slide-in-from-top-2 duration-200">
                            {/* Passengers */}
                            <div className="mb-4">
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Passengers</p>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-amber-400" />
                                  <span className="text-sm font-medium text-white">Adults</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button type="button" onClick={() => setTravellers(Math.max(1, travellers - 1))}
                                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                    disabled={travellers <= 1}>
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="text-base font-bold text-white w-6 text-center">{travellers}</span>
                                  <button type="button" onClick={() => setTravellers(Math.min(9, travellers + 1))}
                                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                    disabled={travellers >= 9}>
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                            {/* Cabin Class */}
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Cabin Class</p>
                              <div className="grid grid-cols-2 gap-1.5">
                                {(['economy', 'premium', 'business', 'first'] as const).map(c => (
                                  <button key={c} type="button" onClick={() => setCabinClass(c)}
                                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 ${
                                      cabinClass === c
                                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30'
                                        : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                    }`}>{cabinLabels[c]}</button>
                                ))}
                              </div>
                            </div>
                            <button type="button" onClick={() => setShowPaxDropdown(false)}
                              className="w-full mt-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg text-xs font-bold transition-colors">Done</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* HOTELS */}
                {activeTab === 'hotels' && (
                  <div className="space-y-4">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                      <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">City or Hotel</label>
                      <LocationAutocomplete placeholder="Where do you want to stay?" value={destination} onChange={(val) => setDestination(val)} type="hotels" theme="dark" required
                        className="block w-full text-lg font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Check-in</label>
                        <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                          min={new Date().toLocaleDateString('en-CA')}
                          className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Check-out</label>
                        <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                          min={checkIn || new Date().toLocaleDateString('en-CA')}
                          className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                      </div>
                    </div>
                    {/* Guests & Rooms */}
                    <div className="relative" ref={guestRef}>
                      <button type="button" onClick={() => setShowGuestDropdown(!showGuestDropdown)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-left hover:bg-white/8 transition-colors">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Guests & Rooms</label>
                        <div className="flex items-center justify-between mt-0.5">
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold text-white">{hotelGuests}</span>
                            <span className="text-xs text-gray-500">guest{hotelGuests > 1 ? 's' : ''} · {hotelRooms} room{hotelRooms > 1 ? 's' : ''}</span>
                          </div>
                          <ChevronDown className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${showGuestDropdown ? 'rotate-180' : ''}`} />
                        </div>
                      </button>
                      {showGuestDropdown && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 z-50 shadow-2xl shadow-black/40">
                          {/* Guests */}
                          <div className="mb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-rose-400" />
                                <span className="text-sm font-medium text-white">Guests</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={() => setHotelGuests(Math.max(1, hotelGuests - 1))}
                                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                  disabled={hotelGuests <= 1}>
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="text-base font-bold text-white w-6 text-center">{hotelGuests}</span>
                                <button type="button" onClick={() => setHotelGuests(Math.min(10, hotelGuests + 1))}
                                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                  disabled={hotelGuests >= 10}>
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                          {/* Rooms */}
                          <div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <BedDouble className="h-4 w-4 text-rose-400" />
                                <span className="text-sm font-medium text-white">Rooms</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={() => setHotelRooms(Math.max(1, hotelRooms - 1))}
                                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                  disabled={hotelRooms <= 1}>
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="text-base font-bold text-white w-6 text-center">{hotelRooms}</span>
                                <button type="button" onClick={() => setHotelRooms(Math.min(5, hotelRooms + 1))}
                                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                                  disabled={hotelRooms >= 5}>
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                          <button type="button" onClick={() => setShowGuestDropdown(false)}
                            className="w-full mt-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-lg text-xs font-bold transition-colors">Done</button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CABS */}
                {activeTab === 'cabs' && (
                  <div className="space-y-4">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                      <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Pickup
                      </label>
                      <CabAutocomplete
                        placeholder="Airport / Station"
                        value={pickup}
                        mode="pickup"
                        onChange={(val) => {
                          setPickup(val);
                          const airport = findCabAirport(val);
                          setSelectedCabAirport(airport);
                          setDropoffCoords(null);
                        }}
                        onSelect={(suggestion) => {
                          setSelectedCabAirport(suggestion.airport || null);
                          setDropoff('');
                          setDropoffCoords(null);
                        }}
                      />
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                      <label className="text-[10px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400" /> Drop-off
                      </label>
                      <CabAutocomplete
                        placeholder={selectedCabAirport ? `Search near ${selectedCabAirport.city}` : 'Select pickup first'}
                        value={dropoff}
                        mode="dropoff"
                        airport={selectedCabAirport || findCabAirport(pickup)}
                        onChange={(val) => {
                          setDropoff(val);
                          setDropoffCoords(null);
                        }}
                        onSelect={(suggestion) => {
                          setDropoffCoords(suggestion.coords || null);
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* SEARCH */}
                <button type="submit"
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white py-4 rounded-xl font-bold text-base transition-all duration-300 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/35 transform hover:scale-[1.02]">
                  <Zap className="h-4 w-4" /> Search {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ SERVICES BENTO ═══════════════ */}
      <section className="max-w-[1200px] mx-auto px-4 -mt-6 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { id: 'flights', icon: Plane, label: 'Flights', desc: 'Domestic & International', count: '200+ Airlines', href: '/flights', gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/25', image: 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?w=400&q=80' },
            { id: 'hotels', icon: Building, label: 'Hotels', desc: 'Budget to 5-Star Luxury', count: '50K+ Properties', href: '/hotels', gradient: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-500/25', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80' },
            { id: 'cabs', icon: Car, label: 'Cabs', desc: 'Airport & City Rides', count: '15+ Cities', href: '/cabs', gradient: 'from-violet-500 to-indigo-600', shadow: 'shadow-violet-500/25', image: 'https://images.unsplash.com/photo-1490902931801-d6f80ca94f0c?w=400&q=80' },
            { id: 'packages', icon: Package, label: 'Packages', desc: 'All-Inclusive Holidays', count: '100+ Packages', href: '/flights', gradient: 'from-sky-500 to-cyan-600', shadow: 'shadow-sky-500/25', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80' },
          ].map((s, i) => (
            <Link key={i} to={s.href} onClick={(e) => handleBentoClick(e, s.id)}
              className="group relative rounded-2xl overflow-hidden h-44 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1">
              {/* Background image */}
              <img src={s.image} alt={s.label} onError={(e) => { e.currentTarget.style.display = 'none'; }} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              {/* Gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br ${s.gradient} opacity-80 group-hover:opacity-85 transition-opacity`} />
              {/* Content */}
              <div className="relative h-full p-5 flex flex-col justify-between text-white">
                <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                  <s.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-lg">{s.label}</p>
                  <p className="text-[11px] text-white/70">{s.desc}</p>
                  <p className="text-[10px] text-white/50 font-mono font-bold mt-1">{s.count}</p>
                </div>
              </div>
              {/* Arrow */}
              <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                <ArrowRight className="h-3.5 w-3.5 text-white" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════ TRENDING ═══════════════ */}
      <section className="py-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Explore</p>
              <h2 className="text-3xl font-bold text-gray-900">Trending Destinations</h2>
            </div>
            <Link to="/flights" className="text-sm font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 stagger">
            {popularCities.map((city, i) => (
              <Link key={i} to={`/flights?to=${city.name}`}
                className="group rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 anim-fade-up" style={{ opacity: 0 }}>
                <div className="relative h-40 overflow-hidden">
                  <img src={(city as any).image} alt={city.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="font-bold text-base drop-shadow-lg">{city.name}</p>
                    <p className="text-[10px] text-gray-300 font-mono font-bold">{city.code}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ DEALS ═══════════════ */}
      <section className="bg-white py-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Limited Time</p>
              <h2 className="text-3xl font-bold text-gray-900">Exclusive Deals</h2>
            </div>
            <Link to="/flights" className="text-sm font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">See all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {deals.map(deal => (
              <div key={deal.id} className="group rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 cursor-pointer">
                <div className="relative h-52 overflow-hidden">
                  <img src={deal.image} alt={deal.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg">{deal.discount}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-bold text-lg drop-shadow-lg">{deal.title}</h3>
                    <p className="text-xs text-gray-300 mt-0.5">{deal.subtitle}</p>
                  </div>
                </div>
                <div className="bg-white p-4 flex justify-between items-center border border-gray-100">
                  <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-lg font-mono font-bold">{deal.code}</span>
                  <span className="text-amber-600 text-sm font-bold">Grab Deal →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY FLYEASY ═══════════════ */}
      <section className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
        <div className="max-w-[1200px] mx-auto px-4 relative">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Why Choose Us</p>
            <h2 className="text-4xl font-bold mb-3">Built Different.</h2>
            <p className="text-gray-500 max-w-md mx-auto">We're not just another booking platform.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: TrendingDown, title: 'Best Prices', desc: 'Compare across 100+ providers', color: 'text-amber-400' },
              { icon: Shield, title: 'Secure Payments', desc: 'Bank-grade 256-bit encryption', color: 'text-orange-400' },
              { icon: Clock, title: 'Instant Confirm', desc: 'E-tickets delivered instantly', color: 'text-yellow-400' },
              { icon: Headphones, title: '24/7 Support', desc: 'Human support, always', color: 'text-amber-300' },
            ].map((item, i) => (
              <div key={i} className="glass rounded-2xl p-6 group hover:bg-white/10 transition-all duration-300">
                <item.icon className={`h-7 w-7 ${item.color} mb-4 group-hover:scale-110 transition-transform`} />
                <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIALS ═══════════════ */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Reviews</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Loved by Travelers</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map(t => (
              <div key={t.id} className="card-elevated p-7 hover:shadow-2xl">
                <div className="flex items-center mb-4 gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < t.rating ? 'text-amber-400 fill-current' : 'text-gray-200'}`} />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed text-sm">"{t.text}"</p>
                <div className="flex items-center border-t border-gray-100 pt-4">
                  <span className="text-2xl mr-3">{t.avatar}</span>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA ═══════════════ */}
      <section className="max-w-[1200px] mx-auto px-4 pb-20">
        <div className="relative rounded-3xl overflow-hidden" style={{ minHeight: '280px' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 anim-gradient" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-xl" />
          <div className="relative p-10 md:p-16 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready for Your Next Trip?</h2>
            <p className="text-amber-100 mb-8 max-w-md mx-auto">Join 2M+ travelers who book smarter with FlyEasy.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/flights" className="bg-white text-amber-700 hover:bg-amber-50 px-8 py-4 rounded-xl font-bold text-base transition-all transform hover:scale-105 shadow-xl">Start Exploring</Link>
              <Link to="/dashboard" className="border-2 border-white/30 hover:border-white text-white px-8 py-4 rounded-xl font-bold text-base transition-all hover:bg-white/10">My Dashboard</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default HomePage;
