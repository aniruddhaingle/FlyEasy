import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, MapPin, Package, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import LocationAutocomplete from '../common/LocationAutocomplete';

interface PackageSearchData {
  destination: string;
  departure: string;
  travelers: number;
  duration: string;
  budget: string;
  packageType: string;
  travelStyle: string;
}

const PackageSearch: React.FC = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState<PackageSearchData>({
    destination: '',
    departure: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    travelers: 2,
    duration: '7',
    budget: 'medium',
    packageType: 'all-inclusive',
    travelStyle: 'leisure'
  });

  const [errors, setErrors] = useState<Partial<Record<keyof PackageSearchData, string>>>({});

  const featuredPackages = [
    { 
      name: 'European Grand Tour', 
      duration: '14 Days', 
      price: '$2,999',
      countries: '7 Countries',
      image: '🏰'
    },
    { 
      name: 'Southeast Asia Explorer', 
      duration: '10 Days', 
      price: '$1,899',
      countries: '4 Countries',
      image: '🏯'
    },
    { 
      name: 'African Safari Adventure', 
      duration: '8 Days', 
      price: '$3,499',
      countries: '3 Countries',
      image: '🦁'
    },
    { 
      name: 'South America Discovery', 
      duration: '12 Days', 
      price: '$2,599',
      countries: '5 Countries',
      image: '🏔️'
    }
  ];

  const durationOptions = [
    { value: '3', label: '3-4 Days' },
    { value: '7', label: '1 Week' },
    { value: '14', label: '2 Weeks' },
    { value: '21', label: '3 Weeks' },
    { value: '30', label: '1 Month+' }
  ];

  const budgetOptions = [
    { value: 'budget', label: 'Budget ($500-1500)' },
    { value: 'medium', label: 'Mid-range ($1500-3000)' },
    { value: 'luxury', label: 'Luxury ($3000+)' },
    { value: 'ultra', label: 'Ultra Luxury ($5000+)' }
  ];

  const packageTypeOptions = [
    { value: 'all-inclusive', label: 'All-Inclusive' },
    { value: 'guided-tour', label: 'Guided Tour' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'cultural', label: 'Cultural' },
    { value: 'beach', label: 'Beach & Resort' },
    { value: 'honeymoon', label: 'Honeymoon' }
  ];

  const travelStyleOptions = [
    { value: 'leisure', label: 'Leisure & Relaxation' },
    { value: 'adventure', label: 'Adventure & Activities' },
    { value: 'cultural', label: 'Cultural Immersion' },
    { value: 'family', label: 'Family Friendly' },
    { value: 'romantic', label: 'Romantic Getaway' },
    { value: 'group', label: 'Group Travel' }
  ];

  const handleInputChange = (field: keyof PackageSearchData, value: string | number) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof PackageSearchData, string>> = {};
    
    if (!searchData.destination.trim()) newErrors.destination = 'Destination is required';
    if (!searchData.departure) newErrors.departure = 'Departure date is required';
    if (searchData.travelers < 1) newErrors.travelers = 'At least 1 traveler required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const searchParams = new URLSearchParams({
      type: 'packages',
      destination: searchData.destination,
      departure: searchData.departure,
      travelers: searchData.travelers.toString(),
      duration: searchData.duration,
      budget: searchData.budget,
      packageType: searchData.packageType,
      travelStyle: searchData.travelStyle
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
              placeholder="Country, region, or continent"
              value={searchData.destination}
              onChange={(val) => handleInputChange('destination', val)}
              type="packages"
              error={errors.destination}
            />
            {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination}</p>}
          </div>

          {/* Departure Date */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Departure
            </label>
            <input
              type="date"
              value={searchData.departure}
              min={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => handleInputChange('departure', e.target.value)}
              className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200 ${
                errors.departure ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.departure && <p className="text-red-500 text-xs mt-1">{errors.departure}</p>}
          </div>

          {/* Travelers */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Users className="inline h-4 w-4 mr-1" />
              Travelers
            </label>
            <select
              value={searchData.travelers}
              onChange={(e) => handleInputChange('travelers', parseInt(e.target.value))}
              className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                <option key={num} value={num}>
                  {num} Traveler{num > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Duration
            </label>
            <select
              value={searchData.duration}
              onChange={(e) => handleInputChange('duration', e.target.value)}
              className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {durationOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <Search className="h-5 w-5 mr-2" />
              Find Packages
            </button>
          </div>
        </div>

        {/* Advanced Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Budget */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <DollarSign className="inline h-4 w-4 mr-1" />
              Budget Range
            </label>
            <select
              value={searchData.budget}
              onChange={(e) => handleInputChange('budget', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {budgetOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Package Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Package className="inline h-4 w-4 mr-1" />
              Package Type
            </label>
            <select
              value={searchData.packageType}
              onChange={(e) => handleInputChange('packageType', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {packageTypeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Travel Style */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Travel Style
            </label>
            <select
              value={searchData.travelStyle}
              onChange={(e) => handleInputChange('travelStyle', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all duration-200"
            >
              {travelStyleOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      {/* Featured Packages */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Featured Packages</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredPackages.map((pkg, index) => (
            <button
              key={index}
              onClick={() => handleInputChange('destination', pkg.name.split(' ')[0])}
              className="p-4 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all duration-200 text-left group"
            >
              <div className="text-center space-y-2">
                <span className="text-3xl block">{pkg.image}</span>
                <h4 className="font-medium text-gray-900 group-hover:text-teal-700">{pkg.name}</h4>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{pkg.duration}</span>
                  <span>{pkg.countries}</span>
                </div>
                <p className="font-semibold text-teal-600">{pkg.price}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PackageSearch;
