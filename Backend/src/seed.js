// ─────────────────────────────────────────────────────────
// FlyEasy — Full Database Seed Script
// Seeds: Flights, Hotels, Cabs, Deals, Users
// ─────────────────────────────────────────────────────────
const Flight = require('./models/Flight');
const Hotel = require('./models/Hotel');
const Cab = require('./models/Cab');
const Deal = require('./models/Deal');
const User = require('./models/User');
const Booking = require('./models/Booking');
const Airport = require('./models/Airport');

// ═══════════════════════════════════════════════════════════
// FLIGHTS (Dynamic Generation)
// ═══════════════════════════════════════════════════════════
const airportsList = [
  { name: 'Agartala', code: 'IXA', country: 'IN' },
  { name: 'Agra', code: 'AGR', country: 'IN' },
  { name: 'Ahmedabad', code: 'AMD', country: 'IN' },
  { name: 'Aizawl', code: 'AJL', country: 'IN' },
  { name: 'Amritsar', code: 'ATQ', country: 'IN' },
  { name: 'Aurangabad', code: 'IXU', country: 'IN' },
  { name: 'Bagdogra', code: 'IXB', country: 'IN' },
  { name: 'Bareilly', code: 'BEK', country: 'IN' },
  { name: 'Belagavi', code: 'IXG', country: 'IN' },
  { name: 'Bangalore', code: 'BLR', country: 'IN' },
  { name: 'Bhopal', code: 'BHO', country: 'IN' },
  { name: 'Bhubaneswar', code: 'BBI', country: 'IN' },
  { name: 'Bhuj', code: 'BHJ', country: 'IN' },
  { name: 'Chandigarh', code: 'IXC', country: 'IN' },
  { name: 'Chennai', code: 'MAA', country: 'IN' },
  { name: 'Coimbatore', code: 'CJB', country: 'IN' },
  { name: 'Dehradun', code: 'DED', country: 'IN' },
  { name: 'Delhi', code: 'DEL', country: 'IN' },
  { name: 'Dibrugarh', code: 'DIB', country: 'IN' },
  { name: 'Dimapur', code: 'DMU', country: 'IN' },
  { name: 'Gaya', code: 'GAY', country: 'IN' },
  { name: 'Goa', code: 'GOI', country: 'IN' },
  { name: 'Goa', code: 'GOX', country: 'IN' },
  { name: 'Gorakhpur', code: 'GOP', country: 'IN' },
  { name: 'Guwahati', code: 'GAU', country: 'IN' },
  { name: 'Gwalior', code: 'GWL', country: 'IN' },
  { name: 'Hyderabad', code: 'HYD', country: 'IN' },
  { name: 'Imphal', code: 'IMF', country: 'IN' },
  { name: 'Indore', code: 'IDR', country: 'IN' },
  { name: 'Jabalpur', code: 'JLR', country: 'IN' },
  { name: 'Jaipur', code: 'JAI', country: 'IN' },
  { name: 'Jammu', code: 'IXJ', country: 'IN' },
  { name: 'Jamnagar', code: 'JGA', country: 'IN' },
  { name: 'Jodhpur', code: 'JDH', country: 'IN' },
  { name: 'Jorhat', code: 'JRH', country: 'IN' },
  { name: 'Kannur', code: 'CNN', country: 'IN' },
  { name: 'Kanpur', code: 'KNU', country: 'IN' },
  { name: 'Dharamshala', code: 'DHM', country: 'IN' },
  { name: 'Khajuraho', code: 'HJR', country: 'IN' },
  { name: 'Kochi', code: 'COK', country: 'IN' },
  { name: 'Kolhapur', code: 'KLH', country: 'IN' },
  { name: 'Kolkata', code: 'CCU', country: 'IN' },
  { name: 'Kullu', code: 'KUU', country: 'IN' },
  { name: 'Kushinagar', code: 'KBK', country: 'IN' },
  { name: 'Leh', code: 'IXL', country: 'IN' },
  { name: 'Lilabari', code: 'IXI', country: 'IN' },
  { name: 'Lucknow', code: 'LKO', country: 'IN' },
  { name: 'Madurai', code: 'IXM', country: 'IN' },
  { name: 'Mangalore', code: 'IXE', country: 'IN' },
  { name: 'Mumbai', code: 'BOM', country: 'IN' },
  { name: 'Mysore', code: 'MYQ', country: 'IN' },
  { name: 'Nagpur', code: 'NAG', country: 'IN' },
  { name: 'Nashik', code: 'ISK', country: 'IN' },
  { name: 'Pantnagar', code: 'PGH', country: 'IN' },
  { name: 'Patna', code: 'PAT', country: 'IN' },
  { name: 'Pondicherry', code: 'PNY', country: 'IN' },
  { name: 'Port Blair', code: 'IXZ', country: 'IN' },
  { name: 'Pune', code: 'PNQ', country: 'IN' },
  { name: 'Rajkot', code: 'HSR', country: 'IN' },
  { name: 'Raipur', code: 'RPR', country: 'IN' },
  { name: 'Ranchi', code: 'IXR', country: 'IN' },
  { name: 'Shillong', code: 'SHL', country: 'IN' },
  { name: 'Shimla', code: 'SLV', country: 'IN' },
  { name: 'Silchar', code: 'IXS', country: 'IN' },
  { name: 'Sindhudurg', code: 'SDW', country: 'IN' },
  { name: 'Srinagar', code: 'SXR', country: 'IN' },
  { name: 'Surat', code: 'STV', country: 'IN' },
  { name: 'Tezpur', code: 'TEZ', country: 'IN' },
  { name: 'Tirupati', code: 'TIR', country: 'IN' },
  { name: 'Tiruchirappalli', code: 'TRZ', country: 'IN' },
  { name: 'Tuticorin', code: 'TCR', country: 'IN' },
  { name: 'Udaipur', code: 'UDR', country: 'IN' },
  { name: 'Vadodara', code: 'BDQ', country: 'IN' },
  { name: 'Varanasi', code: 'VNS', country: 'IN' },
  { name: 'Vijayawada', code: 'VGA', country: 'IN' },
  { name: 'Visakhapatnam', code: 'VTZ', country: 'IN' },
  { name: 'Bangkok', code: 'BKK', country: 'TH' },
  { name: 'Bali', code: 'DPS', country: 'ID' },
  { name: 'Barcelona', code: 'BCN', country: 'ES' },
  { name: 'Doha', code: 'DOH', country: 'QA' },
  { name: 'Dubai', code: 'DXB', country: 'AE' },
  { name: 'Hong Kong', code: 'HKG', country: 'HK' },
  { name: 'Istanbul', code: 'IST', country: 'TR' },
  { name: 'Kuala Lumpur', code: 'KUL', country: 'MY' },
  { name: 'London', code: 'LHR', country: 'GB' },
  { name: 'Los Angeles', code: 'LAX', country: 'US' },
  { name: 'Maldives', code: 'MLE', country: 'MV' },
  { name: 'New York', code: 'JFK', country: 'US' },
  { name: 'Paris', code: 'CDG', country: 'FR' },
  { name: 'Phuket', code: 'HKT', country: 'TH' },
  { name: 'Rome', code: 'FCO', country: 'IT' },
  { name: 'Singapore', code: 'SIN', country: 'SG' },
  { name: 'Sydney', code: 'SYD', country: 'AU' },
  { name: 'Tokyo', code: 'HND', country: 'JP' },
  { name: 'Toronto', code: 'YYZ', country: 'CA' },
];

