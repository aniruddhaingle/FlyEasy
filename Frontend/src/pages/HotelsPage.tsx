import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building, MapPin, Star, Filter, SlidersHorizontal, Wifi, Coffee, Dumbbell, Waves, Loader2, Zap, ChevronDown, Users, BedDouble, Minus, Plus, X, ExternalLink } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatBot from '../components/common/Chatbot';
import api from '../utils/api';
import { getHotelMedia } from '../data/hotelMedia';
import LocationAutocomplete from '../components/common/LocationAutocomplete';

const HotelCardPhoto = ({ src, name }: { src?: string; name: string }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full min-h-52 flex flex-col items-center justify-center gap-2 px-5 text-slate-500 text-center">
        <Building className="h-8 w-8 text-slate-300" />
        <span className="text-xs font-semibold">Official photos available</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} property`}
      onError={() => setFailed(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
};

const mapAddress = (hotel: any) => `${hotel.name}, ${hotel.location}, ${hotel.city}`;
const mapEmbedUrl = (hotel: any) =>
  `https://www.google.com/maps?q=${encodeURIComponent(mapAddress(hotel))}&output=embed`;
const mapExternalUrl = (hotel: any) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress(hotel))}`;

const HotelsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priceRanges, setPriceRanges] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState<string>('');
  const [budgetMax, setBudgetMax] = useState<string>('');
  const [selectedStars, setSelectedStars] = useState<number[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<string[]>([]);
  const [selectedViews, setSelectedViews] = useState<string[]>([]);
  
  const guestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (guestRef.current && !guestRef.current.contains(e.target as Node)) setShowGuestDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'stars'>('price');
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedMapHotel, setSelectedMapHotel] = useState<any>(null);

  const [actualHotels, setActualHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHotels = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/hotels', { params: { city, limit: 150 } });
      setActualHotels(data.data || []);
    } catch (err) {
      setError('Failed to fetch hotels'); setActualHotels([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchHotels(); }, []);
  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchHotels(); };

  const filteredHotels = useMemo(() => {
    let results = [...actualHotels];

    if (selectedTags.length > 0) {
      results = results.filter(h => {
        let pass = true;
        const suggestedStars = [];
        if (selectedTags.includes('5 Star')) suggestedStars.push(5);
        if (selectedTags.includes('4 Star')) suggestedStars.push(4);
        if (selectedTags.includes('3 Star')) suggestedStars.push(3);
        if (suggestedStars.length > 0 && !suggestedStars.includes(h.stars)) pass = false;
        if (selectedTags.includes('Breakfast Included') && !h.dealTags?.includes('Breakfast Included') && !h.amenities?.some((a:string) => a.toLowerCase().includes('breakfast'))) pass = false;
        if (selectedTags.includes('Rush Deal') && !h.dealTags?.includes('Rush Deal')) pass = false;
        if (selectedTags.includes('Last Minute Deals') && !h.dealTags?.includes('Last Minute Deals')) pass = false;
        return pass;
      });
    }

    if (priceRanges.length > 0) {
      results = results.filter(h => {
        return priceRanges.some(range => {
          if (range === '0-2000') return h.pricePerNight <= 2000;
          if (range === '2000-4500') return h.pricePerNight > 2000 && h.pricePerNight <= 4500;
          if (range === '4500-8000') return h.pricePerNight > 4500 && h.pricePerNight <= 8000;
          if (range === '8000-11500') return h.pricePerNight > 8000 && h.pricePerNight <= 11500;
          if (range === '11500-15000') return h.pricePerNight > 11500 && h.pricePerNight <= 15000;
          if (range === '15000-30000') return h.pricePerNight > 15000 && h.pricePerNight <= 30000;
          if (range === '30000+') return h.pricePerNight > 30000;
          return false;
        });
      });
    }

    if (budgetMin) results = results.filter(h => h.pricePerNight >= parseInt(budgetMin));
    if (budgetMax) results = results.filter(h => h.pricePerNight <= parseInt(budgetMax));

    if (selectedStars.length > 0) {
      results = results.filter(h => selectedStars.includes(h.stars));
    }

    if (minRating > 0) {
      results = results.filter(h => h.rating >= minRating);
    }

    if (selectedPropertyTypes.length > 0) {
      results = results.filter(h => selectedPropertyTypes.includes(h.propertyType));
    }

    if (selectedViews.length > 0) {
      results = results.filter(h => selectedViews.some(v => h.roomViews?.includes(v)));
    }

    results.sort((a, b) => sortBy === 'price' ? a.pricePerNight - b.pricePerNight : sortBy === 'rating' ? (b.rating || 0) - (a.rating || 0) : (b.stars || 0) - (a.stars || 0));
    return results;
  }, [actualHotels, sortBy, selectedTags, priceRanges, budgetMin, budgetMax, selectedStars, minRating, selectedPropertyTypes, selectedViews]);

  const mapHotel = selectedMapHotel && filteredHotels.some(h => (h._id || h.id) === (selectedMapHotel._id || selectedMapHotel.id))
    ? selectedMapHotel
    : filteredHotels[0];

  useEffect(() => {
    if (!showMap) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowMap(false);
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [showMap]);

  const getCount = (filterType: string, value: any) => {
    return actualHotels.filter(h => {
      if (filterType === 'tag') {
        if (value === '5 Star') return h.stars === 5;
        if (value === '4 Star') return h.stars === 4;
        if (value === '3 Star') return h.stars === 3;
        if (value === 'Breakfast Included') return h.dealTags?.includes('Breakfast Included') || h.amenities?.some((a:string) => a.toLowerCase().includes('breakfast'));
        if (value === 'Rush Deal') return h.dealTags?.includes('Rush Deal');
        if (value === 'Last Minute Deals') return h.dealTags?.includes('Last Minute Deals');
      }
      if (filterType === 'priceRange') {
        if (value === '0-2000') return h.pricePerNight <= 2000;
        if (value === '2000-4500') return h.pricePerNight > 2000 && h.pricePerNight <= 4500;
        if (value === '4500-8000') return h.pricePerNight > 4500 && h.pricePerNight <= 8000;
        if (value === '8000-11500') return h.pricePerNight > 8000 && h.pricePerNight <= 11500;
        if (value === '11500-15000') return h.pricePerNight > 11500 && h.pricePerNight <= 15000;
        if (value === '15000-30000') return h.pricePerNight > 15000 && h.pricePerNight <= 30000;
        if (value === '30000+') return h.pricePerNight > 30000;
      }
      if (filterType === 'stars') return h.stars === value;
      if (filterType === 'rating') return h.rating >= value;
      if (filterType === 'propertyType') return h.propertyType === value;
      if (filterType === 'view') return h.roomViews?.includes(value);
      return false;
    }).length;
  };
  
  const toggleArrayItem = (setter: React.Dispatch<React.SetStateAction<any[]>>, item: any) => {
    setter(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };
  
  const CheckboxItem = ({ label, count, checked, onChange }: { label: string, count: number, checked: boolean, onChange: () => void }) => (
    <label className="flex items-center justify-between py-1.5 cursor-pointer group">
      <div className="flex items-center gap-3">
        <input type="checkbox" className="hidden" checked={checked} onChange={onChange} />
        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-blue-500 border-blue-500' : 'border-gray-300 group-hover:border-blue-400'}`}>
          {checked && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
        </div>
        <span className="text-[13px] text-gray-700">{label}</span>
      </div>
      <span className="text-[11px] text-gray-400">({count})</span>
    </label>
  );

  const amenityIcon = (a: string) => {
    const l = a.toLowerCase();
    if (l.includes('wifi')) return <Wifi className="h-3 w-3" />;
    if (l.includes('pool')) return <Waves className="h-3 w-3" />;
    if (l.includes('gym')) return <Dumbbell className="h-3 w-3" />;
    if (l.includes('breakfast') || l.includes('restaurant')) return <Coffee className="h-3 w-3" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      {/* Search Header */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 pt-20 pb-8">
        <form onSubmit={handleSearch} className="max-w-[1100px] mx-auto px-4">
          <h1 className="text-2xl font-bold text-white mb-5 flex items-center gap-2">
            <Building className="h-5 w-5 text-rose-400" /> Search Hotels
          </h1>
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3 bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/8 transition-colors">
                <label className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">City or Hotel</label>
                <LocationAutocomplete
                  value={city}
                  onChange={setCity}
                  placeholder="Mumbai, Taj Palace, Goa..."
                  type="hotels"
                  theme="dark"
                  required
                  className="block w-full text-base font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5"
                />
              </div>
              <div className="md:col-span-2 bg-white/5 border border-white/10 rounded-xl p-3">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Check-in</label>
                <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                  min={new Date().toLocaleDateString('en-CA')}
                  className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
              </div>
              <div className="md:col-span-2 bg-white/5 border border-white/10 rounded-xl p-3">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Check-out</label>
                <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                  min={checkIn || new Date().toLocaleDateString('en-CA')}
                  className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
              </div>
              {/* Guests & Rooms */}
              <div className="md:col-span-3 relative" ref={guestRef}>
                <button type="button" onClick={() => setShowGuestDropdown(!showGuestDropdown)}
                  className="w-full h-full bg-white/5 border border-white/10 rounded-xl p-3 text-left hover:bg-white/8 transition-colors">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Guests & Rooms</label>
                  <div className="flex items-center justify-between mt-0.5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-white">{guests}</span>
                      <span className="text-xs text-gray-500">guest{guests > 1 ? 's' : ''} · {rooms} room{rooms > 1 ? 's' : ''}</span>
                    </div>
                    <ChevronDown className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${showGuestDropdown ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {showGuestDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 z-50 shadow-2xl shadow-black/40" style={{ minWidth: '240px' }}>
                    {/* Guests */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-rose-400" />
                          <span className="text-sm font-medium text-white">Guests</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                            disabled={guests <= 1}>
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-base font-bold text-white w-6 text-center">{guests}</span>
                          <button type="button" onClick={() => setGuests(Math.min(10, guests + 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                            disabled={guests >= 10}>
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
                          <button type="button" onClick={() => setRooms(Math.max(1, rooms - 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                            disabled={rooms <= 1}>
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-base font-bold text-white w-6 text-center">{rooms}</span>
                          <button type="button" onClick={() => setRooms(Math.min(5, rooms + 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30"
                            disabled={rooms >= 5}>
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
              <div className="md:col-span-2 flex items-center">
                <button type="submit"
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-rose-500/25 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2">
                  <Zap className="h-4 w-4" /> Search
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Results */}
      <section className="max-w-[1100px] mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Filters */}
          <div className="lg:w-64 flex-shrink-0">
            <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden w-full mb-3 bg-white p-3 font-bold text-gray-700 text-sm flex items-center justify-center gap-2 border border-gray-200">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <div className={`${showFilters ? 'block' : 'hidden'} lg:block sticky top-20`}>

              {/* Map Explorer */}
              <button type="button" onClick={() => { setSelectedMapHotel(filteredHotels[0] || null); setShowMap(true); }}
                disabled={filteredHotels.length === 0}
                className="w-full h-24 bg-blue-50 rounded-lg mb-6 relative overflow-hidden border border-blue-100 flex items-center justify-center cursor-pointer hover:bg-blue-100/70 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
                <div className="bg-white px-4 py-2 rounded-full border border-blue-200 shadow-sm z-10 font-bold text-blue-600 text-xs flex items-center gap-1">
                  EXPLORE ON MAP <MapPin className="h-3 w-3" />
                </div>
              </button>
              
              <div className="relative mb-6">
                 <input type="text" placeholder="Search for locality / hotel" className="w-full text-sm py-2.5 pl-10 pr-4 border border-gray-200 rounded-md focus:outline-none focus:border-blue-500" />
                 <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>

              {/* Sort By Block */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <h3 className="font-bold text-gray-900 text-sm mb-3">Sort By</h3>
                <div className="flex flex-wrap gap-2">
                  {[{ v: 'price', l: 'Price' }, { v: 'rating', l: 'Rating' }, { v: 'stars', l: 'Stars' }].map(s => (
                    <button key={s.v} onClick={() => setSortBy(s.v as any)}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-all border ${sortBy === s.v ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{s.l}</button>
                  ))}
                </div>
              </div>

              {/* Suggested For You */}
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">Suggested For You</h3>
                {['Rush Deal', 'Last Minute Deals', '5 Star', '4 Star', 'Breakfast Included', '3 Star'].map(tag => (
                  <CheckboxItem key={tag} label={tag} count={getCount('tag', tag)} checked={selectedTags.includes(tag)} onChange={() => toggleArrayItem(setSelectedTags, tag)} />
                ))}
              </div>

              {/* Price Per Night */}
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">Price Per Night</h3>
                {['0-2000', '2000-4500', '4500-8000', '8000-11500', '11500-15000', '15000-30000', '30000+'].map(range => (
                  <CheckboxItem key={range} label={range.replace('-', ' - ₹').replace('0-2000', '₹0 - ₹2000').replace('30000+', '₹30000+')} count={getCount('priceRange', range)} checked={priceRanges.includes(range)} onChange={() => toggleArrayItem(setPriceRanges, range)} />
                ))}
                
                <h4 className="text-gray-700 text-[13px] font-semibold mt-4 mb-2">Your Budget</h4>
                <div className="flex items-center gap-2">
                  <input type="number" placeholder="Min" value={budgetMin} onChange={e => setBudgetMin(e.target.value)} className="w-1/2 border border-gray-200 rounded p-1.5 text-xs text-gray-700" />
                  <span className="text-xs text-gray-400">to</span>
                  <input type="number" placeholder="Max" value={budgetMax} onChange={e => setBudgetMax(e.target.value)} className="w-1/2 border border-gray-200 rounded p-1.5 text-xs text-gray-700" />
                  <button className="bg-blue-400 text-white p-1.5 rounded"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></button>
                </div>
              </div>

              {/* Star Category */}
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">Star Category</h3>
                {[3, 4, 5].map(star => (
                   <CheckboxItem key={star} label={`${star} Star`} count={getCount('stars', star)} checked={selectedStars.includes(star)} onChange={() => toggleArrayItem(setSelectedStars, star)} />
                ))}
              </div>

              {/* User Rating */}
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">User Rating</h3>
                <CheckboxItem label="Excellent: 4.2+" count={getCount('rating', 4.2)} checked={minRating === 4.2} onChange={() => setMinRating(minRating === 4.2 ? 0 : 4.2)} />
                <CheckboxItem label="Very Good: 3.5+" count={getCount('rating', 3.5)} checked={minRating === 3.5} onChange={() => setMinRating(minRating === 3.5 ? 0 : 3.5)} />
                <CheckboxItem label="Good: 3+" count={getCount('rating', 3.0)} checked={minRating === 3.0} onChange={() => setMinRating(minRating === 3.0 ? 0 : 3.0)} />
              </div>

              {/* Property Type */}
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">Property Type</h3>
                {['Apartment', 'Hotel', 'Villa', 'Resort', 'Homestay'].map(type => (
                   <CheckboxItem key={type} label={type} count={getCount('propertyType', type)} checked={selectedPropertyTypes.includes(type)} onChange={() => toggleArrayItem(setSelectedPropertyTypes, type)} />
                ))}
              </div>

              {/* Room Views */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 text-[15px] mb-3">Room Views</h3>
                {['Garden View', 'City View', 'Sea View', 'Pool View'].map(view => (
                   <CheckboxItem key={view} label={view} count={getCount('view', view)} checked={selectedViews.includes(view)} onChange={() => toggleArrayItem(setSelectedViews, view)} />
                ))}
              </div>

            </div>
          </div>

          {/* Cards */}
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-500 mb-4">{filteredHotels.length} hotel{filteredHotels.length !== 1 ? 's' : ''} found</p>

            {loading ? (
              <div className="card-elevated p-16 text-center flex flex-col items-center">
                <Loader2 className="h-8 w-8 text-rose-500 animate-spin mb-3" />
                <p className="text-gray-400 font-medium text-sm">Finding best hotels...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 rounded-2xl p-6 text-center text-red-500 font-medium border border-red-100">{error}</div>
            ) : filteredHotels.length === 0 ? (
              <div className="card-elevated p-16 text-center">
                <Building className="h-12 w-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-1">No hotels found</h3>
                <p className="text-gray-400 text-sm">Try adjusting your search</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredHotels.map((h: any) => {
                  const media = getHotelMedia(h.name, h.city);
                  return (
                  <div key={h.id || h._id} className="card-elevated overflow-hidden group">
                    <div className="flex flex-col md:flex-row">
                      <div className="md:w-64 h-52 md:h-auto overflow-hidden flex-shrink-0 bg-slate-100">
                        <HotelCardPhoto src={media.photos[0]} name={h.name} />
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex items-center gap-0.5 mb-1">
                          {[...Array(h.stars || 0)].map((_: any, i: number) => (
                            <Star key={i} className="h-3 w-3 text-amber-400 fill-current" />
                          ))}
                        </div>
                        <h3 className="font-bold text-gray-900 text-lg mb-0.5">{h.name}</h3>
                        <p className="text-xs text-gray-400 flex items-center mb-2"><MapPin className="h-3 w-3 mr-1" />{h.location}, {h.city}</p>
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{h.description}</p>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="bg-amber-600 text-white text-xs font-bold px-2 py-1 rounded-lg">{h.rating}</span>
                          <span className="text-xs text-gray-400">{h.reviews?.toLocaleString()} reviews</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {h.amenities && h.amenities.slice(0, 4).map((a: string, i: number) => (
                            <span key={i} className="text-[10px] bg-gray-50 text-gray-400 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                              {amenityIcon(a)} {a}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="md:w-44 bg-gray-50/50 group-hover:bg-rose-50/50 transition-colors p-5 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-gray-100">
                        <p className="text-xl font-bold text-gray-900">{h.currency}{h.pricePerNight?.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400 mb-3">per night</p>
                        <Link to={`/hotel/${h.id || h._id}`}
                          className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white py-2.5 rounded-xl font-bold text-sm text-center shadow-md shadow-rose-500/20 transition-all transform hover:scale-[1.02]">
                          View Details
                        </Link>
                        {media.sourceUrl && !media.representative && (
                          <a href={media.sourceUrl} target="_blank" rel="noreferrer"
                            className="mt-3 text-[10px] text-gray-400 hover:text-blue-600 text-center">
                            Photo source
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );})}
              </div>
            )}
          </div>
        </div>
      </section>

      {showMap && mapHotel && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm p-3 md:p-7 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Explore hotels on map">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-6xl h-[min(760px,92vh)] flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-gray-900 text-lg">Hotels on map</h2>
                <p className="text-xs text-gray-500">{filteredHotels.length} matching properties</p>
              </div>
              <button type="button" onClick={() => setShowMap(false)} aria-label="Close map"
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 flex flex-col md:flex-row">
              <div className="md:w-[330px] border-b md:border-b-0 md:border-r border-gray-100 overflow-y-auto max-h-48 md:max-h-none">
                {filteredHotels.map((hotel: any) => {
                  const selected = (hotel._id || hotel.id) === (mapHotel._id || mapHotel.id);
                  return (
                    <button key={hotel._id || hotel.id} type="button" onClick={() => setSelectedMapHotel(hotel)}
                      className={`w-full p-4 border-b border-gray-100 text-left transition-colors ${selected ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50 border-l-4 border-l-transparent'}`}>
                      <p className="text-sm font-bold text-gray-900">{hotel.name}</p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><MapPin className="h-3 w-3" /> {hotel.location}, {hotel.city}</p>
                      <p className="text-sm font-bold text-gray-800 mt-2">{hotel.currency}{hotel.pricePerNight?.toLocaleString()} <span className="font-normal text-gray-400 text-xs">/ night</span></p>
                    </button>
                  );
                })}
              </div>
              <div className="flex-1 flex flex-col min-h-0">
                <iframe
                  title={`Map of ${mapHotel.name}`}
                  src={mapEmbedUrl(mapHotel)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full flex-1 border-0"
                />
                <div className="border-t border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="font-bold text-gray-900">{mapHotel.name}</p>
                    <p className="text-xs text-gray-500">{mapAddress(mapHotel)}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={mapExternalUrl(mapHotel)} target="_blank" rel="noreferrer"
                      className="border border-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-1 hover:bg-gray-50">
                      Open map <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <Link to={`/hotel/${mapHotel.id || mapHotel._id}`} onClick={() => setShowMap(false)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700">
                      View hotel
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <ChatBot />
    </div>
  );
};

export default HotelsPage;
