// ============================================================
// FlyEasy - Centralized Mock Data
// All realistic seed data for flights, hotels, cabs, and deals
// ============================================================

export interface Flight {
  id: string;
  airline: string;
  airlineLogo: string;
  flightNumber: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopCity?: string;
  prices: {
    economy: number;
    premium: number;
    business: number;
    first: number;
  };
  currency: string;
  seatsAvailable: number;
  amenities: string[];
  rating: number;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  city: string;
  image: string;
  rating: number;
  reviews: number;
  pricePerNight: number;
  currency: string;
  stars: number;
  amenities: string[];
  roomTypes: string[];
  description: string;
  available: boolean;
}

export interface Cab {
  id: string;
  type: string;
  name: string;
  image: string;
  capacity: number;
  pricePerKm: number;
  baseFare: number;
  currency: string;
  rating: number;
  driver: string;
  eta: string;
  features: string[];
  available: boolean;
}

export interface Deal {
  id: string;
  title: string;
  subtitle: string;
  discount: string;
  image: string;
  category: 'flight' | 'hotel' | 'package' | 'cab';
  validUntil: string;
  code: string;
}

export interface Booking {
  id: string;
  type: 'flight' | 'hotel' | 'cab';
  title: string;
  subtitle: string;
  date: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  amount: number;
  currency: string;
  reference: string;
}

// ─── FLIGHTS ───────────────────────────────────────────────
export const flights: Flight[] = [
  {
    id: 'FL001',
    airline: 'IndiGo',
    airlineLogo: 'https://images.kiwi.com/airlines/64/6E.png',
    flightNumber: '6E-2142',
    from: 'New Delhi',
    fromCode: 'DEL',
    to: 'Mumbai',
    toCode: 'BOM',
    departureTime: '06:15',
    arrivalTime: '08:30',
    duration: '2h 15m',
    stops: 0,
    prices: { economy: 4299, premium: 7500, business: 15500, first: 32000 },
    currency: '₹',
    seatsAvailable: 23,
    amenities: ['Meal', 'WiFi', 'USB Charging'],
    rating: 4.2,
  },
  {
    id: 'FL002',
    airline: 'Air India',
    airlineLogo: 'https://images.kiwi.com/airlines/64/AI.png',
    flightNumber: 'AI-865',
    from: 'New Delhi',
    fromCode: 'DEL',
    to: 'Mumbai',
    toCode: 'BOM',
    departureTime: '09:00',
    arrivalTime: '11:20',
    duration: '2h 20m',
    stops: 0,
    prices: { economy: 5150, premium: 8200, business: 19000, first: 45000 },
    currency: '₹',
    seatsAvailable: 14,
    amenities: ['Meal', 'Entertainment', 'Blanket'],
    rating: 4.0,
  },
  {
    id: 'FL003',
    airline: 'Vistara',
    airlineLogo: 'https://images.kiwi.com/airlines/64/UK.png',
    flightNumber: 'UK-955',
    from: 'Bangalore',
    fromCode: 'BLR',
    to: 'Goa',
    toCode: 'GOI',
    departureTime: '07:30',
    arrivalTime: '08:50',
    duration: '1h 20m',
    stops: 0,
    prices: { economy: 3850, premium: 6100, business: 12500, first: 28000 },
    currency: '₹',
    seatsAvailable: 31,
    amenities: ['Meal', 'WiFi', 'Extra Legroom'],
    rating: 4.5,
  },
  {
    id: 'FL004',
    airline: 'SpiceJet',
    airlineLogo: 'https://images.kiwi.com/airlines/64/SG.png',
    flightNumber: 'SG-127',
    from: 'Mumbai',
    fromCode: 'BOM',
    to: 'Chennai',
    toCode: 'MAA',
    departureTime: '14:00',
    arrivalTime: '16:15',
    duration: '2h 15m',
    stops: 0,
    prices: { economy: 3200, premium: 5800, business: 11000, first: 24000 },
    currency: '₹',
    seatsAvailable: 45,
    amenities: ['Snacks'],
    rating: 3.8,
  },
  {
    id: 'FL005',
    airline: 'Emirates',
    airlineLogo: 'https://images.kiwi.com/airlines/64/EK.png',
    flightNumber: 'EK-501',
    from: 'Mumbai',
    fromCode: 'BOM',
    to: 'Dubai',
    toCode: 'DXB',
    departureTime: '22:30',
    arrivalTime: '01:00',
    duration: '3h 30m',
    stops: 0,
    prices: { economy: 12500, premium: 18500, business: 45000, first: 120000 },
    currency: '₹',
    seatsAvailable: 8,
    amenities: ['Lounge', 'Gourmet Meal', 'Flat Bed', 'WiFi', 'Entertainment'],
    rating: 4.9,
  },
  {
    id: 'FL006',
    airline: 'IndiGo',
    airlineLogo: 'https://images.kiwi.com/airlines/64/6E.png',
    flightNumber: '6E-5501',
    from: 'Hyderabad',
    fromCode: 'HYD',
    to: 'Kolkata',
    toCode: 'CCU',
    departureTime: '11:45',
    arrivalTime: '14:15',
    duration: '2h 30m',
    stops: 0,
    prices: { economy: 4750, premium: 7000, business: 16000, first: 31000 },
    currency: '₹',
    seatsAvailable: 19,
    amenities: ['Meal', 'WiFi'],
    rating: 4.1,
  },
  {
    id: 'FL007',
    airline: 'Vistara',
    airlineLogo: 'https://images.kiwi.com/airlines/64/UK.png',
    flightNumber: 'UK-811',
    from: 'Delhi',
    fromCode: 'DEL',
    to: 'Goa',
    toCode: 'GOI',
    departureTime: '16:20',
    arrivalTime: '19:10',
    duration: '2h 50m',
    stops: 0,
    prices: { economy: 4200, premium: 6200, business: 18000, first: 34000 },
    currency: '₹',
    seatsAvailable: 12,
    amenities: ['Meal', 'WiFi', 'Priority Boarding', 'Extra Legroom'],
    rating: 4.6,
  },
  {
    id: 'FL008',
    airline: 'Air India',
    airlineLogo: 'https://images.kiwi.com/airlines/64/AI.png',
    flightNumber: 'AI-102',
    from: 'Delhi',
    fromCode: 'DEL',
    to: 'London',
    toCode: 'LHR',
    departureTime: '02:00',
    arrivalTime: '07:30',
    duration: '9h 30m',
    stops: 0,
    prices: { economy: 42000, premium: 65000, business: 135000, first: 280000 },
    currency: '₹',
    seatsAvailable: 38,
    amenities: ['Meal', 'Entertainment', 'Blanket', 'WiFi'],
    rating: 4.0,
  },
];

