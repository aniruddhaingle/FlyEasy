const Flight = require('../models/Flight');
const Hotel = require('../models/Hotel');
const Cab = require('../models/Cab');

// Predefined list of city names and codes for matching
const CITIES_DB = {
  'delhi': { code: 'DEL', name: 'Delhi' },
  'new delhi': { code: 'DEL', name: 'Delhi' },
  'mumbai': { code: 'BOM', name: 'Mumbai' },
  'bombay': { code: 'BOM', name: 'Mumbai' },
  'bangalore': { code: 'BLR', name: 'Bangalore' },
  'bengaluru': { code: 'BLR', name: 'Bangalore' },
  'chennai': { code: 'MAA', name: 'Chennai' },
  'madras': { code: 'MAA', name: 'Chennai' },
  'kolkata': { code: 'CCU', name: 'Kolkata' },
  'calcutta': { code: 'CCU', name: 'Kolkata' },
  'hyderabad': { code: 'HYD', name: 'Hyderabad' },
  'goa': { code: 'GOI', name: 'Goa' },
  'jaipur': { code: 'JAI', name: 'Jaipur' },
  'pune': { code: 'PNQ', name: 'Pune' },
  'ahmedabad': { code: 'AMD', name: 'Ahmedabad' },
  'kochi': { code: 'COK', name: 'Kochi' },
  'cochin': { code: 'COK', name: 'Kochi' },
  'dubai': { code: 'DXB', name: 'Dubai' },
  'london': { code: 'LHR', name: 'London' },
  'new york': { code: 'JFK', name: 'New York' },
  'nyc': { code: 'JFK', name: 'New York' },
  'singapore': { code: 'SIN', name: 'Singapore' },
  'bangkok': { code: 'BKK', name: 'Bangkok' },
  'bali': { code: 'DPS', name: 'Bali' },
  'phuket': { code: 'HKT', name: 'Phuket' },
  'sydney': { code: 'SYD', name: 'Sydney' },
  'toronto': { code: 'YYZ', name: 'Toronto' }
};

// Word normalization dictionary (Stemming)
const STEMS = {
  'flights': 'flight', 'flying': 'flight', 'fly': 'flight', 'planes': 'flight', 'plane': 'flight',
  'hotels': 'hotel', 'stay': 'hotel', 'stays': 'hotel', 'room': 'hotel', 'rooms': 'hotel', 'accommodation': 'hotel',
  'cabs': 'cab', 'taxi': 'cab', 'taxis': 'cab', 'ride': 'cab', 'rides': 'cab', 'car': 'cab', 'cars': 'cab',
  'packages': 'package', 'package': 'package', 'holiday': 'package', 'holidays': 'package', 'trip': 'package',
  'bookings': 'booking', 'booking': 'booking', 'booked': 'booking', 'cancel': 'cancel', 'cancellation': 'cancel',
  'status': 'status', 'check': 'status', 'support': 'support', 'help': 'support', 'hi': 'greet', 'hello': 'greet', 'hey': 'greet'
};

// Simple context store in-memory (indexed by user sessionId)
const conversationContext = {};

function matchCity(str) {
  if (!str) return null;
  const cleanStr = str.toLowerCase().trim();
  // Check exact keys
  if (CITIES_DB[cleanStr]) return CITIES_DB[cleanStr];
  // Substring search
  for (const key of Object.keys(CITIES_DB)) {
    if (cleanStr.includes(key) || key.includes(cleanStr)) {
      return CITIES_DB[key];
    }
  }
  return null;
}

