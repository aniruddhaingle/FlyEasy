import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star, MapPin, Wifi, Coffee, Dumbbell, Waves, Car, Loader2,
  ChevronLeft, ChevronRight, X, Heart, Share2, Check, Clock,
  BedDouble, Users, Minus, Plus, ChevronDown, Shield, Sparkles,
  Building, Phone, Bath, Wind, Tv, UtensilsCrossed, ParkingCircle,
  Flame, Snowflake, Shirt, Lock, Baby, Accessibility, Cigarette,
  CigaretteOff, PawPrint, CalendarDays, Info, ArrowRight, ImageIcon
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../utils/api';
import { getHotelMedia } from '../data/hotelMedia';

/* ─── Helpers ─── */
const amenityIconMap: Record<string, React.ReactNode> = {
  'wifi': <Wifi className="h-4 w-4" />,
  'free wifi': <Wifi className="h-4 w-4" />,
  'pool': <Waves className="h-4 w-4" />,
  'swimming pool': <Waves className="h-4 w-4" />,
  'gym': <Dumbbell className="h-4 w-4" />,
  'fitness': <Dumbbell className="h-4 w-4" />,
  'restaurant': <UtensilsCrossed className="h-4 w-4" />,
  'dining': <UtensilsCrossed className="h-4 w-4" />,
  'fine dining': <UtensilsCrossed className="h-4 w-4" />,
  'spa': <Sparkles className="h-4 w-4" />,
  'room service': <Coffee className="h-4 w-4" />,
  'breakfast': <Coffee className="h-4 w-4" />,
  'parking': <ParkingCircle className="h-4 w-4" />,
  'free parking': <ParkingCircle className="h-4 w-4" />,
  'air conditioning': <Snowflake className="h-4 w-4" />,
  'bar': <Flame className="h-4 w-4" />,
  'laundry': <Shirt className="h-4 w-4" />,
  'concierge': <Phone className="h-4 w-4" />,
  'airport shuttle': <Car className="h-4 w-4" />,
  'butler service': <Shield className="h-4 w-4" />,
  'tv': <Tv className="h-4 w-4" />,
  'bathtub': <Bath className="h-4 w-4" />,
};

const getAmenityIcon = (amenity: string) => {
  const lower = amenity.toLowerCase();
  for (const [key, icon] of Object.entries(amenityIconMap)) {
    if (lower.includes(key)) return icon;
  }
  return <Check className="h-4 w-4" />;
};

const getRatingLabel = (r: number) => {
  if (r >= 4.5) return 'Exceptional';
  if (r >= 4.0) return 'Excellent';
  if (r >= 3.5) return 'Very Good';
  if (r >= 3.0) return 'Good';
  return 'Pleasant';
};

/* ─── Gallery Images Generator ─── */
/* ─── Room Type Data Generator ─── */
interface RoomTypeInfo {
  name: string;
  guests: number;
  beds: string;
  size: number;
  basePrice: number;
  features: string[];
  freeCancellation: boolean;
  noPrepayment: boolean;
  discount: number;
}

