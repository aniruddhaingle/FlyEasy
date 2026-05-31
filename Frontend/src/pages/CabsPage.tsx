import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Car,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Shield,
  Star,
  Users,
  X
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import ChatBot from '../components/common/Chatbot';
import api from '../utils/api';
import { airports } from '../data/airports';

interface AirportLocation {
  name: string;
  code: string;
  city: string;
  coords: [number, number];
  countryCode: string;
}

interface DestinationLocation {
  name: string;
  coords: [number, number];
}

interface LocationSuggestion {
  id: string;
  title: string;
  subtitle: string;
  displayName: string;
  coords: [number, number];
}

interface CabRecord {
  _id?: string;
  id?: string;
  type?: string;
  name: string;
  image?: string;
  capacity: number;
  pricePerKm: number;
  baseFare: number;
  rating?: number;
  driver?: string;
  eta?: string;
  features?: string[];
  dynamicPricing?: {
    distance?: string;
    duration?: string;
    subtotal?: number;
    totalFare?: number;
    taxes?: number;
    surgeMultiplier?: number;
    surgeReason?: string;
  };
}

interface RideOption {
  id: string;
  backendId?: string;
  type: string;
  name: string;
  description: string;
  capacity: number;
  baseFare: number;
  pricePerKm: number;
  eta: string;
  rating: number;
  driver: string;
  icon: React.ElementType;
  accent: string;
  dynamicPricing?: CabRecord['dynamicPricing'];
}

const AIRPORTS: AirportLocation[] = airports;

const POPULAR_DESTINATIONS: Record<string, DestinationLocation[]> = {
  DEL: [
    { name: 'Connaught Place, New Delhi', coords: [28.6304, 77.2177] },
    { name: 'India Gate, New Delhi', coords: [28.6129, 77.2295] },
    { name: 'Cyber City, Gurugram', coords: [28.495, 77.0895] },
    { name: 'Noida Sector 62, Uttar Pradesh', coords: [28.6219, 77.3639] }
  ],
  BOM: [
    { name: 'Bandra Kurla Complex, Mumbai', coords: [19.0607, 72.8686] },
    { name: 'Gateway of India, Mumbai', coords: [18.922, 72.8347] },
    { name: 'Juhu Beach, Mumbai', coords: [19.0988, 72.8267] },
    { name: 'Nariman Point, Mumbai', coords: [18.9269, 72.8224] }
  ],
  BLR: [
    { name: 'MG Road, Bengaluru', coords: [12.974, 77.601] },
    { name: 'Indiranagar, Bengaluru', coords: [12.9784, 77.6408] },
    { name: 'Whitefield, Bengaluru', coords: [12.9698, 77.75] },
    { name: 'Electronic City, Bengaluru', coords: [12.8399, 77.677] }
  ],
  HYD: [
    { name: 'HITEC City, Hyderabad', coords: [17.4435, 78.3772] },
    { name: 'Charminar, Hyderabad', coords: [17.3616, 78.4747] },
    { name: 'Gachibowli, Hyderabad', coords: [17.44, 78.35] }
  ],
  MAA: [
    { name: 'T Nagar, Chennai', coords: [13.0418, 80.2341] },
    { name: 'Marina Beach, Chennai', coords: [13.0500, 80.2824] },
    { name: 'OMR, Chennai', coords: [12.9165, 80.2312] }
  ]
};

const RIDE_META: Record<string, Pick<RideOption, 'name' | 'description' | 'icon' | 'accent'>> = {
  Bike: {
    name: 'Zip Moto',
    description: 'Fast solo ride through traffic',
    icon: Navigation,
    accent: 'bg-emerald-50 text-emerald-700'
  },
  Auto: {
    name: 'City Auto',
    description: 'Quick auto ride for short city trips',
    icon: Car,
    accent: 'bg-amber-50 text-amber-700'
  },
  Mini: {
    name: 'EasyGo Mini',
    description: 'Affordable everyday airport ride',
    icon: Car,
    accent: 'bg-blue-50 text-blue-700'
  },
  Sedan: {
    name: 'Prime Sedan',
    description: 'Comfortable sedan with rated drivers',
    icon: Car,
    accent: 'bg-violet-50 text-violet-700'
  },
  SUV: {
    name: 'Family XL',
    description: 'Spacious ride for groups and luggage',
    icon: Users,
    accent: 'bg-orange-50 text-orange-700'
  },
  Luxury: {
    name: 'Luxe Black',
    description: 'Premium ride with top service',
    icon: Shield,
    accent: 'bg-neutral-100 text-neutral-900'
  }
};