// ─── HOTELS ───────────────────────────────────────────────
// Real hotels with verified working image URLs
export const hotels: Hotel[] = [
  {
    id: 'HT_MUM_1',
    name: 'The Taj Mahal Palace',
    location: 'Apollo Bunder, Colaba',
    city: 'Mumbai',
    image: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=600&q=80',
    rating: 4.8, reviews: 4250, pricePerNight: 15000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Gym', 'WiFi', 'Room Service'],
    roomTypes: ['Deluxe', 'Suite'],
    description: 'Iconic heritage luxury hotel overlooking the Gateway of India with world-class dining and legendary service since 1903.',
    available: true
  },
  {
    id: 'HT_MUM_2',
    name: 'Trident Nariman Point',
    location: 'Nariman Point',
    city: 'Mumbai',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d955e41f2?w=600&q=80',
    rating: 4.6, reviews: 3100, pricePerNight: 11500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'WiFi'],
    roomTypes: ['Standard', 'Deluxe'],
    description: 'Contemporary luxury hotel on Marine Drive with stunning Arabian Sea views and award-winning cuisine.',
    available: true
  },
  {
    id: 'HT_MUM_3',
    name: 'JW Marriott Mumbai Juhu',
    location: 'Juhu Tara Road',
    city: 'Mumbai',
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80',
    rating: 4.7, reviews: 4800, pricePerNight: 14000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Beach Access'],
    roomTypes: ['Deluxe', 'Suite'],
    description: 'Beachfront luxury on Juhu Beach with 15 restaurants and bars, spa, and ocean-view rooms.',
    available: true
  },
  {
    id: 'HT_DEL_1',
    name: 'The Leela Palace',
    location: 'Chanakyapuri',
    city: 'New Delhi',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
    rating: 4.9, reviews: 2900, pricePerNight: 18000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Gym', 'WiFi', 'Butler Service'],
    roomTypes: ['Premier Room', 'Royal Suite'],
    description: 'Award-winning palatial hotel in the Diplomatic Enclave with rooftop infinity pool and Michelin-worthy dining.',
    available: true
  },
  {
    id: 'HT_DEL_2',
    name: 'Taj Palace New Delhi',
    location: 'Diplomatic Enclave',
    city: 'New Delhi',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80',
    rating: 4.7, reviews: 3200, pricePerNight: 12000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Golf'],
    roomTypes: ['Deluxe', 'Luxury Suite'],
    description: 'Grand luxury hotel set on six acres of lush gardens with world-class restaurants and spa.',
    available: true
  },
  {
    id: 'HT_DEL_3',
    name: 'Radisson Blu Plaza Delhi',
    location: 'Mahipalpur',
    city: 'New Delhi',
    image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=600&q=80',
    rating: 4.4, reviews: 2100, pricePerNight: 7500, currency: '₹', stars: 4,
    amenities: ['Pool', 'Gym', 'Restaurant', 'WiFi', 'Airport Shuttle'],
    roomTypes: ['Standard', 'Superior', 'Business Class'],
    description: 'Premium airport hotel with modern amenities, rooftop pool, and complimentary airport transfers.',
    available: true
  },
  {
    id: 'HT_BLR_1',
    name: 'The Leela Palace Bangalore',
    location: 'Old Airport Road',
    city: 'Bangalore',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&q=80',
    rating: 4.8, reviews: 2400, pricePerNight: 16000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'WiFi', 'Concierge'],
    roomTypes: ['Royal Club', 'Presidential Suite'],
    description: 'Palatial luxury inspired by the Vijayanagara dynasty with rooftop bar and award-winning spa.',
    available: true
  },
  {
    id: 'HT_BLR_2',
    name: 'Taj West End',
    location: 'Race Course Road',
    city: 'Bangalore',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80',
    rating: 4.7, reviews: 1800, pricePerNight: 13500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Gym', 'Heritage Gardens'],
    roomTypes: ['Deluxe', 'Heritage Suite'],
    description: 'Heritage hotel nestled in 20 acres of tropical gardens, dating back to 1887.',
    available: true
  },
  {
    id: 'HT_BLR_3',
    name: 'ITC Gardenia',
    location: 'Residency Road',
    city: 'Bangalore',
    image: 'https://images.unsplash.com/photo-1582719478250-c8940026e632?w=600&q=80',
    rating: 4.6, reviews: 2700, pricePerNight: 11000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Restaurant', 'WiFi', 'Business Center'],
    roomTypes: ['Tower Exclusive', 'ITC One Suite'],
    description: 'LEED Platinum certified luxury hotel with award-winning restaurants and eco-friendly design.',
    available: true
  },
  {
    id: 'HT_GOA_1',
    name: 'Taj Exotica Resort & Spa',
    location: 'Benaulim, South Goa',
    city: 'Goa',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&q=80',
    rating: 4.8, reviews: 3200, pricePerNight: 19500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Private Beach', 'Spa', 'Restaurant', 'WiFi'],
    roomTypes: ['Garden Villa', 'Beach Villa'],
    description: 'Mediterranean-style luxury on 56 acres with private beach, Jiva Spa, and championship golf.',
    available: true
  },
  {
    id: 'HT_GOA_2',
    name: 'W Goa',
    location: 'Vagator Beach',
    city: 'Goa',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80',
    rating: 4.5, reviews: 1900, pricePerNight: 15000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Bar', 'DJ Nights'],
    roomTypes: ['Wonderful Room', 'Fabulous Suite'],
    description: 'Chic, vibrant luxury resort perched on a cliff above Vagator Beach with WET deck and party vibe.',
    available: true
  },
  {
    id: 'HT_GOA_3',
    name: 'Zostel Goa',
    location: 'Anjuna',
    city: 'Goa',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
    rating: 4.2, reviews: 1500, pricePerNight: 1200, currency: '₹', stars: 3,
    amenities: ['WiFi', 'Lounge', 'Cafe', 'Beach Shuttle'],
    roomTypes: ['Dorm Bed', 'Private Room'],
    description: 'Popular backpacker hostel steps from Anjuna Beach with vibrant community and budget-friendly stays.',
    available: true
  },
  {
    id: 'HT_MAA_1',
    name: 'ITC Grand Chola',
    location: 'Guindy',
    city: 'Chennai',
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600&q=80',
    rating: 4.7, reviews: 3100, pricePerNight: 12500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Multiple Restaurants', 'Gym'],
    roomTypes: ['Towers Club', 'Grand Chola Suite'],
    description: 'Palatial 600-room hotel inspired by the Chola dynasty with 11 restaurants and Kaya Kalp Spa.',
    available: true
  },
  {
    id: 'HT_MAA_2',
    name: 'Taj Connemara',
    location: 'Binny Road',
    city: 'Chennai',
    image: 'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=600&q=80',
    rating: 4.5, reviews: 1800, pricePerNight: 9500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Heritage Bar', 'Restaurant', 'Gym'],
    roomTypes: ['Heritage Room', 'Connemara Suite'],
    description: 'South India oldest heritage hotel, built in 1854, blending colonial charm with modern luxury.',
    available: true
  },
  {
    id: 'HT_HYD_1',
    name: 'Taj Falaknuma Palace',
    location: 'Engine Bowli',
    city: 'Hyderabad',
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80',
    rating: 4.9, reviews: 2200, pricePerNight: 35000, currency: '₹', stars: 5,
    amenities: ['Palace', 'Pool', 'Heritage Walks', 'Fine Dining'],
    roomTypes: ['Palace Room', 'Nizam Suite'],
    description: 'Former palace of the Nizam of Hyderabad, now a breathtaking heritage hotel 2000 feet above the city.',
    available: true
  },
  {
    id: 'HT_HYD_2',
    name: 'Novotel Hyderabad Convention Centre',
    location: 'HITEC City',
    city: 'Hyderabad',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&q=80',
    rating: 4.4, reviews: 2900, pricePerNight: 8500, currency: '₹', stars: 4,
    amenities: ['Pool', 'Convention Space', 'WiFi', 'Gym'],
    roomTypes: ['Superior Room', 'Executive Suite'],
    description: 'Modern business hotel in HITEC City with largest pillarless convention centre in South India.',
    available: true
  },
  {
    id: 'HT_CCU_1',
    name: 'The Oberoi Grand',
    location: 'Chowringhee Road',
    city: 'Kolkata',
    image: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&q=80',
    rating: 4.8, reviews: 2600, pricePerNight: 12000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Gym'],
    roomTypes: ['Deluxe', 'Kohinoor Suite'],
    description: 'The Grand Dame of Chowringhee — a Victorian-era luxury landmark in the heart of Kolkata.',
    available: true
  },
  {
    id: 'HT_CCU_2',
    name: 'ITC Sonar',
    location: 'JBS Haldane Avenue',
    city: 'Kolkata',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80',
    rating: 4.6, reviews: 2100, pricePerNight: 9500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Garden', 'WiFi'],
    roomTypes: ['Executive Club', 'Sonar Suite'],
    description: 'Luxury business resort set on landscaped grounds with multiple dining venues and Kaya Kalp Spa.',
    available: true
  },
  {
    id: 'HT_JAI_1',
    name: 'Rambagh Palace',
    location: 'Bhawani Singh Road',
    city: 'Jaipur',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&q=80',
    rating: 4.9, reviews: 3500, pricePerNight: 28000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Heritage Walks', 'Polo Bar'],
    roomTypes: ['Palace Room', 'Historical Suite'],
    description: 'Former residence of the Maharaja of Jaipur — the Jewel of Jaipur, with Mughal gardens and polo ground.',
    available: true
  },
  {
    id: 'HT_JAI_2',
    name: 'Fairmont Jaipur',
    location: 'Kukas',
    city: 'Jaipur',
    image: 'https://images.unsplash.com/photo-1551918120-9739cb430c6d?w=600&q=80',
    rating: 4.6, reviews: 2200, pricePerNight: 14000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Gym'],
    roomTypes: ['Fairmont Room', 'Signature Suite'],
    description: 'Majestic Mughal-inspired architecture with grand courtyards, peacock-themed interiors, and luxury spa.',
    available: true
  },
  {
    id: 'HT_BHO_1',
    name: 'Jehan Numa Palace Hotel',
    location: 'Shamla Hills',
    city: 'Bhopal',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80',
    rating: 4.7, reviews: 1500, pricePerNight: 8500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Gym', 'Horse Riding'],
    roomTypes: ['Heritage Room', 'Premium Suite'],
    description: 'A stunning 19th-century Nawabi palace with equestrian center, lush gardens, and authentic heritage.',
    available: true
  },
  {
    id: 'HT_BHO_2',
    name: 'Courtyard by Marriott Bhopal',
    location: 'DB City Mall, Arera Hills',
    city: 'Bhopal',
    image: 'https://images.unsplash.com/photo-1606402179428-a57976d71fa4?w=600&q=80',
    rating: 4.5, reviews: 1800, pricePerNight: 6500, currency: '₹', stars: 5,
    amenities: ['Pool', 'Gym', 'Restaurant', 'WiFi'],
    roomTypes: ['Deluxe', 'Executive Suite'],
    description: 'Modern upscale hotel connected to DB City Mall with rooftop pool and contemporary dining.',
    available: true
  },
  {
    id: 'HT_BHO_3',
    name: 'Noor-Us-Sabah Palace',
    location: 'VIP Road, Koh-e-Fiza',
    city: 'Bhopal',
    image: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=600&q=80',
    rating: 4.6, reviews: 1200, pricePerNight: 7000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Lake View', 'Restaurant', 'Heritage Tours'],
    roomTypes: ['Standard', 'Royal Suite'],
    description: 'Heritage palace hotel with breathtaking views of the Upper Lake, built by the royal Bhopal family.',
    available: true
  },
  {
    id: 'HT_DXB_1',
    name: 'Burj Al Arab Jumeirah',
    location: 'Jumeirah Street',
    city: 'Dubai',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80',
    rating: 5.0, reviews: 5200, pricePerNight: 125000, currency: '₹', stars: 5,
    amenities: ['Private Beach', 'Spa', 'Helipad', 'Butler Service'],
    roomTypes: ['Deluxe Suite', 'Royal Suite'],
    description: 'The world iconic sail-shaped ultra-luxury hotel, standing on its own island with duplex suites.',
    available: true
  },
  {
    id: 'HT_DXB_2',
    name: 'Atlantis The Palm',
    location: 'Palm Jumeirah',
    city: 'Dubai',
    image: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=600&q=80',
    rating: 4.8, reviews: 8900, pricePerNight: 35000, currency: '₹', stars: 5,
    amenities: ['Waterpark', 'Aquarium', 'Spa', 'Multiple Restaurants'],
    roomTypes: ['Ocean Room', 'Underwater Suite'],
    description: 'Iconic ocean-themed resort on Palm Jumeirah with Aquaventure Waterpark and Lost Chambers Aquarium.',
    available: true
  },
  {
    id: 'HT_LHR_1',
    name: 'The Savoy',
    location: 'Strand',
    city: 'London',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80',
    rating: 4.8, reviews: 3400, pricePerNight: 65000, currency: '₹', stars: 5,
    amenities: ['Pool', 'Spa', 'Fine Dining', 'Thames View'],
    roomTypes: ['Deluxe King', 'River View Suite'],
    description: 'Legendary 5-star hotel on the Strand, first opened in 1889, with Art Deco interiors and Thames views.',
    available: true
  },
  {
    id: 'HT_LHR_2',
    name: 'The Ritz London',
    location: 'Piccadilly',
    city: 'London',
    image: 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=600&q=80',
    rating: 4.7, reviews: 2900, pricePerNight: 70000, currency: '₹', stars: 5,
    amenities: ['Afternoon Tea', 'Restaurant', 'Gym', 'Concierge'],
    roomTypes: ['Superior King', 'Piccadilly Suite'],
    description: 'Quintessentially British luxury since 1906, famous for its legendary afternoon tea and Louis XVI interiors.',
    available: true
  }
];

