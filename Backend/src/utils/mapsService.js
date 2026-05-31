/**
 * FlyEasy Map & Geocoding Service
 * Provides address geocoding via Nominatim with robust local fallback dictionary
 * and driving routing distance/duration via OSRM with Haversine fallback.
 */

// Local dictionary lookup database for lightning-fast and offline geocoding
const AIRPORTS = {
  del: { lat: 28.5562, lng: 77.1000, displayName: 'Indira Gandhi International Airport (DEL)' },
  bom: { lat: 19.0896, lng: 72.8656, displayName: 'Chhatrapati Shivaji Maharaj Airport (BOM)' },
  blr: { lat: 13.1986, lng: 77.7066, displayName: 'Kempegowda International Airport (BLR)' },
  hyd: { lat: 17.2403, lng: 78.4294, displayName: 'Rajiv Gandhi International Airport (HYD)' },
  maa: { lat: 12.9941, lng: 80.1709, displayName: 'Chennai International Airport (MAA)' },
  ccu: { lat: 22.6547, lng: 88.4467, displayName: 'Netaji Subhas Chandra Bose Airport (CCU)' },
  jai: { lat: 26.8289, lng: 75.8056, displayName: 'Jaipur International Airport (JAI)' },
  goi: { lat: 15.3800, lng: 73.8300, displayName: 'Dabolim Airport (GOI)' },
  pnq: { lat: 18.5822, lng: 73.9197, displayName: 'Pune International Airport (PNQ)' },
  amd: { lat: 23.0772, lng: 72.6347, displayName: 'Sardar Vallabhbhai Patel Airport (AMD)' },
  cok: { lat: 10.1520, lng: 76.4020, displayName: 'Cochin International Airport (COK)' },
  dxb: { lat: 25.2532, lng: 55.3657, displayName: 'Dubai International Airport (DXB)' },
  sin: { lat: 1.3644, lng: 103.9915, displayName: 'Singapore Changi Airport (SIN)' },
  lhr: { lat: 51.4700, lng: -0.4543, displayName: 'London Heathrow Airport (LHR)' },
  jfk: { lat: 40.6413, lng: -73.7781, displayName: 'John F. Kennedy International Airport (JFK)' }
};

const LANDMARKS = {
  // Delhi
  'connaught place': { lat: 28.6304, lng: 77.2177, displayName: 'Connaught Place, Central Delhi' },
  'india gate': { lat: 28.6129, lng: 77.2295, displayName: 'India Gate, New Delhi' },
  'gurgaon': { lat: 28.4950, lng: 77.0895, displayName: 'Gurgaon Cyber City, Haryana' },
  'noida': { lat: 28.6219, lng: 77.3639, displayName: 'Noida Sector 62, Uttar Pradesh' },
  // Mumbai
  'gateway of india': { lat: 18.9220, lng: 72.8347, displayName: 'Gateway of India, Colaba' },
  'bandra kurla complex': { lat: 19.0600, lng: 72.8600, displayName: 'Bandra Kurla Complex (BKC)' },
  'bkc': { lat: 19.0600, lng: 72.8600, displayName: 'Bandra Kurla Complex (BKC)' },
  'juhu beach': { lat: 19.1000, lng: 72.8200, displayName: 'Juhu Beach, Santacruz' },
  'nariman point': { lat: 18.9269, lng: 72.8224, displayName: 'Nariman Point, Marine Drive' },
  // Bangalore
  'mg road': { lat: 12.9740, lng: 77.6010, displayName: 'MG Road Metro Station' },
  'indiranagar': { lat: 12.9784, lng: 77.6408, displayName: 'Indiranagar 100ft Road' },
  'whitefield': { lat: 12.9698, lng: 77.7500, displayName: 'Whitefield ITPL' },
  'electronic city': { lat: 12.8399, lng: 77.6770, displayName: 'Electronic City Phase 1' },
  // Hyderabad
  'hitec city': { lat: 17.4435, lng: 78.3772, displayName: 'HITEC City Cyber Towers' },
  'charminar': { lat: 17.3616, lng: 78.4747, displayName: 'Charminar Monument' },
  'gachibowli': { lat: 17.4400, lng: 78.3500, displayName: 'Gachibowli DLF Cyber City' }
};