const airlinesList = [
  { name: 'IndiGo', logo: 'https://images.kiwi.com/airlines/64/6E.png' },
  { name: 'Air India', logo: 'https://images.kiwi.com/airlines/64/AI.png' },
  { name: 'Vistara', logo: 'https://images.kiwi.com/airlines/64/UK.png' },
  { name: 'SpiceJet', logo: 'https://images.kiwi.com/airlines/64/SG.png' },
  { name: 'Emirates', logo: 'https://images.kiwi.com/airlines/64/EK.png' },
  { name: 'Singapore Airlines', logo: 'https://images.kiwi.com/airlines/64/SQ.png' },
  { name: 'British Airways', logo: 'https://images.kiwi.com/airlines/64/BA.png' },
  { name: 'United', logo: 'https://images.kiwi.com/airlines/64/UA.png' },
];
const ROUTE_FLIGHTS_PER_DIRECTION = 3;

function generateAllFlights() {
  const generated = [];
  const minPrice = 3000;
  const maxPrice = 8000;

  let globalFlightCounter = 1000;

  for (let i = 0; i < airportsList.length; i++) {
    for (let j = 0; j < airportsList.length; j++) {
      if (i === j) continue;
      
      const origin = airportsList[i];
      const dest = airportsList[j];

      // Generate a fixed number per direction so every airport pair is covered.
      const numFlights = ROUTE_FLIGHTS_PER_DIRECTION;

      for(let f=0; f < numFlights; f++) {
        const airlineObj = airlinesList[Math.floor(Math.random() * airlinesList.length)];
        const h1 = Math.floor(Math.random() * 24);
        const m1 = Math.floor(Math.random() * 60);
        
        // Duration: 1h to 14h based on randomness
        const durH = Math.floor(Math.random() * 13) + 1;
        const durM = Math.floor(Math.random() * 60);

        let arrH = h1 + durH;
        let arrM = m1 + durM;
        if(arrM >= 60) { arrM -= 60; arrH += 1; }
        if(arrH >= 24) { arrH = arrH % 24; }

        const depTime = `${h1.toString().padStart(2, '0')}:${m1.toString().padStart(2, '0')}`;
        const arrTime = `${arrH.toString().padStart(2, '0')}:${arrM.toString().padStart(2, '0')}`;
        const duration = `${durH}h ${durM}m`;

        const baseEcon = Math.floor(Math.random() * (maxPrice - minPrice)) + minPrice;
        
        const isInternational = origin.country !== 'IN' || dest.country !== 'IN';
        const mult = isInternational ? (Math.random() * 3 + 2) : 1; // Unpredictable multiplier for variance
        
        const prefix = airlineObj.name.substring(0,2).toUpperCase().replace(' ','');
        globalFlightCounter++;

        generated.push({
          airline: airlineObj.name,
          airlineLogo: airlineObj.logo,
          flightNumber: `${prefix}-${globalFlightCounter}`,
          from: origin.name,
          fromCode: origin.code,
          to: dest.name,
          toCode: dest.code,
          departureTime: depTime,
          arrivalTime: arrTime,
          duration: duration,
          stops: Math.random() > 0.8 ? 1 : 0, 
          prices: {
            economy: Math.floor(baseEcon * mult),
            premium: Math.floor(baseEcon * 1.5 * mult),
            business: Math.floor(baseEcon * 3.5 * mult),
            first: Math.floor(baseEcon * 7 * mult),
          },
          seatsAvailable: Math.floor(Math.random() * 100) + 10,
          amenities: ['Meal', 'WiFi', 'Entertainment', 'Power', 'Extra Legroom'].sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4) + 1),
          rating: Number((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
        });
      }
    }
  }
  return generated;
}

