
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SortAsc, Star, Plane, Building, Package } from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinnner';

interface SearchResult {
  id: string;
  type: 'flight' | 'hotel' | 'package';
  title: string;
  subtitle: string;
  price: number;
  currency: string;
  rating?: number;
  reviews?: number;
  image: string;
  features: string[];
  available: boolean;
}

const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('price');
  const [filters, setFilters] = useState({
    priceRange: [0, 5000],
    rating: 0,
    features: [] as string[]
  });

  const searchType = searchParams.get('type') || 'flights';

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      const mockResults = generateMockResults(searchType);
      setResults(mockResults);
      setLoading(false);
    }, 1500);
  }, [searchParams, searchType]);

  const generateMockResults = (type: string): SearchResult[] => {
    const baseResults = {
      flights: [
        {
          id: '1',
          type: 'flight' as const,
          title: 'Emirates EK205',
          subtitle: 'New York → London',
          price: 850,
          currency: 'USD',
          rating: 4.5,
          reviews: 1200,
          image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          features: ['Direct Flight', 'In-flight WiFi', 'Meal Included'],
          available: true
        },
        {
          id: '2',
          type: 'flight' as const,
          title: 'British Airways BA117',
          subtitle: 'New York → London',
          price: 780,
          currency: 'USD',
          rating: 4.3,
          reviews: 890,
          image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          features: ['Direct Flight', 'Premium Meal', 'Entertainment'],
          available: true
        }
      ],
      hotels: [
        {
          id: '1',
          type: 'hotel' as const,
          title: 'Grand Plaza Hotel',
          subtitle: 'Downtown New York',
          price: 299,
          currency: 'USD',
          rating: 4.6,
          reviews: 2100,
          image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          features: ['Free WiFi', 'Breakfast Included', 'Gym', 'Pool'],
          available: true
        }
      ],
      packages: [
        {
          id: '1',
          type: 'package' as const,
          title: 'European Grand Tour',
          subtitle: '14 Days, 7 Countries',
          price: 2999,
          currency: 'USD',
          rating: 4.8,
          reviews: 450,
          image: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          features: ['All-Inclusive', 'Guided Tours', 'Luxury Hotels', 'Transfers'],
          available: true
        }
      ]
    };

    return baseResults[type as keyof typeof baseResults] || baseResults.flights;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'flights':
        return <Plane className="h-5 w-5" />;
      case 'hotels':
        return <Building className="h-5 w-5" />;
      case 'packages':
        return <Package className="h-5 w-5" />;
      default:
        return <Plane className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <LoadingSpinner 
          size="xl" 
          text={`Searching for the best ${searchType}...`}
          fullScreen
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            {getTypeIcon(searchType)}
            <h1 className="text-2xl font-bold text-gray-900 capitalize">
              {searchType} Search Results
            </h1>
          </div>
          <p className="text-gray-600">
            Found {results.length} {searchType} matching your search criteria
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
              <div className="flex items-center space-x-2 mb-4">
                <Filter className="h-5 w-5 text-gray-600" />
                <h3 className="font-semibold text-gray-900">Filters</h3>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-3">Price Range</h4>
                <input
                  type="range"
                  min="0"
                  max="5000"
                  value={filters.priceRange[1]}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    priceRange: [0, parseInt(e.target.value)]
                  }))}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-1">
                  <span>$0</span>
                  <span>${filters.priceRange[1]}</span>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-3">Minimum Rating</h4>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map(rating => (
                    <label key={rating} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        value={rating}
                        checked={filters.rating === rating}
                        onChange={() => setFilters(prev => ({ ...prev, rating }))}
                        className="mr-2"
                      />
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                          />
                        ))}
                        <span className="ml-2 text-sm text-gray-600">& up</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {/* Sort Options */}
            <div className="bg-white p-4 rounded-lg shadow-md mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <SortAsc className="h-5 w-5 text-gray-600" />
                  <span className="font-medium text-gray-700">Sort by:</span>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                >
                  <option value="price">Price (Low to High)</option>
                  <option value="rating">Rating (High to Low)</option>
                  <option value="popularity">Most Popular</option>
                </select>
              </div>
            </div>

            {/* Results Grid */}
            <div className="space-y-6">
              {results.map((result) => (
                <div key={result.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Image */}
                    <div className="md:w-48 h-32 rounded-lg overflow-hidden">
                      <img
                        src={result.image}
                        alt={result.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{result.title}</h3>
                          <p className="text-gray-600">{result.subtitle}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            ${result.price}
                            <span className="text-sm font-normal text-gray-500">
                              {result.type === 'hotel' ? '/night' : result.type === 'package' ? '/person' : ''}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Rating */}
                      {result.rating && (
                        <div className="flex items-center space-x-2 mb-3">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < Math.floor(result.rating!) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {result.rating} ({result.reviews} reviews)
                          </span>
                        </div>
                      )}

                      {/* Features */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {result.features.map((feature, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex justify-between items-center">
                        <button className="text-teal-600 hover:text-teal-700 font-medium">
                          View Details
                        </button>
                        <button className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors duration-200">
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More */}
            <div className="text-center mt-8">
              <button className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-3 rounded-lg font-semibold transition-colors duration-200">
                Load More Results
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