// ─── CABS ───────────────────────────────────────────────
export const cabs: Cab[] = [
  {
    id: 'CB001',
    type: 'Mini',
    name: 'Swift Dzire',
    image: '🚗',
    capacity: 4,
    pricePerKm: 9,
    baseFare: 50,
    currency: '₹',
    rating: 4.3,
    driver: 'Rajesh K.',
    eta: '3 min',
    features: ['AC', 'Music System'],
    available: true,
  },
  {
    id: 'CB002',
    type: 'Sedan',
    name: 'Honda City',
    image: '🚙',
    capacity: 4,
    pricePerKm: 13,
    baseFare: 80,
    currency: '₹',
    rating: 4.5,
    driver: 'Amit S.',
    eta: '5 min',
    features: ['AC', 'Premium Sound', 'Leather Seats'],
    available: true,
  },
  {
    id: 'CB003',
    type: 'SUV',
    name: 'Toyota Innova Crysta',
    image: '🚐',
    capacity: 7,
    pricePerKm: 18,
    baseFare: 120,
    currency: '₹',
    rating: 4.7,
    driver: 'Vikram P.',
    eta: '8 min',
    features: ['AC', 'Spacious', 'Captain Seats', 'Luggage Space'],
    available: true,
  },
  {
    id: 'CB004',
    type: 'Luxury',
    name: 'Mercedes E-Class',
    image: '🏎️',
    capacity: 4,
    pricePerKm: 35,
    baseFare: 250,
    currency: '₹',
    rating: 4.9,
    driver: 'Suresh M.',
    eta: '12 min',
    features: ['AC', 'Premium Leather', 'WiFi', 'Water Bottle', 'Chauffeur'],
    available: true,
  },
  {
    id: 'CB005',
    type: 'Auto',
    name: 'Auto Rickshaw',
    image: '🛺',
    capacity: 3,
    pricePerKm: 6,
    baseFare: 25,
    currency: '₹',
    rating: 4.0,
    driver: 'Ravi D.',
    eta: '2 min',
    features: ['Open Air', 'Quick'],
    available: true,
  },
  {
    id: 'CB006',
    type: 'Bike',
    name: 'Bike Taxi',
    image: '🏍️',
    capacity: 1,
    pricePerKm: 5,
    baseFare: 15,
    currency: '₹',
    rating: 4.1,
    driver: 'Karan J.',
    eta: '1 min',
    features: ['Helmet Provided', 'Fastest'],
    available: true,
  },
];