const flights = generateAllFlights();

// ═══════════════════════════════════════════════════════════
// HOTELS (all 6 from frontend mock)
// ═══════════════════════════════════════════════════════════
const hotelBrands = [
  { name: 'Taj', stars: 5, basePrice: 12000, amenities: ['Pool', 'Spa', 'Fine Dining', 'Gym', 'Valet'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg' },
  { name: 'ITC', stars: 5, basePrice: 11000, amenities: ['Pool', 'Spa', 'Restaurants', 'Gym', 'Business Center'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Trident%2C_Nariman_Point%2C_Mumbai.jpg/800px-Trident%2C_Nariman_Point%2C_Mumbai.jpg' },
  { name: 'Oberoi', stars: 5, basePrice: 15000, amenities: ['Pool', 'Spa', 'Butler Service', 'Gym'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Oberoi_Grand_Hotel_Kolkata.jpg/1280px-Oberoi_Grand_Hotel_Kolkata.jpg' },
  { name: 'JW Marriott', stars: 5, basePrice: 9500, amenities: ['Pool', 'Spa', 'Restaurant', 'Gym', 'Lounge'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/JW_Marriott_Mumbai_Juhu.jpg/800px-JW_Marriott_Mumbai_Juhu.jpg' },
  { name: 'Novotel', stars: 4, basePrice: 5000, amenities: ['Pool', 'Restaurant', 'Gym', 'WiFi'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Novotel_Hyderabad_Convention_Centre.jpg/800px-Novotel_Hyderabad_Convention_Centre.jpg' },
  { name: 'Lemon Tree', stars: 4, basePrice: 4000, amenities: ['Restaurant', 'Gym', 'WiFi', 'Bar'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Zostel_Goa.jpg/800px-Zostel_Goa.jpg' },
  { name: 'Radisson', stars: 4, basePrice: 6000, amenities: ['Pool', 'Restaurant', 'Gym', 'Spa'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Trident%2C_Nariman_Point%2C_Mumbai.jpg/800px-Trident%2C_Nariman_Point%2C_Mumbai.jpg' },
  { name: 'Treebo Trend', stars: 3, basePrice: 2000, amenities: ['WiFi', 'AC', 'TV', 'Room Service'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Novotel_Hyderabad_Convention_Centre.jpg/800px-Novotel_Hyderabad_Convention_Centre.jpg' },
  { name: 'FabHotel', stars: 3, basePrice: 1800, amenities: ['WiFi', 'AC', 'TV', 'Breakfast'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Zostel_Goa.jpg/800px-Zostel_Goa.jpg' },
  { name: 'Zostel', stars: 2, basePrice: 800, amenities: ['WiFi', 'Lounge', 'Lockers', 'Shared Kitchen'], image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Zostel_Goa.jpg/800px-Zostel_Goa.jpg' }
];

const cities = Array.from(new Set([
  ...airportsList.map(airport => airport.name),
  'Thiruvananthapuram', 'Panaji', 'Gangtok', 'Kohima', 'Itanagar',
  'Darjeeling', 'Manali', 'Ooty', 'Rishikesh', 'Andaman', 'Munnar', 'Jaisalmer',
  'Amsterdam', 'Las Vegas', 'Seoul', 'Mauritius', 'Santorini'
]));

function generateAllHotels() {
  const generatedHotels = [];
  
  cities.forEach(city => {
    // Generate 3 to 7 hotels per city
    const numHotels = Math.floor(Math.random() * 5) + 3;
    
    // Pick unique brands for the city
    const shuffledBrands = [...hotelBrands].sort(() => 0.5 - Math.random());
    const selectedBrands = shuffledBrands.slice(0, numHotels);

    selectedBrands.forEach(brand => {
      const isResort = Math.random() > 0.7;
      let propertyType = isResort ? 'Resort' : 'Hotel';
      if (!isResort && Math.random() > 0.8) propertyType = 'Villa';
      if (!isResort && brand.name === 'Zostel') propertyType = 'Homestay';
      if (brand.name === 'FabHotel' && Math.random() > 0.5) propertyType = 'Apartment';

      const hotelName = isResort ? `${brand.name} Resort & Spa ${city}` : `${brand.name} ${city} Center`;
      const variance = Math.floor(Math.random() * 2000) - 1000;
      
      const priceMultiplier = (['New York', 'London', 'Paris', 'Dubai', 'Tokyo', 'Singapore', 'Los Angeles'].includes(city)) ? 2.5 : 
                               (['Maldives', 'Sydney', 'Santorini'].includes(city)) ? 3.0 : 1;
                               
      const finalPrice = Math.floor((brand.basePrice + variance) * priceMultiplier);

      const isCoastal = ['Goa', 'Andaman', 'Pondicherry', 'Maldives', 'Bali', 'Sydney', 'Phuket', 'Mauritius', 'Santorini'].includes(city);
      const possibleViews = isCoastal ? ['Sea View', 'Pool View', 'Garden View'] : ['City View', 'Garden View', 'Pool View'];
      const roomViews = possibleViews.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 2) + 1);

      const possibleDeals = ['Breakfast Included', 'Last Minute Deals', 'Rush Deal'];
      const dealTags = possibleDeals.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 2));

      generatedHotels.push({
        name: hotelName,
        location: `Central ${city}`,
        city: city,
        image: brand.image,
        rating: Number((Math.random() * (5.0 - 3.0) + 3.0).toFixed(1)), // Lowered min rating to 3.0 to populate lower rating filters
        reviews: Math.floor(Math.random() * 4000) + 100,
        pricePerNight: Math.max(800, finalPrice),
        stars: brand.stars,
        amenities: brand.amenities,
        roomTypes: brand.stars >= 4 ? ['Standard Room', 'Deluxe Room', 'Executive Suite'] : ['Standard Room', 'Deluxe Room'],
        propertyType,
        roomViews,
        dealTags,
        description: `Experience the best of ${city} at ${hotelName}. Enjoy top-tier amenities, excellent service, and a memorable stay right in the heart of the destination.`,
      });
    });
  });
  
  return generatedHotels;
}

const hotels = [
  {
    "name": "The Taj Mahal Palace",
    "location": "Apollo Bunder, Colaba",
    "city": "Mumbai",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg",
    "rating": 4.8,
    "reviews": 4250,
    "pricePerNight": 15000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Gym",
      "WiFi",
      "Room Service"
    ],
    "roomTypes": [
      "Deluxe",
      "Suite"
    ],
    "description": "Iconic luxury hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "Trident Nariman Point",
    "location": "Nariman Point",
    "city": "Mumbai",
    "image": "https://images.unsplash.com/photo-1590490360182-c33d955e41f2?w=600&q=80",
    "rating": 4.6,
    "reviews": 3100,
    "pricePerNight": 11500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Standard",
      "Deluxe"
    ],
    "description": "Luxury hotel with Marine Drive views.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "JW Marriott Mumbai Juhu",
    "location": "Juhu Tara Road",
    "city": "Mumbai",
    "image": "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80",
    "rating": 4.7,
    "reviews": 4800,
    "pricePerNight": 14000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Beach Access"
    ],
    "roomTypes": [
      "Deluxe",
      "Suite"
    ],
    "description": "Beachfront luxury in Juhu.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "The Leela Palace",
    "location": "Chanakyapuri",
    "city": "Delhi",
    "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80",
    "rating": 4.9,
    "reviews": 2900,
    "pricePerNight": 18000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Gym",
      "WiFi"
    ],
    "roomTypes": [
      "Premier Room",
      "Suite"
    ],
    "description": "Magnificent hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "Taj Palace",
    "location": "Diplomatic Enclave",
    "city": "Delhi",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/The_Leela_Palace_New_Delhi_-_Panorama.jpg/1280px-The_Leela_Palace_New_Delhi_-_Panorama.jpg",
    "rating": 4.7,
    "reviews": 3200,
    "pricePerNight": 12000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant"
    ],
    "roomTypes": [
      "Deluxe",
      "Suite"
    ],
    "description": "Luxury amidst lush greens.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "Radisson Blu Plaza",
    "location": "Mahipalpur",
    "city": "Delhi",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Rambagh_Palace.jpg/1280px-Rambagh_Palace.jpg",
    "rating": 4.4,
    "reviews": 2100,
    "pricePerNight": 7500,
    "currency": "₹",
    "stars": 4,
    "amenities": [
      "Pool",
      "Gym",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Standard",
      "Superior"
    ],
    "description": "Near Airport conveniently located.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "The Leela Palace",
    "location": "Old Airport Road",
    "city": "Bangalore",
    "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80",
    "rating": 4.8,
    "reviews": 2400,
    "pricePerNight": 16000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Royal Club",
      "Suite"
    ],
    "description": "Palatial luxury.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "Taj West End",
    "location": "Race Course Road",
    "city": "Bangalore",
    "image": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80",
    "rating": 4.7,
    "reviews": 1800,
    "pricePerNight": 13500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Gym"
    ],
    "roomTypes": [
      "Deluxe",
      "Suite"
    ],
    "description": "Nestled in 20 acres of flora and fauna.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "ITC Gardenia",
    "location": "Residency Road",
    "city": "Bangalore",
    "image": "https://images.unsplash.com/photo-1582719478250-c8940026e632?w=600&q=80",
    "rating": 4.6,
    "reviews": 2700,
    "pricePerNight": 11000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Eco-friendly",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Tower Exclusive",
      "Suite"
    ],
    "description": "A luxury eco-friendly hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "Taj Exotica Resort & Spa",
    "location": "Benaulim",
    "city": "Goa",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Taj_Exotica_Goa.jpg/800px-Taj_Exotica_Goa.jpg",
    "rating": 4.8,
    "reviews": 3200,
    "pricePerNight": 19500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Private Beach",
      "Spa",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Villa",
      "Suite"
    ],
    "description": "Mediterranean-style luxury beachfront resort.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "W Goa",
    "location": "Vagator Beach",
    "city": "Goa",
    "image": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80",
    "rating": 4.5,
    "reviews": 1900,
    "pricePerNight": 15000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Bar"
    ],
    "roomTypes": [
      "Wonderful Room",
      "Fabulous Room"
    ],
    "description": "Vibrant luxury hotel in North Goa.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Pool View"
    ]
  },
  {
    "name": "Zostel Goa",
    "location": "Anjuna",
    "city": "Goa",
    "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80",
    "rating": 4.2,
    "reviews": 1500,
    "pricePerNight": 1200,
    "currency": "₹",
    "stars": 3,
    "amenities": [
      "WiFi",
      "Lounge",
      "Cafe"
    ],
    "roomTypes": [
      "Dorm",
      "Private Room"
    ],
    "description": "Popular backpacker hostel.",
    "available": true,
    "propertyType": "Homestay",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "ITC Grand Chola",
    "location": "Guindy",
    "city": "Chennai",
    "image": "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600&q=80",
    "rating": 4.7,
    "reviews": 3100,
    "pricePerNight": 12500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Multiple Restaurants",
      "Gym"
    ],
    "roomTypes": [
      "Towers Club",
      "Grand Chola Suite"
    ],
    "description": "Palatial 5-star hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "Taj Connemara",
    "location": "Binny Road",
    "city": "Chennai",
    "image": "https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=600&q=80",
    "rating": 4.5,
    "reviews": 1800,
    "pricePerNight": 9500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Heritage",
      "Restaurant"
    ],
    "roomTypes": [
      "Heritage Room",
      "Suite"
    ],
    "description": "South Indias oldest heritage hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Pool View"
    ]
  },
  {
    "name": "Taj Falaknuma Palace",
    "location": "Engine Bowli",
    "city": "Hyderabad",
    "image": "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80",
    "rating": 4.9,
    "reviews": 2200,
    "pricePerNight": 35000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Palace",
      "Pool",
      "Heritage Walks",
      "Fine Dining"
    ],
    "roomTypes": [
      "Palace Room",
      "Historical Suite"
    ],
    "description": "Former palace of the Nizam, now a luxury hotel.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "Novotel Hyderabad Convention Centre",
    "location": "HITEC City",
    "city": "Hyderabad",
    "image": "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&q=80",
    "rating": 4.4,
    "reviews": 2900,
    "pricePerNight": 8500,
    "currency": "₹",
    "stars": 4,
    "amenities": [
      "Pool",
      "Convention Space",
      "WiFi",
      "Gym"
    ],
    "roomTypes": [
      "Superior Room",
      "Suite"
    ],
    "description": "Ideal for business travelers.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Pool View"
    ]
  },
  {
    "name": "The Oberoi Grand",
    "location": "Chowringhee Road",
    "city": "Kolkata",
    "image": "https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&q=80",
    "rating": 4.8,
    "reviews": 2600,
    "pricePerNight": 12000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Gym"
    ],
    "roomTypes": [
      "Deluxe",
      "Luxury Suite"
    ],
    "description": "Fondly referred to as the Grande Dame of Chowringhee.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Pool View"
    ]
  },
  {
    "name": "ITC Sonar",
    "location": "JBS Haldane Avenue",
    "city": "Kolkata",
    "image": "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80",
    "rating": 4.6,
    "reviews": 2100,
    "pricePerNight": 9500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Garden",
      "WiFi"
    ],
    "roomTypes": [
      "Executive Club",
      "Suite"
    ],
    "description": "A luxury business resort.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "Rambagh Palace",
    "location": "Bhawani Singh Road",
    "city": "Jaipur",
    "image": "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&q=80",
    "rating": 4.9,
    "reviews": 3500,
    "pricePerNight": 28000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Heritage Walks",
      "Polo Bar"
    ],
    "roomTypes": [
      "Palace Room",
      "Historical Suite"
    ],
    "description": "Luxury heritage palace hotel.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "Fairmont Jaipur",
    "location": "Riico Industrial Area",
    "city": "Jaipur",
    "image": "https://images.unsplash.com/photo-1551918120-9739cb430c6d?w=600&q=80",
    "rating": 4.6,
    "reviews": 2200,
    "pricePerNight": 14000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Gym"
    ],
    "roomTypes": [
      "Fairmont Room",
      "Signature Suite"
    ],
    "description": "Elegant luxury hotel with majestic architecture.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Pool View"
    ]
  },
  {
    "name": "Jehan Numa Palace Hotel",
    "location": "Shamla Hills",
    "city": "Bhopal",
    "image": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80",
    "rating": 4.7,
    "reviews": 1500,
    "pricePerNight": 8500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Restaurant",
      "Gym",
      "Horse Riding"
    ],
    "roomTypes": [
      "Heritage Room",
      "Premium Suite"
    ],
    "description": "A stunning 19th-century palace offering authentic nawabi heritage.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Garden View"
    ]
  },
  {
    "name": "Courtyard by Marriott Bhopal",
    "location": "DB City, Arera Hills",
    "city": "Bhopal",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg",
    "rating": 4.5,
    "reviews": 1800,
    "pricePerNight": 6500,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Gym",
      "Restaurant",
      "WiFi"
    ],
    "roomTypes": [
      "Deluxe",
      "Executive Suite"
    ],
    "description": "Modern hotel connected to DB City Mall.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  },
  {
    "name": "Noor-Us-Sabah Palace",
    "location": "VIP Road",
    "city": "Bhopal",
    "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Oberoi_Grand_Hotel_Kolkata.jpg/1280px-Oberoi_Grand_Hotel_Kolkata.jpg",
    "rating": 4.6,
    "reviews": 1200,
    "pricePerNight": 7000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Lake View",
      "Restaurant"
    ],
    "roomTypes": [
      "Standard",
      "Royal Suite"
    ],
    "description": "A heritage hotel offering breathtaking views of the Upper Lake.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "Burj Al Arab Jumeirah",
    "location": "Jumeirah St",
    "city": "Dubai",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80",
    "rating": 5,
    "reviews": 5200,
    "pricePerNight": 125000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Private Beach",
      "Spa",
      "Helipad",
      "Butler Service"
    ],
    "roomTypes": [
      "One Bedroom Suite",
      "Royal Suite"
    ],
    "description": "The worlds only 7-star hotel.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "Atlantis The Palm",
    "location": "Palm Jumeirah",
    "city": "Dubai",
    "image": "https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=600&q=80",
    "rating": 4.8,
    "reviews": 8900,
    "pricePerNight": 35000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Waterpark access",
      "Aquarium",
      "Spa",
      "Multiple Restaurants"
    ],
    "roomTypes": [
      "Ocean Room",
      "Underwater Suite"
    ],
    "description": "Iconic resort situated on the Palm.",
    "available": true,
    "propertyType": "Resort",
    "roomViews": [
      "Sea View"
    ]
  },
  {
    "name": "The Savoy",
    "location": "Strand",
    "city": "London",
    "image": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80",
    "rating": 4.8,
    "reviews": 3400,
    "pricePerNight": 65000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Pool",
      "Spa",
      "Fine Dining",
      "WiFi Bar"
    ],
    "roomTypes": [
      "Deluxe King",
      "River View Suite"
    ],
    "description": "A world-famous luxury hotel on the River Thames.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "River View"
    ]
  },
  {
    "name": "The Ritz London",
    "location": "Piccadilly",
    "city": "London",
    "image": "https://images.unsplash.com/photo-1549294413-26f195200c16?w=600&q=80",
    "rating": 4.7,
    "reviews": 2900,
    "pricePerNight": 70000,
    "currency": "₹",
    "stars": 5,
    "amenities": [
      "Afternoon Tea",
      "Restaurant",
      "Gym"
    ],
    "roomTypes": [
      "Superior King",
      "Piccadilly Suite"
    ],
    "description": "Quintessentially British luxury hotel.",
    "available": true,
    "propertyType": "Hotel",
    "roomViews": [
      "City View"
    ]
  }
];