const FALLBACK_CABS: CabRecord[] = [
  { id: 'fallback-bike', type: 'Bike', name: 'Zip Moto', capacity: 1, baseFare: 15, pricePerKm: 5, eta: '3 mins away', rating: 4.6, driver: 'Local partner', features: ['Fast pickup'] },
  { id: 'fallback-auto', type: 'Auto', name: 'City Auto', capacity: 3, baseFare: 25, pricePerKm: 8, eta: '2 mins away', rating: 4.5, driver: 'Local partner', features: ['Budget ride'] },
  { id: 'fallback-mini', type: 'Mini', name: 'EasyGo Mini', capacity: 4, baseFare: 50, pricePerKm: 11, eta: '4 mins away', rating: 4.8, driver: 'Local partner', features: ['AC', 'Compact'] },
  { id: 'fallback-sedan', type: 'Sedan', name: 'Prime Sedan', capacity: 4, baseFare: 80, pricePerKm: 14, eta: '5 mins away', rating: 4.9, driver: 'Local partner', features: ['Top rated'] },
  { id: 'fallback-suv', type: 'SUV', name: 'Family XL', capacity: 6, baseFare: 120, pricePerKm: 19, eta: '7 mins away', rating: 4.7, driver: 'Local partner', features: ['Extra luggage'] },
  { id: 'fallback-luxury', type: 'Luxury', name: 'Luxe Black', capacity: 4, baseFare: 250, pricePerKm: 32, eta: '9 mins away', rating: 4.9, driver: 'Local partner', features: ['Premium'] }
];

const typeOrder = ['Bike', 'Auto', 'Mini', 'Sedan', 'SUV', 'Luxury'];
type CabBookingStage = 'select' | 'payment' | 'confirmed';
type CabPaymentMethod = 'upi' | 'card' | 'wallet' | 'cash';

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const radiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round(radiusKm * c * 1.25 * 10) / 10);
};

const formatFare = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    style: 'currency',
    currency: 'INR'
  }).format(amount);

const getDefaultDestination = (airport: AirportLocation): DestinationLocation =>
  POPULAR_DESTINATIONS[airport.code]?.[0] || {
    name: `${airport.city} City Centre`,
    coords: [airport.coords[0] + 0.12, airport.coords[1] + 0.12]
  };

const getLocalLocationSuggestions = (query: string, airport: AirportLocation): LocationSuggestion[] => {
  const normalizedQuery = normalizeLocationText(query);
  if (!normalizedQuery) return [];

  return (POPULAR_DESTINATIONS[airport.code] || [])
    .filter(destination => normalizeLocationText(destination.name).includes(normalizedQuery))
    .map(destination => ({
      id: `local-${airport.code}-${destination.name}`,
      title: destination.name.split(',')[0],
      subtitle: destination.name.split(',').slice(1).join(',').trim() || airport.city,
      displayName: destination.name,
      coords: destination.coords
    }));
};

