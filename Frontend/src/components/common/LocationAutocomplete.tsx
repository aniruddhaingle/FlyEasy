import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Plane, Package } from 'lucide-react';
import { airportCities, airports } from '../../data/airports';
import api from '../../utils/api';

interface Location {
  name: string;
  code?: string;
  subtitle: string;
}

const staticHotels = [
  { name: 'Taj Mahal Palace', subtitle: 'Mumbai, India' },
  { name: 'The Oberoi Mumbai', subtitle: 'Mumbai, India' },
  { name: 'Trident Nariman Point', subtitle: 'Mumbai, India' },
  { name: 'The Leela Mumbai', subtitle: 'Mumbai, India' },
  { name: 'The Imperial New Delhi', subtitle: 'Delhi, India' },
  { name: 'The Leela Palace New Delhi', subtitle: 'Delhi, India' },
  { name: 'Taj Palace New Delhi', subtitle: 'Delhi, India' },
  { name: 'ITC Maurya', subtitle: 'Delhi, India' },
  { name: 'The Leela Palace Bengaluru', subtitle: 'Bangalore, India' },
  { name: 'Taj West End', subtitle: 'Bangalore, India' },
  { name: 'ITC Gardenia', subtitle: 'Bangalore, India' },
  { name: 'Taj Falaknuma Palace', subtitle: 'Hyderabad, India' },
  { name: 'Park Hyatt Hyderabad', subtitle: 'Hyderabad, India' },
  { name: 'ITC Grand Chola', subtitle: 'Chennai, India' },
  { name: 'Taj Coromandel', subtitle: 'Chennai, India' },
  { name: 'The Oberoi Grand', subtitle: 'Kolkata, India' },
  { name: 'Taj Bengal', subtitle: 'Kolkata, India' },
  { name: 'Rambagh Palace', subtitle: 'Jaipur, India' },
  { name: 'Fairmont Jaipur', subtitle: 'Jaipur, India' },
  { name: 'Taj Lake Palace', subtitle: 'Udaipur, India' },
  { name: 'The Leela Palace Udaipur', subtitle: 'Udaipur, India' },
  { name: 'Taj Exotica Resort & Spa Goa', subtitle: 'Goa, India' },
  { name: 'The Leela Goa', subtitle: 'Goa, India' },
  { name: 'Grand Hyatt Kochi Bolgatty', subtitle: 'Kochi, India' },
  { name: 'Marina Bay Sands', subtitle: 'Singapore' },
  { name: 'Raffles Singapore', subtitle: 'Singapore' },
  { name: 'Atlantis The Palm', subtitle: 'Dubai, United Arab Emirates' },
  { name: 'Burj Al Arab', subtitle: 'Dubai, United Arab Emirates' },
  { name: 'The Ritz London', subtitle: 'London, United Kingdom' },
  { name: 'The Plaza Hotel', subtitle: 'New York, United States' }
];

