import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, MapPin, Star, Bed } from 'lucide-react';
import { format } from 'date-fns';
import LocationAutocomplete from '../common/LocationAutocomplete';

interface HotelSearchData {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  starRating: string;
  priceRange: string;
}

const HotelSearch: React.FC = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState<HotelSearchData>({
    destination: '',
    checkIn: format(new Date(), 'yyyy-MM-dd'),
    checkOut: format(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    guests: 2,
    rooms: 1,
    starRating: 'any',
    priceRange: 'any'
  });

  const [errors, setErrors] = useState<Partial<Record<keyof HotelSearchData, string>>>({});

  const popularDestinations = [
    { name: 'New York', hotels: '1,200+', image: '🗽' },
    { name: 'Paris', hotels: '980+', image: '🗼' },
    { name: 'Tokyo', hotels: '850+', image: '🏯' },
    { name: 'London', hotels: '1,100+', image: '🏰' }
  ];

  const starRatingOptions = [
    { value: 'any', label: 'Any Rating' },
    { value: '3', label: '3+ Stars' },
    { value: '4', label: '4+ Stars' },
    { value: '5', label: '5 Stars' }
  ];

  const priceRangeOptions = [
    { value: 'any', label: 'Any Price' },
    { value: 'budget', label: 'Budget ($50-100)' },
    { value: 'mid', label: 'Mid-range ($100-200)' },
    { value: 'luxury', label: 'Luxury ($200+)' }
  ];

  const handleInputChange = (field: keyof HotelSearchData, value: string | number) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof HotelSearchData, string>> = {};
    
    if (!searchData.destination.trim()) newErrors.destination = 'Destination is required';
    if (!searchData.checkIn) newErrors.checkIn = 'Check-in date is required';
    if (!searchData.checkOut) newErrors.checkOut = 'Check-out date is required';
    if (new Date(searchData.checkOut) <= new Date(searchData.checkIn)) {
      newErrors.checkOut = 'Check-out must be after check-in';
    }
    if (searchData.guests < 1) newErrors.guests = 'At least 1 guest required';
    if (searchData.rooms < 1) newErrors.rooms = 'At least 1 room required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const searchParams = new URLSearchParams({
      type: 'hotels',
      destination: searchData.destination,
      checkIn: searchData.checkIn,
      checkOut: searchData.checkOut,
      guests: searchData.guests.toString(),
      rooms: searchData.rooms.toString(),
      starRating: searchData.starRating,
      priceRange: searchData.priceRange
    });

    navigate(`/search?${searchParams.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <form onSubmit={handleSearch} className="space-y-6">
        {/* Main Search Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Destination */}
          <div className="md:col-span-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="inline h-4 w-4 mr-1" />
              Destination
            </label>
            <LocationAutocomplete
              placeholder="City, hotel, or landmark"
              value={searchData.destination}
              onChange={(val) => handleInputChange('destination', val)}
              type="hotels"
              error={errors.destination}
            />
            {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination}</p>}
          </div>

          {/* Check-in Date */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Check-in
            </label>
            <input
              type="date"
              value={searchData.checkIn}
              min={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => handleInputChange('checkIn', e.target.value)}
              className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${
                errors.checkIn ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.checkIn && <p className="text-red-500 text-xs mt-1">{errors.checkIn}</p>}
          </div>

          {/* Check-out Date */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Check-out
            </label>
            <input
              type="date"
              value={searchData.checkOut}
              min={searchData.checkIn}
              onChange={(e) => handleInputChange('checkOut', e.target.value)}
              className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${
                errors.checkOut ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.checkOut && <p className="text-red-500 text-xs mt-1">{errors.checkOut}</p>}
          </div>

          {/* Guests & Rooms */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Users className="inline h-4 w-4 mr-1" />
              Guests & Rooms
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={searchData.guests}
                onChange={(e) => handleInputChange('guests', parseInt(e.target.value))}
                className="px-2 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                ))}
              </select>
              <select
                value={searchData.rooms}
                onChange={(e) => handleInputChange('rooms', parseInt(e.target.value))}
                className="px-2 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} Room{num > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Button */}
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <Search className="h-5 w-5 mr-2" />
              Search Hotels
            </button>
          </div>
        </div>

        {/* Filter Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Star Rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Star className="inline h-4 w-4 mr-1" />
              Star Rating
            </label>
            <select
              value={searchData.starRating}
              onChange={(e) => handleInputChange('starRating', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {starRatingOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Price Range
            </label>
            <select
              value={searchData.priceRange}
              onChange={(e) => handleInputChange('priceRange', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {priceRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Hotel Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Bed className="inline h-4 w-4 mr-1" />
              Preferences
            </label>
            <div className="flex flex-col space-y-2">
              <label className="flex items-center text-sm">
                <input type="checkbox" className="mr-2 rounded text-teal-600 focus:ring-teal-500" />
                Free WiFi
              </label>
              <label className="flex items-center text-sm">
                <input type="checkbox" className="mr-2 rounded text-teal-600 focus:ring-teal-500" />
                Free Breakfast
              </label>
            </div>
          </div>
        </div>
      </form>

      {/* Popular Destinations */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Destinations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularDestinations.map((dest, index) => (
            <button
              key={index}
              onClick={() => handleInputChange('destination', dest.name)}
              className="p-4 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all duration-200 text-left group"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{dest.image}</span>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-teal-700">{dest.name}</p>
                  <p className="text-sm text-gray-500">{dest.hotels} hotels</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HotelSearch;
