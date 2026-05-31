import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plane, ArrowRightLeft, Filter, SlidersHorizontal, Loader2, ChevronDown, Zap, Users, Minus, Plus, CheckCircle, ArrowRight } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatBot from '../components/common/Chatbot';
import api from '../utils/api';
import { airports } from '../data/airports';
import AirlineLogo from '../components/common/AirlineLogo';

const AutocompleteInput = ({ label, value, onChange, placeholder, colorClass }: any) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = value
    ? airports.filter(airport =>
        airport.city.toLowerCase().includes(value.toLowerCase()) ||
        airport.code.toLowerCase().includes(value.toLowerCase()) ||
        airport.name.toLowerCase().includes(value.toLowerCase())
      )
    : airports.filter(airport => airport.popular).slice(0, 30);
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/8 transition-colors relative h-full" ref={wrapperRef}>
      <label className={`text-[10px] font-bold ${colorClass} uppercase tracking-wider`}>{label}</label>
      <input type="text" value={value} onChange={e => { onChange(e.target.value); setShowSuggestions(true); }} onFocus={() => setShowSuggestions(true)}
        placeholder={placeholder} className="block w-full text-base font-bold text-white bg-transparent outline-none placeholder-gray-600 mt-0.5" required />
      {showSuggestions && filtered.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl border border-white/15 rounded-2xl p-2 z-50 shadow-2xl overflow-hidden shadow-black/40 max-h-60 overflow-y-auto w-64 md:w-full">
          {filtered.map(airport => (
            <button key={airport.code} type="button" onClick={() => { onChange(`${airport.city} (${airport.code})`); setShowSuggestions(false); }}
              className="w-full text-left px-3 py-2 hover:bg-white/10 rounded-lg flex items-center gap-3 transition-colors">
              <Plane className="h-4 w-4 text-teal-300" />
              <div>
                <p className="font-bold text-white text-sm">{airport.city}</p>
                <p className="text-[10px] text-gray-400 font-mono">{airport.code} · {airport.name}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const parseDuration = (dur: string) => {
  if (!dur) return 0;
  let h = 0, m = 0;
  const hMatch = dur.match(/(\d+)h/);
  const mMatch = dur.match(/(\d+)m/);
  if (hMatch) h = parseInt(hMatch[1]);
  if (mMatch) m = parseInt(mMatch[1]);
  return h * 60 + m;
};

const formatDuration = (mins: number) => {
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

const FlightsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const initialFrom = searchParams.get('from') || '';
  const initialTo = searchParams.get('to') || '';
  const initialDate = searchParams.get('date') || searchParams.get('departureDate') || '';
  const initialReturnDate = searchParams.get('returnDate') || '';
  const initialTripType = (searchParams.get('tripType') as 'oneWay' | 'roundTrip') || 'oneWay';
  const initialClass = (searchParams.get('class') as any) || 'economy';
  const initialPassengers = Number(searchParams.get('passengers')) || 1;

  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [date, setDate] = useState(initialDate);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [tripType, setTripType] = useState<'oneWay' | 'roundTrip'>(initialTripType);
  const [passengers, setPassengers] = useState(initialPassengers);
  const [cabinClass, setCabinClass] = useState<'economy' | 'premium' | 'business' | 'first'>(initialClass);
  const [showPaxDropdown, setShowPaxDropdown] = useState(false);
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'rating'>('price');
  const paxRef = useRef<HTMLDivElement>(null);
  
  const cabinLabels: Record<string, string> = { economy: 'Economy', premium: 'Premium Economy', business: 'Business', first: 'First Class' };

  // Core Search State
  const [outboundFlights, setOutboundFlights] = useState<any[]>([]);
  const [returnFlightsData, setReturnFlightsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Dual-stage selection flow state
  const [step, setStep] = useState<1 | 2>(1); // 1 = Outbound, 2 = Return
  const [selectedOutbound, setSelectedOutbound] = useState<any>(null);
  const [selectedReturn, setSelectedReturn] = useState<any>(null);
  const [returnCabinClass, setReturnCabinClass] = useState<'economy' | 'premium' | 'business' | 'first'>(initialClass);

  // Filters
  const [stopsFilter, setStopsFilter] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paxRef.current && !paxRef.current.contains(e.target as Node)) setShowPaxDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchFlights = async () => {
    setLoading(true); setError('');
    try {
      // 1. Fetch Outbound
      const { data: outData } = await api.get('/flights', { params: { from, to } });
      setOutboundFlights(outData.data || []);
      
      // 2. Fetch Return if round-trip
      if (tripType === 'roundTrip') {
        const { data: retData } = await api.get('/flights', { params: { from: to, to: from } });
        setReturnFlightsData(retData.data || []);
      }
      
      // Reset selections & push to step 1
      setSelectedOutbound(null);
      setSelectedReturn(null);
      setStep(1);

    } catch (err) {
      setError('Failed to fetch flights'); 
      setOutboundFlights([]);
      setReturnFlightsData([]);
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchFlights(); }, []);

  const swapLocations = () => { setFrom(to); setTo(from); };
  
  const handleSearch = (e: React.FormEvent) => { 
    e.preventDefault(); 
    fetchFlights(); 
  };

  // The active list shown to user depends on the UI step:
  const isReturnStep = step === 2 && tripType === 'roundTrip';
  const rawFlights = isReturnStep ? returnFlightsData : outboundFlights;
  const activeCabinClass = isReturnStep ? returnCabinClass : cabinClass;

  const filteredFlights = useMemo(() => {
    let results = [...rawFlights];
    if (stopsFilter !== null) results = results.filter(f => f.stops === stopsFilter);
    
    results.sort((a, b) => {
      if (sortBy === 'price') return (a.prices?.[activeCabinClass] || a.price) - (b.prices?.[activeCabinClass] || b.price);
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'duration') return parseDuration(a.duration) - parseDuration(b.duration);
      return 0;
    });
    return results;
  }, [rawFlights, stopsFilter, sortBy, activeCabinClass]);

  const handleSelectFlight = (flight: any) => {
    if (tripType === 'oneWay') {
      // Direct pass-through to checkout
      navigate(`/booking`, { 
        state: { 
          tripType: 'oneWay', 
          outboundFlight: flight, 
          outboundClass: cabinClass, 
          passengers,
          date
        } 
      });
      return;
    }

    // Round Trip Flow
    if (step === 1) {
      setSelectedOutbound(flight);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setSelectedReturn(flight);
    }
  };

  const handleContinueToCheckout = () => {
    if (!selectedOutbound || !selectedReturn) return;
    navigate(`/booking`, {
      state: {
        tripType: 'roundTrip',
        outboundFlight: selectedOutbound,
        outboundClass: cabinClass,
        returnFlight: selectedReturn,
        returnClass: returnCabinClass,
        passengers,
        date,
        returnDate
      }
    });
  };

  const totalJourneyCost = () => {
    let sum = 0;
    if (selectedOutbound) {
      sum += (selectedOutbound.prices?.[cabinClass] || selectedOutbound.price || 0) * passengers;
    }
    if (tripType === 'roundTrip' && selectedReturn) {
      sum += (selectedReturn.prices?.[returnCabinClass] || selectedReturn.price || 0) * passengers;
    }
    return sum;
  };

  const totalJourneyTime = () => {
    let mins = 0;
    if (selectedOutbound) mins += parseDuration(selectedOutbound.duration);
    if (selectedReturn) mins += parseDuration(selectedReturn.duration);
    return formatDuration(mins);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-32">
      <Navbar />

      {/* Search Header */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 pt-20 pb-8 relative z-40">
        <form onSubmit={handleSearch} className="max-w-[1100px] mx-auto px-4">
          <h1 className="text-2xl font-bold text-white mb-5 flex items-center gap-2">
            <Plane className="h-5 w-5 text-amber-400" /> Search Flights
          </h1>
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5">
            {/* Trip type */}
            <div className="flex gap-4 mb-4">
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

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* From */}
              <div className="md:col-span-3 h-full">
                <AutocompleteInput label="From" value={from} onChange={setFrom} placeholder="Delhi (DEL)" colorClass="text-amber-400" />
              </div>

              {/* Swap */}
              <div className="md:col-span-1 hidden md:flex items-center justify-center">
                <button type="button" onClick={swapLocations}
                  className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 hover:bg-amber-400 transition-all hover:rotate-180 duration-300">
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* To */}
              <div className={`md:col-span-3 h-full`}>
                <AutocompleteInput label="To" value={to} onChange={setTo} placeholder="Mumbai (BOM)" colorClass="text-orange-400" />
              </div>

              {/* Date Block */}
              <div className={`${tripType === 'roundTrip' ? 'md:col-span-3 grid grid-cols-2 gap-2' : 'md:col-span-1'} bg-white/5 border border-white/10 rounded-xl p-3`}>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Departure Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)}
                    min={new Date().toLocaleDateString('en-CA')}
                    className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                </div>
                {tripType === 'roundTrip' && (
                  <div className="border-l border-white/10 pl-2 ml-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Return Date</label>
                    <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)}
                      min={date || new Date().toLocaleDateString('en-CA')}
                      className="block w-full text-sm font-bold text-white bg-transparent outline-none mt-0.5 [color-scheme:dark]" required />
                  </div>
                )}
              </div>

              {/* Pax & Class */}
              <div className="md:col-span-2 relative" ref={paxRef}>
                <button type="button" onClick={() => setShowPaxDropdown(!showPaxDropdown)}
                  className="w-full h-full bg-white/5 border border-white/10 rounded-xl p-3 text-left hover:bg-white/8 transition-colors">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Travellers & Outbound Class</label>
                  <div className="flex items-center justify-between mt-0.5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-white">{passengers}</span>
                      <span className="text-xs text-gray-500 truncate min-w-0 pr-1">pax · {cabinLabels[cabinClass]?.split(' ')[0]}</span>
                    </div>
                    <ChevronDown className={`h-3.5 w-3.5 flex-shrink-0 text-gray-500 transition-transform duration-200 ${showPaxDropdown ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {showPaxDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 z-50 shadow-2xl shadow-black/40" style={{ minWidth: '260px' }}>
                    <div className="mb-4">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Passengers</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-amber-400" />
                          <span className="text-sm font-medium text-white">Adults</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setPassengers(Math.max(1, passengers - 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30" disabled={passengers <= 1}><Minus className="h-3 w-3" /></button>
                          <span className="text-base font-bold text-white w-6 text-center">{passengers}</span>
                          <button type="button" onClick={() => setPassengers(Math.min(9, passengers + 1))}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors disabled:opacity-30" disabled={passengers >= 9}><Plus className="h-3 w-3" /></button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Outbound Cabin Class</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['economy', 'premium', 'business', 'first'] as const).map(c => (
                          <button key={c} type="button" onClick={() => setCabinClass(c)}
                            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all duration-200 ${
                              cabinClass === c
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                            }`}>{cabinLabels[c].replace(' Class', '')}</button>
                        ))}
                      </div>
                    </div>
                    <button type="button" onClick={() => setShowPaxDropdown(false)}
                      className="w-full mt-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg text-xs font-bold transition-colors">Done</button>
                  </div>
                )}
              </div>
            </div>
            
            {/* Search Button directly triggers the fetch flow */}
            <div className="mt-4 flex flex-row-reverse">
              <button type="submit"
                className="w-full md:w-auto px-10 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-amber-500/25 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2">
                <Zap className="h-4 w-4" /> Refetch
              </button>
            </div>
            
          </div>
        </form>
      </section>

      {/* Main UI */}
      <section className="max-w-[1100px] mx-auto px-4 py-6 relative">
      
        {/* Breadcrumb / Step Indication for Round Trip */}
        {tripType === 'roundTrip' && (
          <div className="mb-6 flex items-center justify-center">
             <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-full shadow-sm border border-gray-100">
               <div className={`flex items-center gap-2 font-bold ${step === 1 ? 'text-amber-500' : 'text-gray-400'}`}>
                 <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 1 ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>1</span>
                 Outbound Flight
               </div>
               <div className="w-8 h-[2px] bg-gray-200"></div>
               <div className={`flex items-center gap-2 font-bold ${step === 2 ? 'text-teal-500' : 'text-gray-400'}`}>
                 <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 2 ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-500'}`}>2</span>
                 Return Flight
               </div>
             </div>
          </div>
        )}

        {/* Dynamic Class Configurator while on Return Flight Selection */}
        {isReturnStep && (
          <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl p-6 mb-8 border border-teal-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div>
               <h3 className="font-extrabold text-teal-900 flex items-center gap-2"><ArrowRightLeft className="w-5 h-5 text-teal-600"/> Select Return Class</h3>
               <p className="text-sm text-teal-700 mt-1">You chose {cabinLabels[cabinClass]} for outbound. Do you want to switch class for the return leg?</p>
             </div>
             <div className="flex gap-2">
                {(['economy', 'premium', 'business', 'first'] as const).map(c => (
                  <button key={c} type="button" onClick={() => setReturnCabinClass(c)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      returnCabinClass === c
                        ? 'bg-teal-500 text-white shadow-md shadow-teal-500/30'
                        : 'bg-white text-teal-700 border border-teal-200 hover:bg-teal-100'
                    }`}>{cabinLabels[c]}</button>
                ))}
             </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-5">
          {/* Filters Sidebar */}
          <div className="lg:w-56 flex-shrink-0">
            <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden w-full mb-3 flex items-center justify-center gap-2 card-elevated p-3 font-bold text-gray-700 text-sm">
               <SlidersHorizontal className="h-4 w-4" /> {showFilters ? 'Hide' : 'Show'} Filters
            </button>
            <div className={`${showFilters ? 'block' : 'hidden'} lg:block card-elevated p-5 sticky top-24`}>
              <h3 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <Filter className="h-4 w-4 text-emerald-500" /> Filters
              </h3>
              
              <div className="mb-6 border-b border-gray-100 pb-5">
                <h4 className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Number of Stops</h4>
                <div className="flex flex-col gap-3">
                  {[{ v: 0, l: 'Direct' }, { v: 1, l: '1 stop' }].map(s => (
                    <label key={String(s.v)} className="flex items-start gap-3 cursor-pointer group">
                      <div className="relative flex items-center pt-0.5">
                        <input type="checkbox" checked={stopsFilter === null || stopsFilter === s.v} onChange={() => setStopsFilter(stopsFilter === s.v ? null : s.v)} className="peer sr-only" />
                        <div className="w-[18px] h-[18px] rounded-[4px] border-[1.5px] border-gray-300 peer-checked:bg-teal-500 peer-checked:border-teal-500 bg-white transition-colors flex items-center justify-center">
                          <CheckCircle className="w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100" />
                        </div>
                      </div>
                      <p className="text-[14px] font-medium text-gray-900 leading-tight">{s.l}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Sort List</h4>
                <div className="flex flex-wrap gap-2">
                  {[{ v: 'price', l: 'Price' }, { v: 'rating', l: 'Rating' }, { v: 'duration', l: 'Duration' }].map(s => (
                    <button key={s.v} onClick={() => setSortBy(s.v as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        sortBy === s.v ? 'bg-teal-500 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}>{s.l}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-500 mb-4 flex items-center justify-between">
              <span>{filteredFlights.length} flight{filteredFlights.length !== 1 ? 's' : ''} found</span>
              {tripType === 'roundTrip' && (
                <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-gray-600 shadow-sm text-xs">
                  {isReturnStep ? `${to} to ${from}` : `${from} to ${to}`}
                </span>
              )}
            </p>

            {loading ? (
              <div className="card-elevated p-16 text-center flex flex-col items-center">
                <Loader2 className="h-8 w-8 text-teal-500 animate-spin mb-3" />
                <p className="text-gray-400 font-medium text-sm">Scanning algorithms...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 rounded-2xl p-6 text-center text-red-500 font-medium border border-red-100">{error}</div>
            ) : filteredFlights.length === 0 ? (
              <div className="card-elevated p-16 text-center border border-dashed border-gray-200">
                <Plane className="h-12 w-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-1">No flights found</h3>
                <p className="text-gray-400 text-sm">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFlights.map((f, i) => {
                   const isSelected = (step === 1 && selectedOutbound?._id === f._id) || (step === 2 && selectedReturn?._id === f._id);
                   const priceForClass = (f.prices?.[activeCabinClass] || f.price || 0) * passengers;

                   return (
                    <div key={f.id || f._id || i} 
                         className={`card-elevated overflow-hidden group transition-all duration-300 border-2 ${isSelected ? 'border-amber-500 shadow-amber-500/20' : 'border-transparent hover:border-gray-200'}`}>
                      <div className="flex flex-col md:flex-row">
                        <div className="flex-1 p-5">
                          <div className="flex flex-col xl:flex-row xl:items-center gap-6">
                            
                            {/* Airline */}
                            <div className="flex items-center gap-3 w-44 flex-shrink-0">
                              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm border border-gray-100 overflow-hidden flex-shrink-0">
                                <AirlineLogo airline={f.airline} fallback={f.airlineLogo} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-extrabold text-gray-900 text-sm truncate">{f.airline}</p>
                                <p className="text-[11px] text-gray-400 font-mono tracking-wider">{f.flightNumber}</p>
                              </div>
                            </div>

                            {/* Route Segment */}
                            <div className="flex items-center gap-4 flex-1">
                              <div className="text-center w-16">
                                <p className="text-xl font-extrabold text-gray-900">{f.departureTime}</p>
                                <p className="text-[11px] font-bold text-gray-400 truncate">{f.fromCode}</p>
                              </div>

                              <div className="flex-1 flex flex-col items-center px-2">
                                <p className="text-[11px] font-bold text-gray-500 mb-1">{f.duration}</p>
                                <div className="w-full h-[2px] bg-gray-200 relative flex items-center justify-center rounded-full">
                                  {f.stops > 0 && <div className="w-2 h-2 rounded-full bg-rose-500 relative z-10 ring-2 ring-white" />}
                                  <Plane className="absolute right-0 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 rotate-90 transform translate-x-3" />
                                </div>
                                <p className="text-[10px] font-bold mt-1.5 flex gap-1 tracking-wide uppercase">
                                  {f.stops === 0 ? <span className="text-emerald-500">Direct</span> : <span className="text-rose-500">{f.stops} Stop</span>}
                                </p>
                              </div>

                              <div className="text-center w-16">
                                <p className="text-xl font-extrabold text-gray-900">{f.arrivalTime}</p>
                                <p className="text-[11px] font-bold text-gray-400 truncate">{f.toCode}</p>
                              </div>
                            </div>

                          </div>
                        </div>

                        {/* Price Check & Add Action */}
                        <div className="md:w-56 bg-gray-50/50 p-5 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-gray-100">
                          <p className="text-sm font-medium text-gray-500">{passengers} {cabinLabels[activeCabinClass].split(' ')[0]}</p>
                          <p className="text-2xl font-extrabold text-gray-900 my-1">{f.currency}{priceForClass.toLocaleString()}</p>
                          
                          <button 
                            onClick={() => handleSelectFlight(f)}
                            className={`w-full py-3 rounded-xl font-bold text-sm text-center shadow-md transition-all mt-2 ${
                              isSelected 
                                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200 outline outline-2 outline-amber-500'
                                : tripType === 'roundTrip' 
                                  ? 'bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white' 
                                  : 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white'
                            }`}>
                            {isSelected ? '✓ Selected' : tripType === 'roundTrip' ? 'Select Flight' : 'Book Now'}
                          </button>
                        </div>
                      </div>
                    </div>
                   );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STICKY ROUND-TRIP SUMMARY FOOTER */}
      {tripType === 'roundTrip' && (selectedOutbound || selectedReturn) && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.15)] border-t border-gray-200 z-50 transform transition-transform animate-in slide-in-from-bottom border-t-4 border-t-amber-500">
           <div className="max-w-[1200px] mx-auto p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
              
              <div className="flex items-center gap-6 flex-1 w-full justify-between lg:justify-start overflow-x-hidden">
                 {/* Outbound Summary */}
                 <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${selectedOutbound ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400 border border-dashed border-gray-300'}`}>
                       <Plane className="w-5 h-5 tilt"/>
                    </div>
                    <div>
                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{selectedOutbound ? `${selectedOutbound.fromCode} → ${selectedOutbound.toCode}` : 'Outbound'}</p>
                       <p className="font-extrabold text-sm text-gray-900 truncate">{selectedOutbound ? `${selectedOutbound.departureTime} · ${selectedOutbound.airline}` : 'Not selected'}</p>
                    </div>
                 </div>

                 <Plus className="w-5 h-5 text-gray-300 shrink-0"/>

                 {/* Return Summary */}
                 <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${selectedReturn ? 'bg-teal-100 text-teal-600' : 'bg-gray-100 text-gray-400 border border-dashed border-gray-300'}`}>
                       <Plane className="w-5 h-5 rotate-180"/>
                    </div>
                    <div>
                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{selectedReturn ? `${selectedReturn.fromCode} → ${selectedReturn.toCode}` : 'Return'}</p>
                       <p className="font-extrabold text-sm text-gray-900 truncate">{selectedReturn ? `${selectedReturn.departureTime} · ${selectedReturn.airline}` : 'Not selected'}</p>
                    </div>
                 </div>
              </div>

              {/* Total Summary */}
              <div className="flex items-center gap-6 w-full lg:w-auto mt-2 lg:mt-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 justify-between">
                 <div className="text-right">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Journey</p>
                    <p className="text-2xl font-black text-slate-900">₹{totalJourneyCost().toLocaleString()}</p>
                    <p className="text-[11px] font-bold text-teal-600">{totalJourneyTime()} flying time</p>
                 </div>
                 
                 {selectedOutbound && !selectedReturn && (
                    <button onClick={() => { setStep(2); window.scrollTo(0,0); }} className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg">
                       Select Return <ArrowRight className="w-4 h-4"/>
                    </button>
                 )}

                 {selectedOutbound && selectedReturn && (
                    <button onClick={handleContinueToCheckout} className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-amber-500/30 transform transition-transform hover:scale-105 animate-pulse-fast">
                       Continue Validation <ArrowRight className="w-4 h-4"/>
                    </button>
                 )}
              </div>
           </div>
        </div>
      )}

      <Footer />
      <ChatBot />
    </div>
  );
};
export default FlightsPage;