const staticPackages = [
  { name: 'Europe', subtitle: 'Continent' },
  { name: 'Southeast Asia', subtitle: 'Region' },
  { name: 'Caribbean', subtitle: 'Region' },
  { name: 'Hawaii', subtitle: 'United States' },
  { name: 'Maldives', subtitle: 'South Asia' },
  { name: 'Swiss Alps', subtitle: 'Switzerland' },
  { name: 'Dubai', subtitle: 'United Arab Emirates' },
  { name: 'Bali', subtitle: 'Indonesia' },
  { name: 'Costa Rica', subtitle: 'Central America' },
  { name: 'Japan', subtitle: 'East Asia' },
  { name: 'African Safari', subtitle: 'Africa' },
  { name: 'Paris', subtitle: 'France' },
  { name: 'Goa', subtitle: 'India' },
  { name: 'Jaipur', subtitle: 'India' }
];

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type: 'flights' | 'hotels' | 'packages';
  error?: string;
  className?: string; // allow overrides if necessary
  theme?: 'light' | 'dark';
  required?: boolean;
}

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({ value, onChange, placeholder, type, error, className, theme = 'light', required }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const [dynamicAirports, setDynamicAirports] = useState<any[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const { data } = await api.get('/airports');
        if (data.success && data.data && data.data.length > 0) {
          setDynamicAirports(data.data);
        } else {
          setDynamicAirports(airports);
        }
      } catch (err) {
        console.warn('Could not load airports from backend, utilizing static fallback.');
        setDynamicAirports(airports);
      }
    };
    
    fetchAirports();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const inputClass = className || `w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${error ? 'border-red-500' : 'border-gray-300'}`;

  const getEditDistance = (a: string, b: string): number => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    return matrix[a.length][b.length];
  };

  const getLocationsList = (): Location[] => {
    const activeAirports = dynamicAirports.length > 0 ? dynamicAirports : airports;
    
    if (type === 'flights') {
      return activeAirports.map(airport => ({
        name: airport.city,
        code: airport.code,
        subtitle: airport.name
      }));
    }
    
    if (type === 'hotels') {
      const citiesList = Array.from(new Set(activeAirports.map(airport => airport.city))).sort();
      return [
        ...citiesList.map(city => ({ name: city, subtitle: 'Airport city' })),
        ...staticHotels
      ];
    }
    
    return staticPackages;
  };

  const filteredLocations = getLocationsList().filter(loc => {
    if (!searchTerm.trim()) return true;
    
    const searchRaw = searchTerm.toLowerCase();
    const searchTokens = searchRaw.split(/[^a-z0-9]+/).filter(Boolean);
    const normalizedSearch = searchRaw.replace(/[^a-z0-9]/g, '');

    const nameLower = loc.name.toLowerCase();
    const codeLower = loc.code ? loc.code.toLowerCase() : '';
    const subLower = loc.subtitle.toLowerCase();
    const combinedOriginal = `${nameLower}${codeLower}`.replace(/[^a-z0-9]/g, '');

    // 1. Direct substring match
    if (
      nameLower.includes(searchRaw) || 
      subLower.includes(searchRaw) || 
      (codeLower && codeLower.includes(searchRaw)) ||
      combinedOriginal.includes(normalizedSearch)
    ) {
      return true;
    }

    // 2. Tolerance typo match
    if (searchTokens.length > 0) {
      return searchTokens.some(token => {
        if (codeLower && codeLower === token) return true;
        
        if (token.length > 3) {
           const distance = getEditDistance(token, nameLower);
           if (distance <= (token.length <= 5 ? 1 : 2)) return true;
        }
        return false;
      });
    }

    return false;
  });

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className={inputClass}
        required={required}
      />
      
      {isOpen && searchTerm.trim() !== '' && (
        <div className={`absolute z-50 w-full mt-1 rounded-xl shadow-lg border max-h-60 overflow-y-auto ${theme === 'dark' ? 'bg-slate-800/95 backdrop-blur-xl border-white/10 shadow-black/40' : 'bg-white border-gray-100'}`}>
          {filteredLocations.length > 0 ? (
            filteredLocations.map((loc, index) => (
              <button
                key={index}
                type="button"
                className={`w-full text-left px-4 py-3 border-b last:border-0 flex items-center transition-colors duration-150 ${theme === 'dark' ? 'hover:bg-white/10 border-white/5' : 'hover:bg-neutral-50 border-gray-50'}`}
                onClick={() => {
                  const val = loc.code ? `${loc.name} (${loc.code})` : loc.name;
                  setSearchTerm(val);
                  onChange(val);
                  setIsOpen(false);
                }}
              >
                <div className={`w-8 flex-shrink-0 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>
                  {type === 'flights' ? <Plane className="h-5 w-5" /> : type === 'hotels' ? <MapPin className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                </div>
                <div className="flex-grow">
                  <div className={`font-semibold flex justify-between ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                    <span>{loc.name}</span>
                    {loc.code && <span className={`${theme === 'dark' ? 'text-amber-400' : 'text-teal-600'} ml-2`}>{loc.code}</span>}
                  </div>
                  <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{loc.subtitle}</div>
                </div>
              </button>
            ))
          ) : (
            <div className={`px-4 py-3 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              No suggestions found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationAutocomplete;