const getAirportSearchViewbox = (airport: AirportLocation) => {
  const [lat, lng] = airport.coords;
  const delta = airport.countryCode === 'in' ? 1.4 : 0.7;
  return `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
};

const normalizeLocationText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const getAirportFromPickupParam = (pickupParam: string | null): AirportLocation => {
  const normalizedPickup = normalizeLocationText(pickupParam || '');
  if (!normalizedPickup) return AIRPORTS[0];

  const explicitCode = pickupParam?.match(/\(([A-Za-z]{3})\)/)?.[1]?.toUpperCase();
  if (explicitCode) {
    return AIRPORTS.find(airport => airport.code === explicitCode) || AIRPORTS[0];
  }

  const airportByCode = AIRPORTS.find(airport =>
    normalizedPickup.split(' ').includes(airport.code.toLowerCase())
  );
  if (airportByCode) return airportByCode;

  const cityAliases: Record<string, string[]> = {
    BLR: ['bangalore', 'bengaluru'],
    BOM: ['bombay', 'mumbai'],
    DEL: ['delhi', 'new delhi'],
    CCU: ['calcutta', 'kolkata'],
    GOI: ['goa', 'dabolim'],
    COK: ['kochi', 'cochin']
  };

  return (
    AIRPORTS.find(airport => {
      const searchableText = normalizeLocationText(`${airport.city} ${airport.name} ${airport.code}`);
      const aliases = cityAliases[airport.code] || [];
      return (
        searchableText.includes(normalizedPickup) ||
        normalizedPickup.includes(normalizeLocationText(airport.city)) ||
        aliases.some(alias => normalizedPickup.includes(alias))
      );
    }) || AIRPORTS[0]
  );
};

const toRideOption = (cab: CabRecord): RideOption => {
  const type = cab.type || cab.name;
  const meta = RIDE_META[type] || RIDE_META.Mini;

  return {
    id: cab._id || cab.id || `${type}-${cab.name}`,
    backendId: cab._id,
    type,
    name: meta.name || cab.name,
    description: cab.features?.length ? cab.features.join(' + ') : meta.description,
    capacity: cab.capacity,
    baseFare: cab.baseFare,
    pricePerKm: cab.pricePerKm,
    eta: cab.eta || '5 mins away',
    rating: cab.rating || 4.6,
    driver: cab.driver || 'Professional driver',
    icon: meta.icon,
    accent: meta.accent,
    dynamicPricing: cab.dynamicPricing
  };
};

const CabsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialAirport = useMemo(() => {
    return getAirportFromPickupParam(searchParams.get('pickup'));
  }, [searchParams]);

  const initialDestination = useMemo(() => {
    const queryDropoff = searchParams.get('dropoff');
    const dropoffLat = Number.parseFloat(searchParams.get('dropoffLat') || '');
    const dropoffLng = Number.parseFloat(searchParams.get('dropoffLng') || '');
    const fallback = getDefaultDestination(initialAirport);
    return {
      name: queryDropoff || '',
      coords: Number.isFinite(dropoffLat) && Number.isFinite(dropoffLng) ? [dropoffLat, dropoffLng] as [number, number] : fallback.coords
    };
  }, [initialAirport, searchParams]);

  const [selectedAirport, setSelectedAirport] = useState<AirportLocation>(initialAirport);
  const [pickup, setPickup] = useState(`${initialAirport.name}, ${initialAirport.city} (${initialAirport.code})`);
  const [dropoff, setDropoff] = useState(initialDestination.name);
  const [dropoffCoords, setDropoffCoords] = useState<[number, number]>(initialDestination.coords);
  const [hasExactDropoff, setHasExactDropoff] = useState(true);
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [searchingLocations, setSearchingLocations] = useState(false);
  const [cabRecords, setCabRecords] = useState<CabRecord[]>(FALLBACK_CABS);
  const [selectedRideId, setSelectedRideId] = useState('');
  const [loadingCabs, setLoadingCabs] = useState(false);
  const [cabsError, setCabsError] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [bookingStage, setBookingStage] = useState<CabBookingStage>('select');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<CabPaymentMethod>('upi');
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedRide, setConfirmedRide] = useState<any>(null);

  const rideOptions = useMemo(
    () =>
      cabRecords
        .map(toRideOption)
        .sort((a, b) => typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type)),
    [cabRecords]
  );

  const selectedOption = useMemo(
    () => rideOptions.find(option => option.id === selectedRideId) || rideOptions[0],
    [rideOptions, selectedRideId]
  );

  const fallbackDistance = useMemo(
    () =>
      calculateDistance(
        selectedAirport.coords[0],
        selectedAirport.coords[1],
        dropoffCoords[0],
        dropoffCoords[1]
      ),
    [selectedAirport.coords, dropoffCoords]
  );

  const routeDistance = selectedOption?.dynamicPricing?.distance
    ? Number.parseFloat(selectedOption.dynamicPricing.distance)
    : fallbackDistance;
  const estimatedDistance = Number.isFinite(routeDistance) ? routeDistance : fallbackDistance;
  const estimatedDuration = selectedOption?.dynamicPricing?.duration || `${Math.max(8, Math.round(estimatedDistance * 2.3))} mins`;

  const pickupAddress = `${selectedAirport.name}, ${selectedAirport.city}`;
  const destinationAddress = dropoff.trim() || getDefaultDestination(selectedAirport).name;
  const destinationMapQuery = hasExactDropoff ? `${dropoffCoords[0]},${dropoffCoords[1]}` : `${destinationAddress}, ${selectedAirport.city}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(pickupAddress)}&daddr=${encodeURIComponent(destinationMapQuery)}&output=embed`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickupAddress)}&destination=${encodeURIComponent(destinationMapQuery)}&travelmode=driving`;

  const popularDestinations = POPULAR_DESTINATIONS[selectedAirport.code] || [];

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;

    try {
      setCurrentUser(JSON.parse(userStr));
    } catch {
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    setBookingStage('select');
    setBookingError('');
    setConfirmedRide(null);
  }, [selectedRideId, pickupAddress, destinationAddress]);

  useEffect(() => {
    if (!selectedRideId && rideOptions.length > 0) {
      setSelectedRideId(rideOptions[0].id);
    }
  }, [rideOptions, selectedRideId]);

  useEffect(() => {
    const query = dropoff.trim();
    if (!showLocationSuggestions || query.length < 2) {
      setLocationSuggestions([]);
      setSearchingLocations(false);
      return;
    }

    const localSuggestions = getLocalLocationSuggestions(query, selectedAirport);
    setLocationSuggestions(localSuggestions);

    const controller = new AbortController();
    const searchDelay = window.setTimeout(async () => {
      setSearchingLocations(true);

      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          q: `${query}, ${selectedAirport.city}`,
          limit: '7',
          addressdetails: '1',
          namedetails: '1',
          dedupe: '1',
          viewbox: getAirportSearchViewbox(selectedAirport),
          bounded: '0',
          'accept-language': 'en'
        });

        const countryCode = selectedAirport.countryCode;
        if (countryCode) params.set('countrycodes', countryCode);

        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
          signal: controller.signal
        });
        const results = await response.json();

        const remoteSuggestions: LocationSuggestion[] = (Array.isArray(results) ? results : [])
          .map((result: any): LocationSuggestion | null => {
            const lat = Number.parseFloat(result.lat);
            const lon = Number.parseFloat(result.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

            const displayName = String(result.display_name || '');
            const [title, ...rest] = displayName.split(',').map(part => part.trim()).filter(Boolean);
            return {
              id: String(result.place_id || `${lat}-${lon}-${displayName}`),
              title: title || query,
              subtitle: rest.slice(0, 3).join(', '),
              displayName,
              coords: [lat, lon]
            };
          })
          .filter(Boolean) as LocationSuggestion[];

        const existingNames = new Set(localSuggestions.map(suggestion => normalizeLocationText(suggestion.displayName)));
        setLocationSuggestions([
          ...localSuggestions,
          ...remoteSuggestions.filter(suggestion => !existingNames.has(normalizeLocationText(suggestion.displayName)))
        ].slice(0, 7));
      } catch (error: any) {
        if (error?.name !== 'AbortError') {
          setLocationSuggestions(localSuggestions);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchingLocations(false);
        }
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(searchDelay);
    };
  }, [dropoff, selectedAirport, showLocationSuggestions]);

  useEffect(() => {
    let active = true;

    const fetchCabs = async () => {
      setLoadingCabs(true);
      setCabsError('');

      try {
        const { data } = await api.get('/cabs', {
          params: {
            pickup,
            dropoff: destinationAddress,
            pickupCoords: selectedAirport.coords.join(','),
            dropoffCoords: dropoffCoords.join(',')
          }
        });

        if (!active) return;

        const fetchedCabs = data?.data?.cabs || data?.data || [];
        if (Array.isArray(fetchedCabs) && fetchedCabs.length > 0) {
          setCabRecords(fetchedCabs);
          setSelectedRideId(current => {
            const stillExists = fetchedCabs.some((cab: CabRecord) => (cab._id || cab.id) === current);
            return stillExists ? current : fetchedCabs[0]._id || fetchedCabs[0].id || '';
          });
        }
      } catch (error) {
        if (active) {
          setCabRecords(FALLBACK_CABS);
          setCabsError('Backend cab pricing is not reachable, so sample local fares are shown.');
        }
      } finally {
        if (active) setLoadingCabs(false);
      }
    };

    const debounce = window.setTimeout(fetchCabs, 350);
    return () => {
      active = false;
      window.clearTimeout(debounce);
    };
  }, [destinationAddress, dropoffCoords, pickup, selectedAirport.coords]);

  const handleAirportChange = (airportCode: string) => {
    const airport = AIRPORTS.find(item => item.code === airportCode);
    if (!airport) return;

    setSelectedAirport(airport);
    setPickup(`${airport.name}, ${airport.city} (${airport.code})`);
    setDropoff('');
    setDropoffCoords([airport.coords[0] + 0.12, airport.coords[1] + 0.12]);
    setHasExactDropoff(false);
    setLocationSuggestions([]);
    setShowLocationSuggestions(false);
  };

  const handleLocationSuggestionSelect = (suggestion: LocationSuggestion) => {
    setDropoff(suggestion.displayName);
    setDropoffCoords(suggestion.coords);
    setHasExactDropoff(true);
    setLocationSuggestions([]);
    setShowLocationSuggestions(false);
  };

  const handleDropoffInput = (value: string) => {
    setDropoff(value);
    setShowLocationSuggestions(true);
    setHasExactDropoff(false);

    const matchedDestination = popularDestinations.find(destination =>
      destination.name.toLowerCase().includes(value.toLowerCase())
    );
    if (matchedDestination) {
      setDropoffCoords(matchedDestination.coords);
      setHasExactDropoff(true);
    }
  };

  const estimateFare = (option: RideOption) => {
    if (option.dynamicPricing?.totalFare) return option.dynamicPricing.totalFare;
    return option.baseFare + option.pricePerKm * estimatedDistance;
  };

  const selectedFare = selectedOption ? Math.round(estimateFare(selectedOption)) : 0;
  const selectedTotal = Math.round(selectedFare * 1.18);
  const riderName = currentUser?.name || 'Signed-in rider';
  const riderEmail = currentUser?.email || '';
  const riderPhone = currentUser?.phone || '';
  const rideOtp = confirmedRide
    ? String(Math.abs(String(confirmedRide.reference || confirmedRide._id).split('').reduce((sum: number, char: string) => sum + char.charCodeAt(0), 0)) % 9000 + 1000)
    : '';
  const etaMinutes = selectedOption ? Number.parseInt(selectedOption.eta, 10) || Math.max(4, Math.round(estimatedDistance * 1.3)) : 5;
  const driverProgress = Math.max(18, Math.min(82, 100 - etaMinutes * 4));

  const handleChooseRide = () => {
    setBookingError('');
    if (!selectedOption?.backendId) return;
    if (!localStorage.getItem('token')) {
      setBookingError('Please sign in to book this ride with your dashboard profile.');
      return;
    }
    setBookingStage('payment');
  };

  const handleConfirmRide = async () => {
    if (!selectedOption?.backendId) return;
    setBookingLoading(true);
    setBookingError('');

    try {
      const { data } = await api.post('/bookings', {
        type: 'cab',
        itemId: selectedOption.backendId,
        title: `${selectedOption.name} Ride`,
        subtitle: `${selectedOption.type} · ${selectedOption.driver}`,
        amount: selectedFare,
        date: new Date().toISOString(),
        passengers: 1,
        guestName: riderName,
        guestEmail: riderEmail || undefined,
        guestPhone: riderPhone || undefined,
        paymentMethod: selectedPaymentMethod,
        paymentTransactionId: selectedPaymentMethod === 'cash' ? `CASH-${Date.now()}` : `CAB-${Date.now()}`,
        idempotencyKey: `cab-${selectedOption.backendId}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        specialRequests: [
          `Pickup: ${pickupAddress}`,
          `Drop-off: ${destinationAddress}`,
          `Distance: ${estimatedDistance.toFixed(1)} km`,
          `ETA: ${etaMinutes} mins`,
          `Driver: ${selectedOption.driver}`
        ].join(' | ')
      });

      setConfirmedRide(data.data);
      setBookingStage('confirmed');
    } catch (error: any) {
      setBookingError(error.response?.data?.message || 'Could not confirm this ride. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow flex flex-col lg:flex-row relative pt-16">
        <section className="w-full lg:w-[430px] shrink-0 bg-white border-r border-gray-100 z-20 shadow-2xl h-auto lg:h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-[0.25em]">Airport ride</p>
                <h1 className="text-3xl font-black text-black tracking-tight">Where to?</h1>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-black text-white flex items-center justify-center">
                <Navigation className="h-6 w-6" />
              </div>
            </div>

            <div className="relative flex flex-col gap-3">
              <div className="absolute left-[21px] top-12 bottom-12 w-0.5 bg-gray-200" />

              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <div className="w-3.5 h-3.5 rounded-full border-[3px] border-black bg-white shrink-0" />
                <div className="flex-grow min-w-0">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-wider">Pickup</label>
                  <select
                    value={selectedAirport.code}
                    onChange={event => handleAirportChange(event.target.value)}
                    className="w-full bg-transparent outline-none text-sm font-black text-black truncate"
                  >
                    {AIRPORTS.map(airport => (
                      <option key={airport.code} value={airport.code}>
                        {airport.city} - {airport.name} ({airport.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4 border border-gray-100 relative">
                <div className="w-3.5 h-3.5 bg-black shrink-0 rounded-sm" />
                <div className="flex-grow min-w-0">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-wider">Drop-off</label>
                  <input
                    value={dropoff}
                    onChange={event => handleDropoffInput(event.target.value)}
                    onFocus={() => setShowLocationSuggestions(true)}
                    onBlur={() => window.setTimeout(() => setShowLocationSuggestions(false), 150)}
                    placeholder="Enter exact hotel, area, or address"
                    className="w-full bg-transparent outline-none text-sm font-black text-black placeholder:text-gray-400"
                  />
                </div>
                {dropoff && (
                  <button
                    type="button"
                    onClick={() => {
                      setDropoff('');
                      setHasExactDropoff(false);
                      setLocationSuggestions([]);
                      setShowLocationSuggestions(false);
                    }}
                    className="text-gray-400 hover:text-black transition-colors"
                    aria-label="Clear drop-off"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

                {showLocationSuggestions && dropoff.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden">
                    {searchingLocations && (
                      <div className="px-4 py-3 text-xs text-gray-500 font-bold flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-black" />
                        Searching places near {selectedAirport.city}...
                      </div>
                    )}

                    {!searchingLocations && locationSuggestions.length === 0 && (
                      <div className="px-4 py-3 text-xs text-gray-500 font-bold">
                        Keep typing for live location suggestions.
                      </div>
                    )}

                    {locationSuggestions.map(suggestion => (
                        <button
                          key={suggestion.id}
                          type="button"
                          onMouseDown={event => event.preventDefault()}
                          onClick={() => handleLocationSuggestionSelect(suggestion)}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0 flex items-start gap-3 transition-colors"
                        >
                          <MapPin className="h-4 w-4 text-black shrink-0 mt-0.5" />
                          <span className="min-w-0">
                            <span className="block text-sm font-black text-black truncate">{suggestion.title}</span>
                            <span className="block text-[11px] text-gray-500 font-semibold truncate">
                              {suggestion.subtitle || suggestion.displayName}
                            </span>
                          </span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>

          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.22em]">Choose a ride</h2>
              {loadingCabs && <Loader2 className="h-4 w-4 animate-spin text-black" />}
            </div>

            {cabsError && (
              <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">
                {cabsError}
              </div>
            )}

            <div className="space-y-2">
              {rideOptions.map(option => {
                const Icon = option.icon;
                const isSelected = selectedOption?.id === option.id;
                const fare = estimateFare(option);

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedRideId(option.id)}
                    className={`w-full text-left p-4 rounded-2xl flex items-center justify-between border-2 transition-all ${
                      isSelected ? 'border-black bg-black/[0.03]' : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 ${option.accent}`}>
                        <Icon className="h-7 w-7" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-black">{option.name}</span>
                          <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1 font-black">
                            <Users className="h-3 w-3" /> {option.capacity}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-semibold truncate max-w-[190px]">{option.description}</p>
                        <div className="mt-1 flex items-center gap-3 text-[10px] text-gray-400 font-black">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {option.eta}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-current" /> {option.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-lg font-black text-black">{formatFare(fare)}</p>
                      <p className="text-[9px] text-gray-400 font-black uppercase tracking-wider">estimate</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 border-t border-gray-100 bg-white sticky bottom-0">
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Distance</p>
                <p className="text-sm font-black text-black">{estimatedDistance.toFixed(1)} km</p>
              </div>
              <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Time</p>
                <p className="text-sm font-black text-black">{estimatedDuration}</p>
              </div>
            </div>

            {bookingStage === 'confirmed' && selectedOption ? (
              <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-700">Ride confirmed</p>
                    <h3 className="mt-1 text-lg font-black text-black">{selectedOption.driver}</h3>
                    <p className="text-xs font-bold text-gray-600">Driver is moving toward pickup · {etaMinutes} min</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">OTP</p>
                    <p className="font-mono text-2xl font-black text-emerald-700">{rideOtp}</p>
                  </div>
                </div>

                <div className="relative h-10 mt-4">
                  <div className="absolute left-2 right-2 top-1/2 h-1 -translate-y-1/2 rounded-full bg-emerald-200" />
                  <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-emerald-600" style={{ left: '0.5rem', width: `${driverProgress}%` }} />
                  <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${driverProgress}%` }}>
                    <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center shadow-lg">
                      <Car className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-black" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-600" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-2xl bg-white/80 border border-emerald-100 p-3">
                    <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">Payment</p>
                    <p className="font-black text-black uppercase">{selectedPaymentMethod}</p>
                  </div>
                  <div className="rounded-2xl bg-white/80 border border-emerald-100 p-3">
                    <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">Total</p>
                    <p className="font-black text-black">{formatFare(selectedTotal)}</p>
                  </div>
                </div>
              </div>
            ) : bookingStage === 'payment' && selectedOption ? (
              <div className="rounded-3xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-gray-400">Confirm ride</p>
                <div className="mt-3 rounded-2xl bg-white border border-gray-100 p-3">
                  <p className="text-xs font-bold text-gray-500">Rider</p>
                  <p className="font-black text-black">{riderName}</p>
                  {(riderEmail || riderPhone) && <p className="text-[11px] font-semibold text-gray-500 truncate">{[riderEmail, riderPhone].filter(Boolean).join(' · ')}</p>}
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  {(['upi', 'card', 'wallet', 'cash'] as CabPaymentMethod[]).map(method => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSelectedPaymentMethod(method)}
                      className={`rounded-2xl border px-3 py-3 text-xs font-black uppercase transition-all ${
                        selectedPaymentMethod === method ? 'border-black bg-black text-white' : 'border-gray-200 bg-white text-gray-500 hover:border-black'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="font-bold text-gray-500">Total with taxes</span>
                  <span className="font-black text-black">{formatFare(selectedTotal)}</span>
                </div>
                {selectedPaymentMethod === 'cash' && (
                  <p className="mt-2 text-[11px] font-bold text-amber-700">Cash will be collected by the assigned driver. Booking will show as unpaid until ride completion.</p>
                )}

                {bookingError && <p className="mt-3 text-xs font-bold text-red-600">{bookingError}</p>}

                <button
                  type="button"
                  onClick={handleConfirmRide}
                  disabled={bookingLoading}
                  className="mt-4 w-full bg-black hover:bg-neutral-900 disabled:bg-gray-300 text-white py-4 rounded-2xl font-black text-base transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                >
                  {bookingLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm {selectedOption.name}
                </button>
              </div>
            ) : selectedOption?.backendId ? (
              <>
                {bookingError && (
                  <div className="mb-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                    {bookingError}
                    <button type="button" onClick={() => navigate('/login')} className="ml-2 underline">Sign in</button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleChooseRide}
                  className="w-full block text-center bg-black hover:bg-neutral-900 text-white py-4 rounded-2xl font-black text-base transition-all shadow-lg shadow-black/10"
                >
                  Choose {selectedOption.name}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled
                className="w-full bg-gray-200 text-gray-500 py-4 rounded-2xl font-black text-base cursor-not-allowed"
              >
                Start backend to book this ride
              </button>
            )}
          </div>
        </section>

        <section className="flex-grow h-[calc(100vh-64px)] min-h-[520px] relative z-10 bg-slate-100">
          <iframe
            key={`${pickupAddress}-${destinationAddress}`}
            title="Google Maps driving directions"
            src={mapsEmbedUrl}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />

          <div className="absolute top-6 right-6 left-6 md:left-auto bg-white/95 backdrop-blur-md border border-gray-100 rounded-3xl p-5 shadow-xl z-20 md:max-w-md">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.22em]">Google route</p>
                <h3 className="text-lg font-black text-black">Exact location preview</h3>
              </div>
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center shrink-0 hover:bg-neutral-800 transition-colors"
                aria-label="Open exact route in Google Maps"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            <div className="space-y-3 text-xs text-gray-600">
              <div className="flex gap-3">
                <MapPin className="h-4 w-4 text-black shrink-0 mt-0.5" />
                <p className="font-bold leading-snug">{pickupAddress}</p>
              </div>
              <div className="flex gap-3">
                <div className="h-4 w-4 bg-black rounded-sm shrink-0 mt-0.5" />
                <p className="font-bold leading-snug">{destinationAddress}</p>
              </div>
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between font-black text-black">
                <span>Fare route estimate</span>
                <span>{estimatedDistance.toFixed(1)} km</span>
              </div>
              <p className="text-[10px] font-semibold text-gray-400 leading-relaxed">
                Select a suggestion to lock the exact coordinates. Typed text is still supported, but exact suggestions
                give the cleanest Google route and fare estimate.
              </p>
            </div>
          </div>

          {bookingStage === 'confirmed' && selectedOption && (
            <div className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 bg-emerald-50/95 backdrop-blur-md border border-emerald-100 rounded-3xl p-5 shadow-2xl z-30 md:max-w-md">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-700">Ride confirmed</p>
                  <h3 className="mt-1 text-2xl font-black text-black">{selectedOption.driver}</h3>
                  <p className="text-sm font-bold text-slate-600">Driver is moving toward pickup · {etaMinutes} min</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">OTP</p>
                  <p className="font-mono text-3xl font-black text-emerald-700">{rideOtp}</p>
                </div>
              </div>

              <div className="relative h-12 mt-5">
                <div className="absolute left-2 right-2 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-emerald-200" />
                <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-emerald-600" style={{ left: '0.5rem', width: `${driverProgress}%` }} />
                <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${driverProgress}%` }}>
                  <div className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center shadow-xl">
                    <Car className="h-5 w-5" />
                  </div>
                </div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-black" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-emerald-600" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-emerald-100 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Payment</p>
                  <p className="font-black text-black uppercase">{selectedPaymentMethod}</p>
                </div>
                <div className="rounded-2xl bg-white/80 border border-emerald-100 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Total</p>
                  <p className="font-black text-black">{formatFare(selectedTotal)}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <ChatBot />
    </div>
  );
};

export default CabsPage;