// ═══════════════════════════════════════════════════════════
// CABS (all 6 from frontend mock)
// ═══════════════════════════════════════════════════════════
const cabs = [
  {
    type: 'Mini', name: 'Swift Dzire', image: '🚗', capacity: 4,
    pricePerKm: 9, baseFare: 50, rating: 4.3, driver: 'Rajesh K.',
    eta: '3 min', features: ['AC', 'Music System'],
  },
  {
    type: 'Sedan', name: 'Honda City', image: '🚙', capacity: 4,
    pricePerKm: 13, baseFare: 80, rating: 4.5, driver: 'Amit S.',
    eta: '5 min', features: ['AC', 'Premium Sound', 'Leather Seats'],
  },
  {
    type: 'SUV', name: 'Toyota Innova Crysta', image: '🚐', capacity: 7,
    pricePerKm: 18, baseFare: 120, rating: 4.7, driver: 'Vikram P.',
    eta: '8 min', features: ['AC', 'Spacious', 'Captain Seats', 'Luggage Space'],
  },
  {
    type: 'Luxury', name: 'Mercedes E-Class', image: '🏎️', capacity: 4,
    pricePerKm: 35, baseFare: 250, rating: 4.9, driver: 'Suresh M.',
    eta: '12 min', features: ['AC', 'Premium Leather', 'WiFi', 'Water Bottle', 'Chauffeur'],
  },
  {
    type: 'Auto', name: 'Auto Rickshaw', image: '🛺', capacity: 3,
    pricePerKm: 6, baseFare: 25, rating: 4.0, driver: 'Ravi D.',
    eta: '2 min', features: ['Open Air', 'Quick'],
  },
  {
    type: 'Bike', name: 'Bike Taxi', image: '🏍️', capacity: 1,
    pricePerKm: 5, baseFare: 15, rating: 4.1, driver: 'Karan J.',
    eta: '1 min', features: ['Helmet Provided', 'Fastest'],
  },
];

