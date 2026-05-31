import React, { useState } from 'react';
import { Compass, Calendar, MapPin, Check, Coffee, Car, Plane, Hotel, Star, X } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import ChatBot from '../components/common/Chatbot';

interface Package {
  id: string;
  title: string;
  location: string;
  duration: string;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  theme: 'beach' | 'honeymoon' | 'adventure' | 'cultural';
  inclusions: string[];
  description: string;
  itinerary: { day: number; title: string; desc: string }[];
}

const PACKAGES: Package[] = [
  {
    id: 'package-goa',
    title: 'Goa Getaway Classic',
    location: 'Goa, India',
    duration: '4 Days / 3 Nights',
    rating: 4.6,
    reviews: 1450,
    price: 8999,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
    theme: 'beach',
    inclusions: ['Flight tickets (Return)', '3★ Resort stay', 'Daily Breakfast', 'Airport Transfers'],
    description: 'Relax on the sandy beaches of North Goa, explore historic churches, and experience the vibrant nightlife.',
    itinerary: [
      { day: 1, title: 'Arrival & Beach Evening', desc: 'Arrive at Goa Airport. Transfer to resort, check-in, and spend a relaxing evening watching the sunset at Calangute Beach.' },
      { day: 2, title: 'North Goa Sightseeing', desc: 'Visit Fort Aguada, Chapora Fort (Dil Chahta Hai spot), Anjuna Beach, and enjoy water sports at Baga.' },
      { day: 3, title: 'South Goa & Spice Plantation', desc: 'Explore Old Goa Churches (Basilica of Bom Jesus), Mangueshi Temple, and enjoy a traditional Goan lunch at a Spice Plantation.' },
      { day: 4, title: 'Departure', desc: 'Free time for shopping at local flea markets. Checkout and transfer to Goa airport for your return flight.' }
    ]
  },
  {
    id: 'package-maldives',
    title: 'Maldives Overwater Luxury',
    location: 'Maldives',
    duration: '5 Days / 4 Nights',
    rating: 4.9,
    reviews: 820,
    price: 24999,
    image: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=600&q=80',
    theme: 'honeymoon',
    inclusions: ['Return Flights', '5★ Water Villa Stay', 'All Inclusive Meals', 'Speedboat Transfers', 'Snorkeling Kit'],
    description: 'Immerse yourself in sheer luxury with crystal-clear turquoise lagoons and a private overwater villa stay.',
    itinerary: [
      { day: 1, title: 'Speedboat Transfer & Welcome', desc: 'Land at Male Airport. Speedboat transfer to your luxury private island resort. Check into your overwater villa.' },
      { day: 2, title: 'Snorkeling & Coral Reef Exploration', desc: 'Guided house reef snorkeling tour. See marine life, sea turtles, and colorful coral gardens.' },
      { day: 3, title: 'Sunset Cruise & Spa', desc: 'Enjoy a relaxing 60-minute couple\'s massage followed by a premium sunset cruise with dolphin spotting.' },
      { day: 4, title: 'Leisure Day & Candlelight Dinner', desc: 'Free day for paddleboarding or private beach relaxation. Private beach candlelight dinner in the evening.' },
      { day: 5, title: 'Adieu Maldives', desc: 'Enjoy a final breakfast overlooking the lagoon. Boat transfer back to Male for departure.' }
    ]
  },
  {
    id: 'package-switzerland',
    title: 'Swiss Alps Explorer',
    location: 'Interlaken & Lucerne, Switzerland',
    duration: '7 Days / 6 Nights',
    rating: 4.8,
    reviews: 650,
    price: 79999,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
    theme: 'adventure',
    inclusions: ['Return Flights', 'Central Hotels stay', 'Swiss Travel Rail Pass', 'Daily Breakfast', 'Mount Titlis Cable Car'],
    description: 'Discover the scenic beauty of Switzerland with snow-capped mountain excursions and historic cities.',
    itinerary: [
      { day: 1, title: 'Zurich to Lucerne', desc: 'Arrive at Zurich Airport. Board the panoramic train to Lucerne. Check-in and explore the historic Chapel Bridge.' },
      { day: 2, title: 'Mount Titlis Cable Car', desc: 'Excursion to Mount Titlis. Experience the Rotair revolving cable car, glacier cave, and cliff walk.' },
      { day: 3, title: 'Interlaken Scenic Train', desc: 'Travel to Interlaken via the golden pass express train. Spend evening walking around Lake Thun.' },
      { day: 4, title: 'Jungfraujoch - Top of Europe', desc: 'Full day excursion to Jungfraujoch, the highest railway station in Europe. Experience the snow plateau.' },
      { day: 5, title: 'Adventure Sports day', desc: 'Free day in Interlaken for adventure activities like paragliding, skydiving, or a calm boat cruise.' },
      { day: 6, title: 'Zurich City Walk', desc: 'Travel back to Zurich. Enjoy shopping at Bahnhofstrasse and walking along Limmat river.' },
      { day: 7, title: 'Fly Home', desc: 'Transfer to Zurich Airport for your departure flight back home.' }
    ]
  },
  {
    id: 'package-agra',
    title: 'Golden Triangle Heritage',
    location: 'Delhi, Agra & Jaipur, India',
    duration: '6 Days / 5 Nights',
    rating: 4.7,
    reviews: 1100,
    price: 14500,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80',
    theme: 'cultural',
    inclusions: ['AC Cab for Entire Tour', '4★ Heritage Hotel stay', 'Daily Breakfast', 'Local Tour Guides'],
    description: 'Walk through India\'s imperial history. See the majestic Taj Mahal, Amber Fort, and Delhi\'s historic monuments.',
    itinerary: [
      { day: 1, title: 'Delhi Historical tour', desc: 'Pickup in Delhi. Visit Red Fort, Qutub Minar, and drive past India Gate and Parliament.' },
      { day: 2, title: 'Delhi to Agra', desc: 'Drive to Agra. Visit Agra Fort in the afternoon and watch the sunset over Yamuna river.' },
      { day: 3, title: 'Taj Mahal Sunrise & Jaipur', desc: 'Witness the iconic Taj Mahal at sunrise. Afterwards, drive to the Pink City of Jaipur.' },
      { day: 4, title: 'Jaipur Forts & Palaces', desc: 'Explore Amer Fort (with elephant ride option), Hawa Mahal, City Palace, and Jantar Mantar observatory.' },
      { day: 5, title: 'Chokhi Dhani Cultural Experience', desc: 'Morning at leisure. Afternoon visit to Chokhi Dhani ethnic village for traditional Rajasthani dinner and dance.' },
      { day: 6, title: 'Return to Delhi', desc: 'Drive back to Delhi. Airport or hotel drop-off as requested.' }
    ]
  }
];

