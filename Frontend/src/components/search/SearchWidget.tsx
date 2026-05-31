import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, MapPin, ArrowUpDown, Plane } from 'lucide-react';
import { format } from 'date-fns';

interface FlightSearchData {
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  passengers: number;
  class: string;
  tripType: 'roundTrip' | 'oneWay';
}

const FlightSearch: React.FC = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState<FlightSearchData>({
    from: '',
    to: '',
    departureDate: format(new Date(), 'yyyy-MM-dd'),
    returnDate: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    passengers: 1,
    class: 'economy',
    tripType: 'roundTrip'
  });

  const [errors, setErrors] = useState<Partial<FlightSearchData>>({});

  const popularRoutes = [
    { from: 'New York', to: 'London', price: '$450' },
    { from: 'Los Angeles', to: 'Tokyo', price: '$680' },
    { from: 'Miami', to: 'Barcelona', price: '$520' },
    { from: 'Chicago', to: 'Amsterdam', price: '$590' }
  ];

  const classOptions = [
    { value: 'economy', label: 'Economy' },
    { value: 'premium', label: 'Premium Economy' },
    { value: 'business', label: 'Business' },
    { value: 'first', label: 'First Class' }
  ];

  const handleInputChange = (field: keyof FlightSearchData, value: string | number) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const swapLocations = () => {
    setSearchData(prev => ({
      ...prev,
      from: prev.to,
      to: prev.from
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!searchData.from.trim()) newErrors.from = 'Departure city is required';
    if (!searchData.to.trim()) newErrors.to = 'Destination city is required';
    if (!searchData.departureDate) newErrors.departureDate = 'Departure date is required';
    if (searchData.tripType === 'roundTrip' && !searchData.returnDate) {
      newErrors.returnDate = 'Return date is required for round trip';
    }
    if (searchData.passengers < 1) newErrors.passengers = 'At least 1 passenger required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const searchParams = new URLSearchParams({
      type: 'flights',
      from: searchData.from,
      to: searchData.to,
      departureDate: searchData.departureDate,
      passengers: searchData.passengers.toString(),
      class: searchData.class,
      tripType: searchData.tripType,
      ...(searchData.tripType === 'roundTrip' && { returnDate: searchData.returnDate })
    });

    navigate(`/search?${searchParams.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Trip Type Selection */}
      <div className="flex space-x-6">
        <label className="flex items-center cursor-pointer">
          <input
            type="radio"
            name="tripType"
            checked={searchData.tripType === 'roundTrip'}
            onChange={() => handleInputChange('tripType', 'roundTrip')}
            className="mr-3 w-4 h-4 text-teal-600 focus:ring-teal-500"
          />
          <span className="font-medium text-gray-700">Round Trip</span>
        </label>
        <label className="flex items-center cursor-pointer">
          <input
            type="radio"
            name="tripType"
            checked={searchData.tripType === 'oneWay'}
            onChange={() => handleInputChange('tripType', 'oneWay')}
            className="mr-3 w-4 h-4 text-teal-600 focus:ring-teal-500"
          />
          <span className="font-medium text-gray-700">One Way</span>
        </label>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="space-y-6">
        {/* Main Search Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* From Location */}
          <div className="md:col-span-3">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="inline h-4 w-4 mr-1" />
              From
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Departure city"
                value={searchData.from}
                onChange={(e) => handleInputChange('from', e.target.value)}
                className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${errors.from ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
            </div>
            {errors.from && <p className="text-red-500 text-xs mt-1">{errors.from}</p>}
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex items-end justify-center pb-4">
            <button
              type="button"
              onClick={swapLocations}
              className="p-3 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-all duration-200 transform hover:scale-110"
            >
              <ArrowUpDown className="h-5 w-5" />
            </button>
          </div>

          {/* To Location */}
          <div className="md:col-span-3">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="inline h-4 w-4 mr-1" />
              To
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Destination city"
                value={searchData.to}
                onChange={(e) => handleInputChange('to', e.target.value)}
                className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${errors.to ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
            </div>
            {errors.to && <p className="text-red-500 text-xs mt-1">{errors.to}</p>}
          </div>

          {/* Departure Date */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Departure
            </label>
            <input
              type="date"
              value={searchData.departureDate}
              min={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => handleInputChange('departureDate', e.target.value)}
              className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${errors.departureDate ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.departureDate && <p className="text-red-500 text-xs mt-1">{errors.departureDate}</p>}
          </div>

          {/* Return Date */}
          {searchData.tripType === 'roundTrip' && (
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="inline h-4 w-4 mr-1" />
                Return
              </label>
              <input
                type="date"
                value={searchData.returnDate}
                min={searchData.departureDate}
                onChange={(e) => handleInputChange('returnDate', e.target.value)}
                className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${errors.returnDate ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.returnDate && <p className="text-red-500 text-xs mt-1">{errors.returnDate}</p>}
            </div>
          )}

          {/* Search Button */}
          <div className={`${searchData.tripType === 'roundTrip' ? 'md:col-span-1' : 'md:col-span-3'} flex items-end`}>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <Search className="h-5 w-5 mr-2" />
              Search Flights
            </button>
          </div>
        </div>

        {/* Secondary Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Passengers */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Users className="inline h-4 w-4 mr-1" />
              Passengers
            </label>
            <select
              value={searchData.passengers}
              onChange={(e) => handleInputChange('passengers', parseInt(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Passenger' : 'Passengers'}
                </option>
              ))}
            </select>
          </div>

          {/* Class */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Plane className="inline h-4 w-4 mr-1" />
              Class
            </label>
            <select
              value={searchData.class}
              onChange={(e) => handleInputChange('class', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {classOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Advanced Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Options
            </label>
            <div className="flex flex-col space-y-2">
              <label className="flex items-center text-sm">
                <input type="checkbox" className="mr-2 rounded text-teal-600 focus:ring-teal-500" />
                Direct flights only
              </label>
              <label className="flex items-center text-sm">
                <input type="checkbox" className="mr-2 rounded text-teal-600 focus:ring-teal-500" />
                Include nearby airports
              </label>
            </div>
          </div>
        </div>
      </form>

      {/* Popular Routes */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Routes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {popularRoutes.map((route, index) => (
            <button
              key={index}
              onClick={() => {
                handleInputChange('from', route.from);
                handleInputChange('to', route.to);
              }}
              className="p-3 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all duration-200 text-left group"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-teal-700">
                    {route.from} → {route.to.split(' ')[0]}
                  </p>
                  <p className="text-sm text-gray-500">from {route.price}</p>
                </div>
                <Plane className="h-4 w-4 text-gray-400 group-hover:text-teal-500 transform group-hover:translate-x-1 transition-all duration-200" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FlightSearch;