// ═══════════════════════════════════════════════════════════
// DEALS
// ═══════════════════════════════════════════════════════════
const deals = [
  {
    title: 'Goa Getaway',
    subtitle: 'Flight + 3-Night Hotel from ₹8,999',
    discount: '35% OFF',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
    category: 'package',
    validUntil: new Date('2026-05-15'),
    code: 'GOAFUN35',
  },
  {
    title: 'Business Class Upgrade',
    subtitle: 'Upgrade to business class on select routes',
    discount: '20% OFF',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&q=80',
    category: 'flight',
    validUntil: new Date('2026-04-30'),
    code: 'BIZUP20',
  },
  {
    title: 'Weekend Hotel Stays',
    subtitle: 'Exclusive rates at 5-star properties',
    discount: '₹2,000 OFF',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Trident%2C_Nariman_Point%2C_Mumbai.jpg/800px-Trident%2C_Nariman_Point%2C_Mumbai.jpg',
    category: 'hotel',
    validUntil: new Date('2026-04-25'),
    code: 'WEEKEND2K',
  },
  {
    title: 'First Cab Ride Free',
    subtitle: 'Up to ₹200 off on your first ride',
    discount: '₹200 OFF',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&q=80',
    category: 'cab',
    validUntil: new Date('2026-05-31'),
    code: 'FIRSTRIDE',
  },
];