// ─── DEALS ───────────────────────────────────────────────
export const deals: Deal[] = [
  {
    id: 'DL001',
    title: 'Goa Getaway',
    subtitle: 'Flight + 3-Night Hotel from ₹8,999',
    discount: '35% OFF',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
    category: 'package',
    validUntil: '2026-05-15',
    code: 'GOAFUN35',
  },
  {
    id: 'DL002',
    title: 'Business Class Upgrade',
    subtitle: 'Upgrade to business class on select routes',
    discount: '20% OFF',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&q=80',
    category: 'flight',
    validUntil: '2026-04-30',
    code: 'BIZUP20',
  },
  {
    id: 'DL003',
    title: 'Weekend Hotel Stays',
    subtitle: 'Exclusive rates at 5-star properties',
    discount: '₹2,000 OFF',
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80',
    category: 'hotel',
    validUntil: '2026-04-25',
    code: 'WEEKEND2K',
  },
  {
    id: 'DL004',
    title: 'First Cab Ride Free',
    subtitle: 'Up to ₹200 off on your first ride',
    discount: '₹200 OFF',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&q=80',
    category: 'cab',
    validUntil: '2026-05-31',
    code: 'FIRSTRIDE',
  },
];

// ─── MOCK USER BOOKINGS ───────────────────────────────────
export const mockBookings: Booking[] = [
  {
    id: 'BK001',
    type: 'flight',
    title: 'Delhi → Mumbai',
    subtitle: 'IndiGo 6E-2142 · Economy',
    date: '2026-04-15',
    status: 'confirmed',
    amount: 4299,
    currency: '₹',
    reference: 'FE-9X8K2M',
  },
  {
    id: 'BK002',
    type: 'hotel',
    title: 'The Taj Mahal Palace',
    subtitle: '2 Nights · Deluxe Room',
    date: '2026-04-20',
    status: 'confirmed',
    amount: 30000,
    currency: '₹',
    reference: 'FE-H7L3QP',
  },
  {
    id: 'BK003',
    type: 'cab',
    title: 'Airport Transfer',
    subtitle: 'Honda City · Delhi Airport → Hotel',
    date: '2026-04-15',
    status: 'completed',
    amount: 650,
    currency: '₹',
    reference: 'FE-C2D9RT',
  },
  {
    id: 'BK004',
    type: 'flight',
    title: 'Mumbai → Goa',
    subtitle: 'Vistara UK-955 · Premium Economy',
    date: '2026-03-10',
    status: 'completed',
    amount: 6200,
    currency: '₹',
    reference: 'FE-4F8WYN',
  },
  {
    id: 'BK005',
    type: 'hotel',
    title: 'Zostel Goa',
    subtitle: '4 Nights · Private Room',
    date: '2026-03-10',
    status: 'cancelled',
    amount: 3596,
    currency: '₹',
    reference: 'FE-Z1P5KH',
  },
];