/**
 * Geocode a text query to lat, lng coordinates
 */
const geocodeAddress = async (query) => {
  if (!query || typeof query !== 'string') {
    return { lat: 28.5562, lng: 77.1000, displayName: 'Default Location (DEL)' };
  }

  const normalized = query.toLowerCase().trim();

  // 1. Try Airport code matching (e.g. "del", "bom" or "(del)", "(bom)")
  for (const code of Object.keys(AIRPORTS)) {
    if (normalized.includes(`(${code})`) || normalized === code || normalized.startsWith(`${code} `) || normalized.endsWith(` (${code})`)) {
      return { ...AIRPORTS[code] };
    }
  }

  // 2. Try Landmark keyword matching
  for (const landmarkKey of Object.keys(LANDMARKS)) {
    if (normalized.includes(landmarkKey)) {
      return { ...LANDMARKS[landmarkKey] };
    }
  }

  // 3. Fallback to OpenStreetMap Nominatim geocoding API
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'FlyEasy-Travel-App/1.0 (contact@flyeasy.in)'
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          displayName: data[0].display_name
        };
      }
    }
  } catch (error) {
    console.warn(`[MapsService] Nominatim geocoding error: ${error.message}. Falling back to default.`);
  }

  // 4. Default fallback: generate coordinates close to Delhi Airport
  const hash = query.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randomOffsetLat = ((hash % 100) / 1000) - 0.05; // -0.05 to +0.05
  const randomOffsetLng = (((hash * 13) % 100) / 1000) - 0.05;
  return {
    lat: 28.5562 + randomOffsetLat,
    lng: 77.1000 + randomOffsetLng,
    displayName: `${query} (Estimated Position)`
  };
};

/**
 * Calculate distance and duration between two coordinates using OSRM, with Haversine fallback.
 */
const getRouteDistanceAndDuration = async (origin, dest) => {
  const lat1 = origin.lat;
  const lon1 = origin.lng;
  const lat2 = dest.lat;
  const lon2 = dest.lng;

  // 1. Try OSRM routing API (OpenStreetMap driving distance)
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=false`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'FlyEasy-Travel-App/1.0'
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
        const durationMins = Math.round(route.duration / 60);
        return {
          distance: distanceKm,
          duration: durationMins,
          source: 'osrm'
        };
      }
    }
  } catch (error) {
    console.warn(`[MapsService] OSRM routing error: ${error.message}. Falling back to Haversine.`);
  }

  // 2. Fallback to Haversine Formula (geodesic distance)
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const geodesicDistance = R * c;

  // Multiply by road curvature factor (typically 1.3x in city traffic)
  const estimatedRoadDistance = Math.round(geodesicDistance * 1.3 * 10) / 10;
  // Estimate duration assuming 40 km/h average speed in city
  const estimatedDurationMins = Math.max(10, Math.round((estimatedRoadDistance / 40) * 60));

  return {
    distance: estimatedRoadDistance,
    duration: estimatedDurationMins,
    source: 'haversine'
  };
};

/**
 * Get dynamic surge multiplier based on current server hour
 */
const getSurgeDetails = () => {
  const currentHour = new Date().getHours();
  if (currentHour >= 17 && currentHour <= 21) {
    return {
      multiplier: 1.25,
      reason: 'Evening Peak Hour Surcharge'
    };
  } else if (currentHour >= 23 || currentHour <= 5) {
    return {
      multiplier: 1.40,
      reason: 'Late Night Surge Surcharge'
    };
  }
  return {
    multiplier: 1.0,
    reason: 'Standard Hours'
  };
};

module.exports = {
  geocodeAddress,
  getRouteDistanceAndDuration,
  getSurgeDetails
};