// ═══════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════
const users = [
  { name: 'Sushma', email: 'aniruddha0305@gmail.com', password: 'password123', phone: '+91 8120079752', role: 'user', tier: 'Gold', rewardPoints: 12450 },
  { name: 'Admin', email: 'admin@flyeasy.com', password: 'admin123', phone: '+91 99999 00000', role: 'admin', tier: 'Platinum', rewardPoints: 50000 },
];

// ═══════════════════════════════════════════════════════════
// SEED FUNCTION
// ═══════════════════════════════════════════════════════════
const seedDB = async () => {
  try {
    console.log('\n🌱 Clearing existing data...');

    await Flight.deleteMany({});
    await Hotel.deleteMany({});
    await Cab.deleteMany({});
    await Deal.deleteMany({});
    await User.deleteMany({});
    await Booking.deleteMany({});
    await Airport.deleteMany({});

    console.log('🌱 Seeding airports...');
    const seedAirports = airportsList.map(a => ({
      code: a.code,
      name: `${a.name} Airport`,
      city: a.name,
      country: a.country === 'IN' ? 'India' : a.country,
      popular: ['DEL', 'BOM', 'BLR', 'CCU', 'MAA', 'HYD', 'DXB', 'LHR', 'SIN', 'JFK'].includes(a.code),
      active: true
    }));
    await Airport.insertMany(seedAirports);

    console.log('🌱 Seeding flights...');
    await Flight.insertMany(flights);

    console.log('🌱 Seeding hotels...');
    await Hotel.insertMany(hotels);

    console.log('🌱 Seeding cabs...');
    await Cab.insertMany(cabs);

    console.log('🌱 Seeding deals...');
    await Deal.insertMany(deals);

    console.log('🌱 Seeding users...');
    for (const userData of users) {
      await User.create(userData);
    }

    console.log('🌱 Seeding bookings for seeded users...');
    const dbUsers = await User.find({});
    const dbFlights = await Flight.find({}).limit(5);
    const dbHotels = await Hotel.find({}).limit(5);
    const dbCabs = await Cab.find({}).limit(5);

    for (const user of dbUsers) {
      // Outbound flight booking (confirmed)
      if (dbFlights.length > 0) {
        const flight = dbFlights[Math.floor(Math.random() * dbFlights.length)];
        await Booking.create({
          user: user._id,
          type: 'flight',
          flight: flight._id,
          title: `${flight.from} → ${flight.to}`,
          subtitle: `${flight.airline} ${flight.flightNumber} · Economy`,
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days in future
          passengers: 2,
          amount: flight.prices.economy * 2,
          taxes: Math.round(flight.prices.economy * 2 * 0.18),
          totalAmount: Math.round(flight.prices.economy * 2 * 1.18),
          paymentMethod: 'card',
          paymentStatus: 'paid',
          status: 'confirmed',
        });
      }

      // Hotel booking (completed)
      if (dbHotels.length > 0) {
        const hotel = dbHotels[Math.floor(Math.random() * dbHotels.length)];
        await Booking.create({
          user: user._id,
          type: 'hotel',
          hotel: hotel._id,
          title: hotel.name,
          subtitle: `${hotel.city} · ${hotel.stars}★`,
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days in past
          returnDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          passengers: 1,
          amount: hotel.pricePerNight * 3,
          taxes: Math.round(hotel.pricePerNight * 3 * 0.18),
          totalAmount: Math.round(hotel.pricePerNight * 3 * 1.18),
          paymentMethod: 'upi',
          paymentStatus: 'paid',
          status: 'completed',
        });
      }

      // Cab booking (completed)
      if (dbCabs.length > 0) {
        const cab = dbCabs[Math.floor(Math.random() * dbCabs.length)];
        await Booking.create({
          user: user._id,
          type: 'cab',
          cab: cab._id,
          title: `${cab.name} Ride`,
          subtitle: `${cab.type} · ${cab.driver}`,
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day in past
          passengers: 1,
          amount: cab.baseFare + 150,
          taxes: Math.round((cab.baseFare + 150) * 0.18),
          totalAmount: Math.round((cab.baseFare + 150) * 1.18),
          paymentMethod: 'wallet',
          paymentStatus: 'paid',
          status: 'completed',
        });
      }
    }

    console.log('\n✅ Database seeded successfully!');
    const bookingsCount = await Booking.countDocuments({});
    console.log(`   📊 ${flights.length} flights, ${hotels.length} hotels, ${cabs.length} cabs, ${deals.length} deals, ${users.length} users, ${bookingsCount} bookings`);
  } catch (error) {
    console.error('❌ Seed Error:', error.message);
  }
};

module.exports = seedDB;
module.exports.airportsList = airportsList;
module.exports.generateAllFlights = generateAllFlights;
module.exports.routeFlightsPerDirection = ROUTE_FLIGHTS_PER_DIRECTION;

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('./config/db');
  connectDB().then(() => seedDB().then(() => process.exit(0)));
}