function parseIntentLocal(message, sessionId) {
  const text = message.toLowerCase().trim();
  const tokens = text.replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "").split(/\s+/);
  
  const intent = { 
    action: 'general', 
    destination: null, 
    origin: null, 
    budget: null, 
    travelers: 1, 
    type: null,
    isSmallTalk: false,
    smallTalkResponse: null,
    askQuestion: null
  };

  // Get previous context
  const context = conversationContext[sessionId] || {
    state: null,
    destination: null,
    origin: null,
    type: null
  };

  // Reset check
  if (text === 'reset' || text === 'clear' || text === 'start over') {
    conversationContext[sessionId] = { state: null, destination: null, origin: null, type: null };
    intent.isSmallTalk = true;
    intent.smallTalkResponse = "I've reset our conversation context. How can I help you from scratch?";
    return intent;
  }

  // Normalize tokens
  const normalizedTokens = tokens.map(t => STEMS[t] || t);

  // If there's an active slot-filling flow
  if (context.state) {
    if (context.state === 'awaiting_hotel_city') {
      const city = matchCity(text);
      if (city) {
        context.destination = city;
        context.state = null;
        intent.type = 'hotel';
        intent.action = 'search';
        intent.destination = city;
      } else {
        intent.type = 'hotel';
        intent.askQuestion = "I couldn't quite recognize that city. Could you please specify a city, like **Mumbai**, **Goa**, or **Delhi**?";
        return intent;
      }
    } 
    else if (context.state === 'awaiting_flight_origin') {
      const city = matchCity(text);
      if (city) {
        context.origin = city;
        intent.origin = city;
        intent.type = 'flight';
        if (!context.destination) {
          context.state = 'awaiting_flight_destination';
          intent.askQuestion = `Got it, leaving from **${city.name}**. What is your **destination city**? (e.g. Goa, Mumbai, Dubai)`;
        } else {
          context.state = null;
          intent.destination = context.destination;
          intent.action = 'search';
        }
      } else {
        intent.type = 'flight';
        intent.askQuestion = "Please tell me a valid departure city (e.g., **Delhi**, **Mumbai**, or **Bangalore**):";
        return intent;
      }
    } 
    else if (context.state === 'awaiting_flight_destination') {
      const city = matchCity(text);
      if (city) {
        context.destination = city;
        intent.destination = city;
        intent.origin = context.origin;
        intent.type = 'flight';
        context.state = null;
        intent.action = 'search';
      } else {
        intent.type = 'flight';
        intent.askQuestion = "Please tell me a valid destination city (e.g., **Goa**, **Mumbai**, or **London**):";
        return intent;
      }
    }
    
    // Save updated context
    conversationContext[sessionId] = context;
    return intent;
  }

  // Small Talk
  if (normalizedTokens.includes('greet')) {
    intent.isSmallTalk = true;
    intent.smallTalkResponse = "Hello! I'm FlyBot, your travel assistant. How can I help you plan your journey today?";
    return intent;
  }

  // Main Intent Detection
  if (normalizedTokens.includes('flight')) intent.type = 'flight';
  else if (normalizedTokens.includes('hotel')) intent.type = 'hotel';
  else if (normalizedTokens.includes('cab')) intent.type = 'cab';
  else if (normalizedTokens.includes('package')) intent.type = 'package';

  if (normalizedTokens.includes('cancel')) intent.action = 'cancel';
  else if (normalizedTokens.includes('status')) intent.action = 'status';
  else if (normalizedTokens.includes('support')) intent.action = 'support';
  else if (normalizedTokens.includes('booking')) {
    intent.action = 'booking';
  } else {
    intent.action = 'search';
  }

  // Extract budget
  const budgetRegex = /(?:under|below|within|budget|max|₹|rs\.?|inr)\s*(\d+)/i;
  const budgetMatch = text.match(budgetRegex);
  if (budgetMatch) {
    intent.budget = parseInt(budgetMatch[1], 10);
  }

  // Extract travelers
  const travelerRegex = /(\d+)\s*(?:people|person|traveler|passenger|guest|pax)/i;
  const travelerMatch = text.match(travelerRegex);
  if (travelerMatch) {
    intent.travelers = parseInt(travelerMatch[1], 10);
  }

  // Extract locations from explicit search queries
  const fromToMatch = text.match(/from\s+([a-z\s]+?)\s+to\s+([a-z\s]+)/i);
  if (fromToMatch) {
    intent.origin = matchCity(fromToMatch[1].trim());
    intent.destination = matchCity(fromToMatch[2].trim());
  } else {
    const toMatch = text.match(/(?:to|in|at)\s+([a-z\s]+)/i);
    if (toMatch) {
      intent.destination = matchCity(toMatch[1].trim());
    }
  }

  if (!intent.destination) {
    for (const token of tokens) {
      const city = matchCity(token);
      if (city) {
        intent.destination = city;
        break;
      }
    }
  }

  // Update session context with matched fields
  if (intent.destination) context.destination = intent.destination;
  if (intent.origin) context.origin = intent.origin;
  if (intent.type) context.type = intent.type;

  // Conversational form-filling trigger check!
  if (intent.type === 'hotel' && intent.action === 'search' && !context.destination) {
    context.state = 'awaiting_hotel_city';
    intent.askQuestion = "Sure! Which **city** are you planning to visit? (e.g. Mumbai, Goa, Delhi)";
  } 
  else if (intent.type === 'flight' && intent.action === 'search') {
    if (!context.origin) {
      context.state = 'awaiting_flight_origin';
      intent.askQuestion = "Excellent! Where are you **flying from**? (e.g. Delhi, Bangalore, Mumbai)";
    } else if (!context.destination) {
      context.state = 'awaiting_flight_destination';
      intent.askQuestion = `Got it, leaving from **${context.origin.name}**. What is your **destination city**? (e.g. Goa, Mumbai, London)`;
    }
  }

  intent.origin = intent.origin || context.origin;
  intent.destination = intent.destination || context.destination;

  // Save updated context
  conversationContext[sessionId] = context;
  return intent;
}