const generateRoomTypes = (roomTypes: string[], pricePerNight: number): RoomTypeInfo[] => {
  const defaults: Record<string, Partial<RoomTypeInfo>> = {
    'Standard': { guests: 2, beds: '1 double bed', size: 22, basePrice: 0.85, features: ['Air conditioning', 'Free WiFi', 'TV', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 0 },
    'Superior': { guests: 2, beds: '1 king bed', size: 28, basePrice: 1.0, features: ['Air conditioning', 'Free WiFi', 'Mini bar', 'City view', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Deluxe': { guests: 2, beds: '1 king bed', size: 32, basePrice: 1.15, features: ['Air conditioning', 'Free WiFi', 'Mini bar', 'Bathrobe', 'City view', 'Private bathroom', 'Balcony'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Premier Room': { guests: 2, beds: '1 king bed', size: 35, basePrice: 1.2, features: ['Air conditioning', 'Free WiFi', 'Lounge access', 'Mini bar', 'Premium toiletries', 'Balcony'], freeCancellation: true, noPrepayment: false, discount: 12 },
    'Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 48, basePrice: 1.6, features: ['Living area', 'Air conditioning', 'Free WiFi', 'Mini bar', 'Bathrobe', 'Panoramic view', 'Butler service'], freeCancellation: true, noPrepayment: true, discount: 20 },
    'Royal Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 65, basePrice: 2.2, features: ['Private lounge', 'Air conditioning', 'Free WiFi', 'Jacuzzi', 'Butler service', 'Dining area'], freeCancellation: false, noPrepayment: false, discount: 25 },
    'Luxury Suite': { guests: 3, beds: '1 king bed + living area', size: 55, basePrice: 1.8, features: ['Living area', 'Air conditioning', 'Free WiFi', 'Premium minibar', 'Bathrobe', 'City view'], freeCancellation: true, noPrepayment: true, discount: 18 },
    'Presidential Suite': { guests: 4, beds: '2 king beds + living area', size: 90, basePrice: 3.0, features: ['Multiple rooms', 'Private dining', 'Jacuzzi', 'Butler service', 'Panoramic view', 'Study'], freeCancellation: false, noPrepayment: false, discount: 30 },
    'Business Class': { guests: 2, beds: '1 king bed', size: 30, basePrice: 1.1, features: ['Work desk', 'Air conditioning', 'Free WiFi', 'Lounge access', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Dorm Bed': { guests: 1, beds: '1 bunk bed', size: 8, basePrice: 0.5, features: ['Shared bathroom', 'Free WiFi', 'Locker'], freeCancellation: true, noPrepayment: true, discount: 0 },
    'Private Room': { guests: 2, beds: '1 double bed', size: 14, basePrice: 0.8, features: ['Private bathroom', 'Free WiFi', 'Fan'], freeCancellation: true, noPrepayment: true, discount: 5 },
    'Garden Villa': { guests: 2, beds: '1 king bed', size: 45, basePrice: 1.5, features: ['Private garden', 'Air conditioning', 'Free WiFi', 'Outdoor shower', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Beach Villa': { guests: 2, beds: '1 king bed', size: 50, basePrice: 2.0, features: ['Beach access', 'Private pool', 'Air conditioning', 'Free WiFi', 'Butler service'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Wonderful Room': { guests: 2, beds: '1 king bed', size: 38, basePrice: 1.3, features: ['Air conditioning', 'Free WiFi', 'Music system', 'Mini bar', 'Rain shower'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Fabulous Suite': { guests: 3, beds: '1 king bed + daybed', size: 55, basePrice: 1.9, features: ['Private pool', 'Air conditioning', 'Free WiFi', 'Butler service', 'Terrace'], freeCancellation: true, noPrepayment: false, discount: 20 },
    'Tower Exclusive': { guests: 2, beds: '1 king bed', size: 33, basePrice: 1.15, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Cocktail hour', 'City view'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'ITC One Suite': { guests: 3, beds: '1 king bed + sofa', size: 52, basePrice: 1.7, features: ['Butler service', 'Private check-in', 'Air conditioning', 'Free WiFi', 'Lounge'], freeCancellation: true, noPrepayment: true, discount: 18 },
    'Royal Club': { guests: 2, beds: '1 king bed', size: 36, basePrice: 1.3, features: ['Club access', 'Air conditioning', 'Free WiFi', 'Evening cocktails', 'Express check-out'], freeCancellation: true, noPrepayment: true, discount: 14 },
    'Heritage Room': { guests: 2, beds: '1 four-poster bed', size: 30, basePrice: 1.1, features: ['Heritage décor', 'Air conditioning', 'Free WiFi', 'Antique furnishings'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Heritage Suite': { guests: 3, beds: '1 king bed + sitting area', size: 50, basePrice: 1.6, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Garden view'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Palace Room': { guests: 2, beds: '1 king bed', size: 40, basePrice: 1.4, features: ['Palace décor', 'Air conditioning', 'Free WiFi', 'Heritage views', 'Marble bathroom'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Nizam Suite': { guests: 3, beds: '1 four-poster king bed', size: 70, basePrice: 2.5, features: ['Antique furnishings', 'Private dining', 'Butler', 'Heritage art', 'Jacuzzi'], freeCancellation: false, noPrepayment: false, discount: 28 },
    'Historical Suite': { guests: 3, beds: '1 king bed + sitting room', size: 60, basePrice: 2.0, features: ['Museum-quality art', 'Private garden', 'Butler', 'Heritage walk', 'Marble bathroom'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Fairmont Room': { guests: 2, beds: '1 king bed', size: 33, basePrice: 1.1, features: ['Courtyard view', 'Air conditioning', 'Free WiFi', 'Rain shower', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Signature Suite': { guests: 3, beds: '1 king bed + living room', size: 55, basePrice: 1.8, features: ['Private lounge', 'Courtyard view', 'Butler', 'Air conditioning', 'Premium amenities'], freeCancellation: true, noPrepayment: false, discount: 18 },
    'Premium Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 50, basePrice: 1.5, features: ['Living area', 'Air conditioning', 'Free WiFi', 'City view', 'Bathrobes'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Ocean Room': { guests: 2, beds: '1 king bed', size: 35, basePrice: 1.2, features: ['Ocean view', 'Air conditioning', 'Free WiFi', 'Balcony', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Underwater Suite': { guests: 2, beds: '1 king bed', size: 48, basePrice: 4.0, features: ['Underwater views', 'Air conditioning', 'Free WiFi', 'Butler service', 'Private dining'], freeCancellation: false, noPrepayment: false, discount: 35 },
    'Deluxe King': { guests: 2, beds: '1 king bed', size: 30, basePrice: 1.1, features: ['City view', 'Air conditioning', 'Free WiFi', 'Mini bar', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'River View Suite': { guests: 3, beds: '1 king bed + sofa', size: 50, basePrice: 1.7, features: ['Thames view', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler service'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Superior King': { guests: 2, beds: '1 king bed', size: 28, basePrice: 1.0, features: ['Air conditioning', 'Free WiFi', 'Sitting area', 'Private bathroom', 'Afternoon tea'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Piccadilly Suite': { guests: 3, beds: '1 king bed + day bed', size: 55, basePrice: 2.0, features: ['Park view', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler', 'Grand décor'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Towers Club': { guests: 2, beds: '1 king bed', size: 34, basePrice: 1.2, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Evening cocktails', 'Express check-in'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Grand Chola Suite': { guests: 3, beds: '1 king bed + sitting area', size: 65, basePrice: 2.2, features: ['Chola-inspired décor', 'Private dining', 'Butler', 'Jacuzzi', 'Panoramic view'], freeCancellation: false, noPrepayment: false, discount: 25 },
    'Connemara Suite': { guests: 3, beds: '1 king bed + sitting area', size: 50, basePrice: 1.6, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Garden view'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Executive Club': { guests: 2, beds: '1 king bed', size: 32, basePrice: 1.15, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Work desk', 'Express laundry'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Sonar Suite': { guests: 3, beds: '1 king bed + sofa', size: 50, basePrice: 1.6, features: ['Garden view', 'Living area', 'Air conditioning', 'Free WiFi', 'Spa access'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Kohinoor Suite': { guests: 3, beds: '1 king bed + sofa', size: 55, basePrice: 1.8, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler', 'City view'], freeCancellation: true, noPrepayment: false, discount: 20 },
    'Executive Suite': { guests: 2, beds: '1 king bed', size: 40, basePrice: 1.3, features: ['Work desk', 'Lounge access', 'Air conditioning', 'Free WiFi', 'Mini bar', 'City view'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Superior Room': { guests: 2, beds: '1 queen bed', size: 26, basePrice: 0.95, features: ['Air conditioning', 'Free WiFi', 'TV', 'Private bathroom', 'Work desk'], freeCancellation: true, noPrepayment: true, discount: 5 },
    'Deluxe Suite': { guests: 3, beds: '1 king bed + living area', size: 60, basePrice: 3.5, features: ['Duplex layout', 'Private pool', 'Air conditioning', 'Butler', 'Panoramic views'], freeCancellation: false, noPrepayment: false, discount: 30 },
  };

  return roomTypes.map(rt => {
    const d = defaults[rt] || {};
    const price = Math.round(pricePerNight * (d.basePrice || 1.0));
    const origPrice = d.discount ? Math.round(price / (1 - (d.discount as number) / 100)) : price;
    return {
      name: rt,
      guests: d.guests || 2,
      beds: d.beds || '1 double bed',
      size: d.size || 25,
      basePrice: price,
      features: d.features || ['Air conditioning', 'Free WiFi', 'Private bathroom'],
      freeCancellation: d.freeCancellation !== false,
      noPrepayment: d.noPrepayment !== false,
      discount: d.discount || 0,
    };
  });
};

/* ─── Facilities categories ─── */
const facilitiesCategories = [
  {
    title: 'Great for your stay',
    icon: <Users className="h-5 w-5" />,
    items: ['Balcony', 'Private bathroom', 'Parking', 'Air conditioning', 'Bath', 'Terrace', 'Free WiFi', 'Kitchen'],
  },
  {
    title: 'Kitchen',
    icon: <UtensilsCrossed className="h-5 w-5" />,
    items: ['Dining table', 'Cleaning products', 'Electric kettle', 'Kitchen', 'Washing machine', 'Kitchenette'],
  },
  {
    title: 'Room amenities',
    icon: <BedDouble className="h-5 w-5" />,
    items: ['Socket near the bed', 'Seating Area', 'TV', 'Slippers', 'Ironing facilities', 'Tea/Coffee maker'],
  },
  {
    title: 'Safety & security',
    icon: <Lock className="h-5 w-5" />,
    items: ['Fire extinguishers', 'CCTV outside property', 'CCTV in common areas', 'Smoke alarms', 'Safe deposit box'],
  },
  {
    title: 'Cleaning services',
    icon: <Sparkles className="h-5 w-5" />,
    items: ['Daily housekeeping', 'Ironing service', 'Dry cleaning', 'Laundry'],
  },
];

/* ═══════════════════════════════════════════════════════════
   HOTEL DETAIL PAGE COMPONENT
   ═══════════════════════════════════════════════════════════ */
const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Gallery state
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  const [isFav, setIsFav] = useState(false);

  // Availability controls
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [showGuestDd, setShowGuestDd] = useState(false);
  const guestRef = useRef<HTMLDivElement>(null);

  // Room selection
  const [selectedRooms, setSelectedRooms] = useState<Record<string, number>>({});

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (guestRef.current && !guestRef.current.contains(e.target as Node)) setShowGuestDd(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchHotel = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/hotels/${id}`);
        if (data.success) setHotel(data.data);
        else setError('Hotel not found');
      } catch {
        setError('Failed to load hotel details');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchHotel();
  }, [id]);

  // Set default dates
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);
    setCheckIn(tomorrow.toISOString().split('T')[0]);
    setCheckOut(dayAfter.toISOString().split('T')[0]);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-10 w-10 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Loading hotel details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">Hotel Not Found</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <Link to="/hotels" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors">
              Browse Hotels
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const media = getHotelMedia(hotel.name, hotel.city);
  const galleryImages = [...media.photos, ...media.roomPhotos, ...media.facilityPhotos]
    .filter(photo => !failedPhotos.includes(photo));
  const roomTypeData = generateRoomTypes(hotel.roomTypes || ['Standard', 'Deluxe'], hotel.pricePerNight);
  const nights = checkIn && checkOut ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)) : 1;

  const totalSelectedRooms = Object.values(selectedRooms).reduce((a: number, b: any) => a + (b as number), 0);
  const totalPrice = Object.entries(selectedRooms).reduce((sum, [name, count]) => {
    const rt = roomTypeData.find(r => r.name === name);
    return sum + ((rt?.basePrice || 0) * nights * (count as number));
  }, 0);

  const minPrice = roomTypeData.length > 0 ? Math.min(...roomTypeData.map(rt => rt.basePrice)) : (hotel.pricePerNight || 0);
  const hotelMapAddress = `${hotel.name}, ${hotel.location}, ${hotel.city}`;
  const hotelMapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(hotelMapAddress)}&output=embed`;
  const hotelMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotelMapAddress)}`;
  const availabilityForRoom = (index: number) =>
    Math.max(1, Math.min(5, (hotel.availableRooms || 6) - index));
  const facilityShowcase = [
    { title: hotel.amenities?.[0] || 'Pool and leisure', text: 'Relaxation spaces prepared for your stay.', image: media.facilityPhotos[0] },
    { title: hotel.amenities?.[1] || 'Dining', text: 'On-site comfort and curated service.', image: media.facilityPhotos[1] },
    { title: hotel.amenities?.[2] || 'Wellness', text: 'Guest facilities available throughout your visit.', image: media.facilityPhotos[2] },
  ];

  const formatDate = (d: string) => {
    if (!d) return '';
    // Append T00:00:00 to treat yyyy-MM-dd as local midnight (not UTC midnight)
    const s = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d + 'T00:00:00' : d;
    return new Date(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const getBookingLink = () => {
    let priceToPass = totalPrice > 0 ? totalPrice : (minPrice * nights);
    let roomsToPass = totalSelectedRooms > 0 ? totalSelectedRooms : 1;
    let nameToPass = Object.keys(selectedRooms).filter(k => selectedRooms[k] > 0).join(', ');
    if (!nameToPass) nameToPass = roomTypeData[0]?.name || 'Standard Room';
    
    return `/booking?type=hotel&id=${hotel._id || hotel.id}&room=${encodeURIComponent(nameToPass)}&price=${priceToPass}&qty=${roomsToPass}&nights=${nights}`;
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <Navbar />

      {/* ── LIGHTBOX GALLERY ── */}
      {galleryOpen && galleryImages.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <button onClick={() => setGalleryOpen(false)} className="absolute top-4 right-4 text-white/70 hover:text-white z-10 p-2">
            <X className="h-8 w-8" />
          </button>
          <button onClick={() => setGalleryIndex((galleryIndex - 1 + galleryImages.length) % galleryImages.length)}
            className="absolute left-4 text-white/70 hover:text-white p-2 z-10">
            <ChevronLeft className="h-10 w-10" />
          </button>
          <img
            src={galleryImages[galleryIndex]}
            alt={`${hotel.name} property`}
            onError={() => {
              setFailedPhotos(prev => [...prev, galleryImages[galleryIndex]]);
              setGalleryOpen(false);
            }}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
          />
          <button onClick={() => setGalleryIndex((galleryIndex + 1) % galleryImages.length)}
            className="absolute right-4 text-white/70 hover:text-white p-2 z-10">
            <ChevronRight className="h-10 w-10" />
          </button>
          <div className="absolute bottom-6 text-white/60 text-sm font-medium">
            {galleryIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}

      <div className="max-w-[1100px] mx-auto px-4 pt-6 pb-10">

        {/* ── BREADCRUMB ── */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/hotels" className="hover:text-blue-600 transition-colors">Hotels</Link>
          <span>›</span>
          <span className="hover:text-blue-600 cursor-pointer">{hotel.city}</span>
          <span>›</span>
          <span className="text-gray-800 font-medium">{hotel.name}</span>
        </div>

        {/* ── HEADER ROW ── */}
        <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-1 mb-1">
              {[...Array(hotel.stars || 0)].map((_: any, i: number) => (
                <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
              ))}
              {hotel.propertyType && (
                <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">{hotel.propertyType}</span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{hotel.name}</h1>
            <p className="text-sm text-blue-600 flex items-center gap-1 font-medium cursor-pointer hover:underline">
              <MapPin className="h-3.5 w-3.5" /> {hotel.location}, {hotel.city}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsFav(!isFav)}
              className={`p-2.5 rounded-lg border transition-all ${isFav ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'}`}>
              <Heart className={`h-5 w-5 ${isFav ? 'fill-red-500' : ''}`} />
            </button>
            <button className="p-2.5 rounded-lg border border-gray-200 bg-white text-gray-400 hover:border-gray-300 transition-all">
              <Share2 className="h-5 w-5" />
            </button>
            <Link to={getBookingLink()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-colors shadow-sm">
              Reserve
            </Link>
          </div>
        </div>

        {/* ── PHOTO GALLERY ── */}
        {galleryImages.length > 0 ? (
          <>
            <div className={`grid ${galleryImages.length === 1 ? 'grid-cols-1' : 'grid-cols-4 grid-rows-2'} gap-2 rounded-xl overflow-hidden h-[420px]`}>
              <div className={`${galleryImages.length === 1 ? '' : 'col-span-2 row-span-2'} relative cursor-pointer group`} onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}>
                <img src={galleryImages[0]} alt={`${hotel.name} property`} onError={() => setFailedPhotos(prev => [...prev, galleryImages[0]])} className="w-full h-full object-cover group-hover:brightness-90 transition-all" />
              </div>
              {galleryImages.slice(1, 5).map((img, i) => (
                <div key={i} className="relative cursor-pointer group overflow-hidden" onClick={() => { setGalleryIndex(i + 1); setGalleryOpen(true); }}>
                  <img src={img} alt={`${hotel.name} property view ${i + 2}`} onError={() => setFailedPhotos(prev => [...prev, img])} className="w-full h-full object-cover group-hover:brightness-90 transition-all" />
                  {i === 3 && galleryImages.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-bold text-lg flex items-center gap-1">
                        <ImageIcon className="h-5 w-5" /> +{galleryImages.length - 5} photos
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {media.sourceUrl && !media.representative ? (
              <p className="text-[11px] text-gray-500 mt-2 mb-6">
                Exterior source: <a className="text-blue-600 hover:underline" href={media.sourceUrl} target="_blank" rel="noreferrer">{media.sourceLabel}</a>
                {media.credit ? ` | Credit: ${media.credit}` : ''}{media.license ? ` | ${media.license}` : ''}
                {' | '}Interior and facility imagery: demo gallery
              </p>
            ) : (
              <p className="text-[11px] text-gray-500 mt-2 mb-6">Curated property, room and facility gallery for localhost preview.</p>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white h-[240px] mb-6 flex flex-col items-center justify-center text-center px-6">
            <Building className="h-11 w-11 text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700 mb-1">Gallery temporarily unavailable</p>
            <p className="text-sm text-slate-500">Refresh to reload property and room photos.</p>
          </div>
        )}

        {/* ── MAIN CONTENT + SIDEBAR ── */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Content */}
          <div className="flex-1 min-w-0">

            {/* About this property */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About this property</h2>
              <p className="text-gray-600 leading-relaxed mb-4">{hotel.description}</p>
              {hotel.policies && (
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="text-gray-600">Check-in: <strong>{hotel.checkInTime || '14:00'}</strong> · Check-out: <strong>{hotel.checkOutTime || '11:00'}</strong></span>
                  </div>
                  {hotel.policies.cancellation && (
                    <div className="flex items-start gap-2">
                      <Shield className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      <span className="text-green-700">{hotel.policies.cancellation}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Most popular facilities */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Most popular facilities</h2>
              <div className="flex flex-wrap gap-4">
                {(hotel.amenities || []).map((a: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="text-gray-500">{getAmenityIcon(a)}</span>
                    <span className="font-medium">{a}</span>
                  </div>
                ))}
                {!hotel.policies?.smoking && (
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CigaretteOff className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Non-smoking rooms</span>
                  </div>
                )}
              </div>
            </div>

            {/* ── AVAILABILITY SECTION ── */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Facilities gallery</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {facilityShowcase.map((facility) => (
                  <div key={facility.title} className="rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                    <img
                      src={facility.image}
                      alt={`${hotel.name} ${facility.title}`}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="text-sm font-bold text-gray-900">{facility.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{facility.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="availability" className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900">Availability</h2>
                <span className="rounded-full bg-green-50 text-green-700 border border-green-100 px-3 py-1 text-xs font-bold">
                  {hotel.availableRooms || 'Rooms'} available for these dates
                </span>
              </div>

              {/* Date & Guest Bar */}
              <div className="flex flex-wrap items-end gap-3 mb-6 p-4 bg-[#febb02]/10 border-2 border-[#febb02] rounded-lg">
                <div className="flex-1 min-w-[180px]">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                    <CalendarDays className="h-3 w-3" /> Check-in — Check-out
                  </label>
                  <div className="flex items-center gap-2">
                    <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="border border-gray-300 rounded px-3 py-2 text-sm font-medium focus:outline-none focus:border-blue-500" />
                    <span className="text-gray-400">—</span>
                    <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      className="border border-gray-300 rounded px-3 py-2 text-sm font-medium focus:outline-none focus:border-blue-500" />
                  </div>
                </div>
                <div className="relative" ref={guestRef}>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                    <Users className="h-3 w-3" /> Guests & Rooms
                  </label>
                  <button type="button" onClick={() => setShowGuestDd(!showGuestDd)}
                    className="border border-gray-300 rounded px-4 py-2 text-sm font-medium bg-white hover:bg-gray-50 transition-colors flex items-center gap-2 min-w-[200px]">
                    <span>{guests} adult{guests > 1 ? 's' : ''} · {rooms} room{rooms > 1 ? 's' : ''}</span>
                    <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${showGuestDd ? 'rotate-180' : ''}`} />
                  </button>
                  {showGuestDd && (
                    <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-xl p-4 z-50 shadow-xl min-w-[220px]">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Adults</span>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} disabled={guests <= 1}
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-bold text-sm">{guests}</span>
                          <button type="button" onClick={() => setGuests(Math.min(10, guests + 1))} disabled={guests >= 10}
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Rooms</span>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setRooms(Math.max(1, rooms - 1))} disabled={rooms <= 1}
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-bold text-sm">{rooms}</span>
                          <button type="button" onClick={() => setRooms(Math.min(5, rooms + 1))} disabled={rooms >= 5}
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded font-bold text-sm transition-colors">
                  Change search
                </button>
              </div>

              {/* Room Type Table */}
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#003b95] text-white">
                      <th className="text-left px-4 py-3 font-bold min-w-[310px]">Room type</th>
                      <th className="text-center px-4 py-3 font-bold w-[100px]">Sleeps</th>
                      <th className="text-left px-4 py-3 font-bold w-[150px]">Today's price</th>
                      <th className="text-left px-4 py-3 font-bold min-w-[200px]">Your options</th>
                      <th className="text-center px-4 py-3 font-bold w-[130px]">Select rooms</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomTypeData.map((rt, idx) => (
                      <tr key={idx} className="border-t border-gray-200 align-top hover:bg-blue-50/30 transition-colors">
                        {/* Room info */}
                        <td className="px-4 py-4">
                          <img
                            src={media.roomPhotos[idx % media.roomPhotos.length]}
                            alt={`${rt.name} at ${hotel.name}`}
                            className="h-24 w-full rounded-lg object-cover mb-3"
                          />
                          <p className="font-bold text-blue-700 text-sm mb-1 hover:underline cursor-pointer">{rt.name}</p>
                          <span className={`inline-block text-[11px] font-bold px-2 py-1 rounded mb-2 ${availabilityForRoom(idx) <= 2 ? 'bg-orange-50 text-orange-700' : 'bg-green-50 text-green-700'}`}>
                                {availabilityForRoom(idx) <= 2 ? `Only ${availabilityForRoom(idx)} left` : availabilityForRoom(idx) === 5 ? '5+ rooms available' : `${availabilityForRoom(idx)} rooms available`}
                          </span>
                          <p className="text-xs text-gray-500 mb-2">{rt.beds} · {rt.size} m²</p>
                          <div className="flex flex-wrap gap-1">
                            {rt.features.slice(0, 5).map((f, fi) => (
                              <span key={fi} className="inline-flex items-center gap-1 text-[11px] text-gray-500 bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded">
                                <Check className="h-2.5 w-2.5 text-green-500" /> {f}
                              </span>
                            ))}
                            {rt.features.length > 5 && (
                              <span className="text-[11px] text-blue-600 font-medium cursor-pointer">+{rt.features.length - 5} more</span>
                            )}
                          </div>
                        </td>
                        {/* Guests */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex items-center justify-center gap-0.5">
                            {[...Array(rt.guests)].map((_, gi) => (
                              <Users key={gi} className="h-4 w-4 text-gray-600" />
                            ))}
                          </div>
                        </td>
                        {/* Price */}
                        <td className="px-4 py-4">
                          {rt.discount > 0 && (
                            <p className="text-xs text-gray-400 line-through">₹{Math.round(rt.basePrice / (1 - rt.discount / 100)).toLocaleString()}</p>
                          )}
                          <p className="font-bold text-gray-900">₹{rt.basePrice.toLocaleString()}</p>
                          <p className="text-[10px] text-gray-400">+ ₹{Math.round(rt.basePrice * 0.18).toLocaleString()} taxes</p>
                          {rt.discount > 0 && (
                            <span className="inline-block mt-1 text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                              {rt.discount}% off
                            </span>
                          )}
                        </td>
                        {/* Options */}
                        <td className="px-4 py-4">
                          {rt.freeCancellation && (
                            <div className="flex items-start gap-1.5 mb-1.5">
                              <Check className="h-3.5 w-3.5 text-green-600 mt-0.5 shrink-0" />
                              <span className="text-xs text-green-700 font-medium">Free cancellation</span>
                            </div>
                          )}
                          {rt.noPrepayment && (
                            <div className="flex items-start gap-1.5 mb-1.5">
                              <Check className="h-3.5 w-3.5 text-green-600 mt-0.5 shrink-0" />
                              <span className="text-xs text-green-700 font-medium">No prepayment needed</span>
                            </div>
                          )}
                        </td>
                        {/* Select */}
                        <td className="px-4 py-4 text-center">
                          <select
                            value={selectedRooms[rt.name] || 0}
                            onChange={e => setSelectedRooms(prev => ({ ...prev, [rt.name]: Number(e.target.value) }))}
                            className="border border-gray-300 rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:border-blue-500 mb-2 w-16">
                            {[...Array(availabilityForRoom(idx) + 1)].map((_, n) => <option key={n} value={n}>{n}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Reserve Bar */}
              {totalSelectedRooms > 0 && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between flex-wrap gap-3 animate-in fade-in slide-in-from-bottom-4">
                  <div>
                    <p className="text-sm text-gray-600">
                      <strong className="text-gray-900">{totalSelectedRooms} room{totalSelectedRooms > 1 ? 's' : ''}</strong> for {nights} night{nights > 1 ? 's' : ''}
                    </p>
                    <p className="text-2xl font-black text-gray-900">₹{totalPrice.toLocaleString()} <span className="text-xs font-normal text-gray-400">+ taxes</span></p>
                  </div>
                  <Link to={getBookingLink()}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold transition-colors shadow-md flex items-center gap-2">
                    I'll reserve <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* ── FACILITIES SECTION ── */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-5">
                Facilities of {hotel.name}
              </h2>
              {/* Popular facilities strip */}
              <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-gray-100">
                {(hotel.amenities || []).slice(0, 8).map((a: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-green-600">{getAmenityIcon(a)}</span>
                    <span>{a}</span>
                  </div>
                ))}
              </div>
              {/* Categorized facilities grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {facilitiesCategories.map((cat, ci) => (
                  <div key={ci}>
                    <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                      <span className="text-gray-500">{cat.icon}</span> {cat.title}
                    </h3>
                    <ul className="space-y-1.5">
                      {cat.items.map((item, ii) => (
                        <li key={ii} className="flex items-center gap-2 text-sm text-gray-600">
                          <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* ── HOUSE RULES ── */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">House rules</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">Check-in</p>
                    <p className="text-sm text-gray-600">From {hotel.checkInTime || '14:00'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">Check-out</p>
                    <p className="text-sm text-gray-600">Until {hotel.checkOutTime || '11:00'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                    <Info className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">Cancellation</p>
                    <p className="text-sm text-gray-600">{hotel.policies?.cancellation || 'Free cancellation'}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-gray-100">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {hotel.policies?.pets ? <PawPrint className="h-4 w-4 text-green-500" /> : <PawPrint className="h-4 w-4 text-red-400" />}
                  <span>{hotel.policies?.pets ? 'Pets allowed' : 'No pets allowed'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {hotel.policies?.smoking ? <Cigarette className="h-4 w-4 text-gray-400" /> : <CigaretteOff className="h-4 w-4 text-green-500" />}
                  <span>{hotel.policies?.smoking ? 'Smoking allowed' : 'Non-smoking'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <div className="lg:w-[320px] shrink-0">
            <div className="sticky top-20 space-y-4">
              {/* Rating Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{getRatingLabel(hotel.rating)}</p>
                    <p className="text-xs text-gray-400">{hotel.reviews?.toLocaleString()} reviews</p>
                  </div>
                  <div className="bg-[#003b95] text-white px-3 py-2 rounded-tl-lg rounded-tr-lg rounded-br-lg font-bold text-lg">
                    {hotel.rating}
                  </div>
                </div>
                <div className="space-y-2 mt-4">
                  {['Staff', 'Facilities', 'Cleanliness', 'Comfort', 'Value', 'Location'].map((cat, i) => {
                    const score = Math.max(6, Math.min(10, (hotel.rating * 2) + (i % 3 === 0 ? 0.2 : -0.1 * i)));
                    const pct = (score / 10) * 100;
                    return (
                      <div key={cat} className="flex items-center gap-3">
                        <span className="text-xs text-gray-500 w-20">{cat}</span>
                        <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div className="h-full bg-[#003b95] rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-bold text-gray-700 w-7">{score.toFixed(1)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Property Map */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <iframe
                  title={`Map of ${hotel.name}`}
                  src={hotelMapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-44 w-full border-0"
                />
                <div className="p-4">
                  <p className="text-sm font-medium text-gray-800">{hotel.location}</p>
                  <p className="text-xs text-gray-400">{hotel.city}</p>
                  <a href={hotelMapUrl} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-sm font-bold text-blue-600 hover:text-blue-700">
                    <MapPin className="h-4 w-4" /> Open full map
                  </a>
                </div>
              </div>

              {/* Property highlights */}
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h3 className="font-bold text-gray-900 text-sm mb-3">Property highlights</h3>
                <div className="space-y-3">
                  {(hotel.roomViews || []).map((v: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <Building className="h-4 w-4 text-gray-400" />
                      <span>{v}</span>
                    </div>
                  ))}
                  {hotel.totalRooms && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <BedDouble className="h-4 w-4 text-gray-400" />
                      <span>{hotel.totalRooms} rooms</span>
                    </div>
                  )}
                  {hotel.availableRooms && (
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <Check className="h-4 w-4" />
                      <span>{hotel.availableRooms} rooms available</span>
                    </div>
                  )}
                  {!hotel.policies?.parking && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ParkingCircle className="h-4 w-4 text-gray-400" />
                      <span>Free private parking</span>
                    </div>
                  )}
                </div>
                <Link to={`/booking?type=hotel&id=${hotel._id || hotel.id}`}
                  className="block w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold text-sm text-center transition-colors shadow-sm">
                  Reserve
                </Link>
              </div>

              {/* Price sidebar */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg p-5 text-white">
                <p className="text-sm font-medium text-blue-200 mb-1">Starting from</p>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-black">₹{minPrice.toLocaleString()}</span>
                  <span className="text-blue-200 text-sm">/ night</span>
                </div>
                <p className="text-xs text-blue-200 mb-4">Excludes taxes & fees</p>
                <a href="#availability"
                  className="block w-full bg-white text-blue-700 py-3 rounded-lg font-bold text-sm text-center hover:bg-blue-50 transition-colors">
                  See availability
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HotelDetailPage;