// ─── POPULAR CITIES ───────────────────────────────────
export const popularCities = [
  { name: 'Mumbai', code: 'BOM', icon: '🏙️', image: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=400&q=80' },
  { name: 'Delhi', code: 'DEL', icon: '🕌', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&q=80' },
  { name: 'Bangalore', code: 'BLR', icon: '💻', image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&q=80' },
  { name: 'Goa', code: 'GOI', icon: '🏖️', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&q=80' },
  { name: 'Chennai', code: 'MAA', icon: '🏛️', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80' },
  { name: 'Kolkata', code: 'CCU', icon: '🌉', image: 'https://images.unsplash.com/photo-1558431382-27e303142255?w=400&q=80' },
  { name: 'Hyderabad', code: 'HYD', icon: '🍗', image: 'https://images.unsplash.com/photo-1623058866170-07cd5b441f3d?w=400&q=80' },
  { name: 'Jaipur', code: 'JAI', icon: '🏰', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400&q=80' },
  { name: 'Dubai', code: 'DXB', icon: '🏗️', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80' },
  { name: 'London', code: 'LHR', icon: '🇬🇧', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&q=80' },
  { name: 'Bhopal', code: 'BHO', icon: '🏛️', image: 'https://images.unsplash.com/photo-1562979314-bee7453e911c?w=400&q=80' },
];

// ─── TESTIMONIALS ───────────────────────────────────
export const testimonials = [
  {
    id: 1,
    name: 'Priya Sharma',
    avatar: '👩',
    role: 'Frequent Traveler',
    text: 'FlyEasy made booking my Goa trip so effortless! Got an amazing deal — flight + hotel for under ₹9,000. The AI assistant even suggested the best beaches!',
    rating: 5,
  },
  {
    id: 2,
    name: 'Arjun Mehta',
    avatar: '👨',
    role: 'Business Professional',
    text: 'I use FlyEasy for all my corporate travel. The business class deals are unbeatable, and the booking dashboard keeps everything organized.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Sneha Patel',
    avatar: '👩‍💼',
    role: 'Solo Backpacker',
    text: 'Found budget hostels and the cheapest flights to Southeast Asia all in one place. The cab booking feature for airport transfers is a lifesaver!',
    rating: 4,
  },
];