async function generateResponseLocal(intent) {
  const { action, destination, origin, budget, type, travelers, askQuestion } = intent;

  if (askQuestion) {
    return {
      message: askQuestion,
      suggestions: []
    };
  }

  if (intent.isSmallTalk) {
    return {
      message: intent.smallTalkResponse,
      suggestions: [
        { text: '✈️ Search flights', type: 'suggest', query: 'flights' },
        { text: '🏨 Search hotels', type: 'suggest', query: 'hotels' },
        { text: '🚗 Book a cab', type: 'suggest', query: 'cabs' }
      ]
    };
  }

  if (action === 'support') {
    return {
      message: "Here are the details to contact FlyEasy Support:\n\n💬 **24/7 Helpline:** +91 8120079752\n📧 **Email Support:** aniruddha0305@gmail.com\n🏢 **Corporate Office:** Connaught Place, New Delhi\n\nYou can also browse our Help Desk on your dashboard.",
      suggestions: [
        { text: 'View bookings', type: 'redirect', path: '/dashboard' }
      ]
    };
  }

  if (action === 'cancel') {
    return {
      message: "To cancel your flight, hotel, or cab booking:\n\n1. Go to your **[My Bookings Dashboard](/dashboard)**.\n2. Click the booking you wish to cancel.\n3. Click **Cancel Booking** at the bottom of the voucher.\n\n*Note: Refunds are automatically processed to the original payment method based on our cancellation policy.*",
      suggestions: [
        { text: 'Go to dashboard', type: 'redirect', path: '/dashboard' }
      ]
    };
  }

  if (action === 'status') {
    return {
      message: "You can track the live status of all your bookings (Confirmed, Cancelled, or Completed) in your personal dashboard.\n\nPlease log in, navigate to **My Bookings**, and select your voucher to view check-in details, dynamic cab location tracking, or receipt details.",
      suggestions: [
        { text: 'My Bookings', type: 'redirect', path: '/dashboard' }
      ]
    };
  }

  // 1. Flight Search
  if (type === 'flight') {
    const flightQuery = { seatsAvailable: { $gte: travelers } };
    
    if (origin) flightQuery.fromCode = origin.code;
    if (destination) flightQuery.toCode = destination.code;
    if (budget) {
      flightQuery['prices.economy'] = { $lte: budget };
    }

    const flights = await Flight.find(flightQuery).sort({ 'prices.economy': 1 }).limit(3);

    if (flights.length > 0) {
      let msg = `✈️ **Here are the cheapest flights found from ${origin ? origin.name : 'anywhere'} to ${destination ? destination.name : 'anywhere'}${budget ? ` under ₹${budget}` : ''}:**\n\n`;
      const suggestions = [];

      flights.forEach(f => {
        const econPrice = f.prices?.economy || f.price || 0;
        msg += `• **${f.airline}** (${f.flightNumber})\n  ` +
               `Route: ${f.fromCode} → ${f.toCode} | Price: **₹${econPrice.toLocaleString()}**\n  ` +
               `Dept: ${f.departureTime} | Duration: ${f.duration} (${f.stops === 0 ? 'Non-stop' : '1 stop'})\n\n`;

        suggestions.push({
          text: `Book ${f.flightNumber} (₹${econPrice})`,
          type: 'booking',
          bookingType: 'flight',
          id: f._id,
          payload: { fromCode: f.fromCode, toCode: f.toCode, flightId: f._id }
        });
      });

      return { message: msg, suggestions };
    } else {
      return {
        message: `I searched the database but couldn't find any flights matching your request${destination ? ` to ${destination.name}` : ''}${budget ? ` under ₹${budget}` : ''}.\n\nTry relaxing your budget or searching for a popular hub like Delhi (DEL) or Mumbai (BOM).`,
        suggestions: [
          { text: 'Search flights manually', type: 'redirect', path: '/flights' }
        ]
      };
    }
  }

  // 2. Hotel Search
  if (type === 'hotel') {
    const hotelQuery = { available: true };
    if (destination) hotelQuery.city = { $regex: destination.name, $options: 'i' };
    if (budget) hotelQuery.pricePerNight = { $lte: budget };

    const hotels = await Hotel.find(hotelQuery).sort({ rating: -1 }).limit(3);

    if (hotels.length > 0) {
      let msg = `🏨 **Here are the top-rated hotels in ${destination ? destination.name : 'our database'}${budget ? ` under ₹${budget}/night` : ''}:**\n\n`;
      const suggestions = [];

      hotels.forEach(h => {
        msg += `• **${h.name}** (${h.stars}★)\n  ` +
               `Location: ${h.location}, ${h.city}\n  ` +
               `Price: **₹${h.pricePerNight.toLocaleString()}/night** | Rating: ${h.rating}⭐\n\n`;

        suggestions.push({
          text: `Book ${h.name}`,
          type: 'booking',
          bookingType: 'hotel',
          id: h._id,
          payload: { hotelId: h._id, city: h.city }
        });
      });

      return { message: msg, suggestions };
    } else {
      return {
        message: `I couldn't find any available hotels matching your request${destination ? ` in ${destination.name}` : ''}${budget ? ` under ₹${budget}` : ''}.\n\nTry searching for standard cities like Mumbai, Goa, or Delhi.`,
        suggestions: [
          { text: 'Browse hotels manually', type: 'redirect', path: '/hotels' }
        ]
      };
    }
  }

  // 3. Cab Search
  if (type === 'cab') {
    const cabs = await Cab.find({ available: true }).sort({ baseFare: 1 }).limit(3);
    let msg = `🚗 **Here are the cabs ready for airport dispatch:**\n\n`;
    const suggestions = [];

    cabs.forEach(c => {
      msg += `• **${c.name}** (${c.type}) — Driver: ${c.driver}\n  ` +
             `Base: ₹${c.baseFare} | Price/Km: ₹${c.pricePerKm} | Rating: ${c.rating}⭐\n\n`;

      suggestions.push({
        text: `Rent ${c.name}`,
        type: 'booking',
        bookingType: 'cab',
        id: c._id,
        payload: { cabId: c._id }
      });
    });

    return { message: msg, suggestions };
  }

  // 4. Package Search
  if (type === 'package') {
    return {
      message: `🏖️ **Featured Holiday Packages available for booking:**\n\n` +
               `• **Goa Getaway (4 Days / 3 Nights)**\n  Inclusions: Flights + Beachfront Hotel + Transfers | Price: **₹8,999/person**\n\n` +
               `• **Maldives Luxury Honeymoon (5 Days)**\n  Inclusions: 5★ Overwater Villa + Seaplane Transfers | Price: **₹24,999/person**\n\n` +
               `• **Switzerland Alps Adventure (7 Days)**\n  Inclusions: Hotel stays + Rail Pass + Guided Tours | Price: **₹79,999/person**`,
      suggestions: [
        { text: 'Browse packages', type: 'redirect', path: '/packages' }
      ]
    };
  }

  // General help fallback
  return {
    message: `Welcome to **FlyEasy Travel Assistant**! 🗺️\n\nI can retrieve live travel prices from our database. Ask me:\n• *"Find flights from Delhi to Mumbai"* ✈️\n• *"Show hotels in Goa under 5000"* 🏨\n• *"Get me an airport cab"* 🚗\n• *"Show available holiday packages"* 🏖️`,
    suggestions: [
      { text: '✈️ Search flights', type: 'suggest', query: 'flights' },
      { text: '🏨 Search hotels', type: 'suggest', query: 'hotels' },
      { text: '🏖️ Holiday packages', type: 'suggest', query: 'packages' }
    ]
  };
}

// ─── Controller ───────────────────────────────────────────
// @desc    Process AI assistant message locally (completely offline)
// @route   POST /api/ai/chat
exports.chat = async (req, res, next) => {
  try {
    const { message, sessionId = 'global' } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    const intent = parseIntentLocal(message, sessionId);
    const response = await generateResponseLocal(intent);

    res.json({
      success: true,
      data: {
        intent,
        ...response,
      },
    });
  } catch (error) {
    next(error);
  }
};