const PackagesPage: React.FC = () => {
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [bookingStep, setBookingStep] = useState<number>(0); // 0: Normal, 1: Book Form, 2: Success
  const [passengers, setPassengers] = useState<number>(2);

  const filteredPackages = selectedTheme === 'all'
    ? PACKAGES
    : PACKAGES.filter(p => p.theme === selectedTheme);

  const handleOpenItinerary = (pkg: Package) => {
    setSelectedPackage(pkg);
    setBookingStep(0);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingStep(2);
  };

  const getThemeBadgeColor = (theme: string) => {
    switch (theme) {
      case 'beach': return 'bg-amber-100 text-amber-800';
      case 'honeymoon': return 'bg-pink-100 text-pink-800';
      case 'adventure': return 'bg-blue-100 text-blue-800';
      case 'cultural': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-24 pb-16 px-4 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs font-black tracking-widest text-teal-600 uppercase bg-teal-50 px-3 py-1.5 rounded-full">Holiday Deals</span>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mt-4 mb-3">
            Handcrafted Travel Packages
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Book all-inclusive flight, hotel, and local transfer bundles and save up to 35% on your vacation.
          </p>
        </div>

        {/* Theme Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {['all', 'beach', 'honeymoon', 'adventure', 'cultural'].map(theme => (
            <button
              key={theme}
              onClick={() => setSelectedTheme(theme)}
              className={`text-xs px-5 py-2.5 rounded-full font-black uppercase tracking-wider transition-all border ${
                selectedTheme === theme
                  ? 'bg-black text-white border-black shadow-lg shadow-black/10'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-black'
              }`}
            >
              {theme}
            </button>
          ))}
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredPackages.map(pkg => (
            <div key={pkg.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-xl flex flex-col justify-between">
              {/* Image & Price Tag */}
              <div className="relative h-64 w-full">
                <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover" />
                <span className={`absolute top-4 left-4 text-xs font-black uppercase px-3 py-1.5 rounded-full ${getThemeBadgeColor(pkg.theme)}`}>
                  {pkg.theme}
                </span>
                <div className="absolute bottom-4 right-4 bg-white px-4 py-2.5 rounded-2xl shadow-lg">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-none">Starting from</p>
                  <p className="text-xl font-black text-slate-900 mt-1 leading-none">₹{pkg.price.toLocaleString()}<span className="text-xs font-semibold text-gray-400">/pp</span></p>
                </div>
              </div>

              {/* Package Content */}
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 font-bold">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{pkg.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                      <Star className="h-3 w-3 fill-current" />
                      <span>{pkg.rating} ({pkg.reviews})</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 leading-tight">{pkg.title}</h3>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed line-clamp-2">{pkg.description}</p>

                  {/* Inclusions list */}
                  <div className="pt-2 flex flex-wrap gap-2">
                    {pkg.inclusions.map((inc, index) => (
                      <span key={index} className="text-[10px] bg-slate-50 border border-gray-100 text-slate-600 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                        <Check className="h-3 w-3 text-teal-600 shrink-0" />
                        {inc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between gap-3">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-gray-400" /> {pkg.duration}
                  </span>

                  <button
                    onClick={() => handleOpenItinerary(pkg)}
                    className="bg-black hover:bg-neutral-900 text-white font-black text-xs px-5 py-3.5 rounded-xl transition-all"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Itinerary Overlay Modal */}
      {selectedPackage && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${getThemeBadgeColor(selectedPackage.theme)}`}>
                  {selectedPackage.theme} Package
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">{selectedPackage.title}</h3>
                <p className="text-xs text-gray-400 font-bold flex items-center gap-1 mt-1">
                  <Calendar className="h-3.5 w-3.5" /> {selectedPackage.duration} · {selectedPackage.location}
                </p>
              </div>
              <button
                onClick={() => setSelectedPackage(null)}
                className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full transition-colors"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {bookingStep === 0 && (
                <>
                  {/* Detailed Description */}
                  <div>
                    <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-2">Overview</h4>
                    <p className="text-sm text-gray-600 leading-relaxed font-semibold">{selectedPackage.description}</p>
                  </div>

                  {/* Dynamic Itinerary Path */}
                  <div>
                    <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-4">Detailed Itinerary</h4>
                    <div className="relative border-l-2 border-gray-100 pl-6 space-y-6 ml-3">
                      {selectedPackage.itinerary.map(item => (
                        <div key={item.day} className="relative">
                          {/* Circle dot on path */}
                          <div className="absolute -left-[35px] top-0 w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-mono text-[10px] font-black shadow-lg">
                            {item.day}
                          </div>
                          <div>
                            <h5 className="text-sm font-black text-slate-900">{item.title}</h5>
                            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed font-medium">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {bookingStep === 1 && (
                <form onSubmit={handleBookSubmit} className="space-y-4 max-w-md mx-auto">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div>
                      <p className="text-xs font-bold text-gray-500">Package price per person</p>
                      <p className="text-2xl font-black text-slate-900 mt-0.5">₹{selectedPackage.price.toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Guests</label>
                      <select
                        value={passengers}
                        onChange={(e) => setPassengers(Number(e.target.value))}
                        className="bg-white border border-gray-200 px-3 py-1.5 rounded-xl font-black text-sm"
                      >
                        {[1, 2, 3, 4, 5, 6].map(n => (
                          <option key={n} value={n}>{n} Guests</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="border border-dashed border-gray-200 p-4 rounded-2xl flex items-center justify-between text-sm font-bold text-slate-800">
                    <span>Total Cost (incl. GST):</span>
                    <span className="text-lg font-black text-teal-600">₹{(selectedPackage.price * passengers).toLocaleString()}</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Contact Full Name</label>
                      <input type="text" required placeholder="John Doe" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Contact Email</label>
                      <input type="email" required placeholder="john@example.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Contact Phone</label>
                      <input type="text" required placeholder="+91 99999 99999" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-xl shadow-lg mt-4 transition-all"
                  >
                    Confirm Booking Simulation
                  </button>
                </form>
              )}

              {bookingStep === 2 && (
                <div className="text-center py-8 max-w-sm mx-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6">
                    <Check className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-1">Package Booked!</h3>
                  <p className="text-xs text-gray-500 font-bold mb-6">Your holiday package request has been successfully registered.</p>
                  
                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-left text-xs font-bold text-gray-600 space-y-2 mb-6">
                    <p>🗺️ **Package:** {selectedPackage.title}</p>
                    <p>👤 **Guests:** {passengers} Persons</p>
                    <p>💳 **Amount Paid:** ₹{(selectedPackage.price * passengers).toLocaleString()}</p>
                    <p>🎫 **Voucher ID:** PKG-{Math.floor(Math.random()*900000 + 100000)}</p>
                  </div>

                  <button
                    onClick={() => setSelectedPackage(null)}
                    className="w-full bg-black hover:bg-neutral-900 text-white font-black py-4 rounded-xl transition-all shadow-lg"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {bookingStep === 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Total Cost</p>
                  <p className="text-lg font-black text-slate-900">₹{selectedPackage.price.toLocaleString()}<span className="text-xs font-semibold text-gray-400">/person</span></p>
                </div>
                <button
                  onClick={() => setBookingStep(1)}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-black text-xs px-6 py-4 rounded-xl transition-all shadow-md"
                >
                  Book Package
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <ChatBot />
    </div>
  );
};

export default PackagesPage;
