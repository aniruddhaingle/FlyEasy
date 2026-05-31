import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building,
  Calendar,
  Car,
  CheckCircle,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Navigation2,
  Plane,
  Shield
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatBot from '../components/common/Chatbot';
import AirlineLogo from '../components/common/AirlineLogo';
import api from '../utils/api';

interface RideTracking {
  driver: string;
  pickup: string;
  dropoff: string;
  driverLocation: { lat: number; lng: number };
  etaMinutes: number;
  status: 'approaching' | 'arrived' | 'in_transit' | 'completed';
}

const formatDate = (value?: string) => {
  if (!value) return 'Not available';
  // Treat date-only strings (yyyy-MM-dd) as local time to avoid UTC-to-local timezone shift
  // e.g. '2026-05-31' parsed as UTC would display as May 30 in IST (UTC+5:30)
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatMoney = (amount?: number, currency = '₹') =>
  `${currency}${Number(amount || 0).toLocaleString('en-IN')}`;

const formatPaymentMethod = (method?: string) => {
  if (method === 'pay_at_property') return 'Pay at property';
  if (method === 'cash') return 'Cash';
  return method ? method.toUpperCase() : 'Card';
};

const BookingConfirmationPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tracking, setTracking] = useState<RideTracking | null>(null);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const { data } = await api.get(`/bookings/${id}`);
        setBooking(data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Booking not found');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  // Poll ride tracking for cab bookings
  const fetchTracking = useCallback(async () => {
    if (!booking || booking.type !== 'cab' || booking.status !== 'confirmed') return;
    try {
      const { data } = await api.get(`/cabs/rides/${booking._id}/tracking`);
      setTracking(data.data);
    } catch { /* silently ignore tracking errors */ }
  }, [booking]);

  useEffect(() => {
    if (!booking || booking.type !== 'cab' || booking.status !== 'confirmed') return;
    fetchTracking();
    const interval = setInterval(fetchTracking, 5000);
    return () => clearInterval(interval);
  }, [booking, fetchTracking]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-teal-500 animate-spin" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-black text-slate-900 mb-2">{error || 'Booking not found'}</h1>
          <button onClick={() => navigate('/dashboard')} className="mt-5 px-5 py-3 rounded-xl bg-teal-500 text-white font-bold">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const item = booking.flight || booking.hotel || booking.cab || {};
  const reference = booking.reference || `FE-${String(booking._id || id).slice(-8).toUpperCase()}`;
  const isFlight = booking.type === 'flight';
  const isHotel = booking.type === 'hotel';
  const isCab = booking.type === 'cab';
  const typeIcon = isFlight ? <Plane className="h-5 w-5" /> : isHotel ? <Building className="h-5 w-5" /> : <Car className="h-5 w-5" />;
  const title = booking.title || item.name || 'Booking Confirmation';
  const subtitle = booking.subtitle || (isHotel ? `${item.location || ''}, ${item.city || ''}` : item.driver || '');
  const rideOtp = String(Math.abs(reference.split('').reduce((sum: number, char: string) => sum + char.charCodeAt(0), 0)) % 9000 + 1000);
  const liveEta = tracking?.etaMinutes ?? (Number.parseInt(String(item.eta || ''), 10) || 7);
  const liveDriver = tracking?.driver || item.driver || 'Rajesh K.';
  const liveStatus = tracking?.status || 'approaching';
  const statusLabel: Record<string, string> = { approaching: 'Moving toward pickup', arrived: 'Arrived at pickup', in_transit: 'Ride in progress', completed: 'Ride completed' };
  const cabProgress = liveStatus === 'completed' ? 100 : liveStatus === 'in_transit' ? 70 : liveStatus === 'arrived' ? 45 : Math.max(15, Math.min(40, 40 - liveEta * 3));
  
  // Coordinates helper for the interactive SVG Map
  const getMapCoordinates = (progress: number) => {
    const points = [
      { x: 40, y: 150 },
      { x: 120, y: 60 },
      { x: 240, y: 160 },
      { x: 340, y: 80 }
    ];
    
    if (progress <= 0) return points[0];
    if (progress >= 100) return points[points.length - 1];
    
    const segmentCount = points.length - 1;
    const segmentPercentage = 100 / segmentCount;
    const segmentIndex = Math.min(segmentCount - 1, Math.floor(progress / segmentPercentage));
    
    const segmentProgress = (progress % segmentPercentage) / segmentPercentage;
    const startPoint = points[segmentIndex];
    const endPoint = points[segmentIndex + 1];
    
    return {
      x: startPoint.x + (endPoint.x - startPoint.x) * segmentProgress,
      y: startPoint.y + (endPoint.y - startPoint.y) * segmentProgress
    };
  };

  const cabCoords = getMapCoordinates(cabProgress);

  const isUnpaid = booking.paymentStatus === 'unpaid' || booking.paymentStatus === 'pending';
  const paymentMethodLabel = formatPaymentMethod(booking.paymentMethod);
  const paymentStatusLabel = isUnpaid ? (booking.paymentMethod === 'cash' ? 'Cash due to driver' : 'Unpaid') : (booking.paymentStatus || 'paid');
  const statusSteps = [
    'Booking verified',
    isUnpaid ? (booking.paymentMethod === 'cash' ? 'Cash payment due to driver' : 'Payment due at property') : 'Payment recorded',
    'Provider inventory confirmed',
    'Voucher ready'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 mb-6">
          <ArrowLeft className="h-4 w-4" />
          My bookings
        </button>

        <section className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-500 shadow-sm mb-4">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900">Booking Confirmation</h1>
          <p className="text-slate-500 mt-2">Reference <span className="font-mono font-bold text-slate-800">{reference}</span></p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className={`h-3 ${isFlight ? 'bg-blue-500' : isHotel ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <div className="p-6 sm:p-8">
              <div className="flex items-start gap-4 pb-6 border-b border-dashed border-slate-200">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  isFlight ? 'bg-white border border-slate-100 p-2 shadow-sm' : isHotel ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {isFlight ? <AirlineLogo airline={item.airline || booking.subtitle?.split(' ')[0] || 'IndiGo'} fallback={item.airlineLogo} /> : typeIcon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{booking.type} booking</p>
                  <h2 className="text-2xl font-black text-slate-900 mt-1">{title}</h2>
                  <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <Calendar className="h-4 w-4 text-teal-500 mb-2" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Date</p>
                  <p className="font-bold text-slate-900">{formatDate(booking.date)}</p>
                  {booking.returnDate && <p className="text-xs text-slate-500 mt-1">to {formatDate(booking.returnDate)}</p>}
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <CheckCircle className="h-4 w-4 text-teal-500 mb-2" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</p>
                  <p className="font-bold capitalize text-slate-900">{booking.status}</p>
                  <p className={`text-xs mt-1 font-bold ${isUnpaid ? 'text-amber-600' : 'text-slate-500'}`}>Payment {paymentStatusLabel} - {paymentMethodLabel}</p>
                </div>
              </div>

              {isFlight && (
                <div className="mt-6 rounded-2xl bg-slate-950 text-white p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-black">{item.fromCode}</p>
                      <p className="text-xs text-slate-400">{item.from}</p>
                    </div>
                    <Plane className="h-5 w-5 text-teal-300 rotate-90" />
                    <div className="text-right">
                      <p className="text-3xl font-black">{item.toCode}</p>
                      <p className="text-xs text-slate-400">{item.to}</p>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-300 mt-5">
                    <span>{item.airline} {item.flightNumber}</span>
                    <span>{item.departureTime} - {item.arrivalTime}</span>
                  </div>
                </div>
              )}

              {!isFlight && (
                <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{isHotel ? 'Stay details' : 'Ride details'}</p>
                  <p className="font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-teal-500" />
                    {isHotel ? `${item.location || 'Selected area'}, ${item.city || 'India'}` : booking.specialRequests || 'Pickup and drop details saved with this booking'}
                  </p>
                </div>
              )}

              {isCab && (
                <div className="mt-6 bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white relative overflow-hidden shadow-2xl">
                  <div className="flex items-start justify-between gap-4 mb-5 z-10 relative">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-teal-400">Assigned Driver</p>
                      <p className="font-black text-xl text-white mt-1">{liveDriver}</p>
                      <p className="text-xs text-slate-300 mt-1.5 flex items-center gap-1.5">
                        <Navigation2 className="h-3.5 w-3.5 text-teal-400 fill-teal-400 animate-pulse" />
                        {statusLabel[liveStatus] || liveStatus}
                        {liveStatus !== 'completed' && <> · <Clock className="h-3.5 w-3.5" /> ETA {liveEta} min</>}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest text-teal-400">Ride OTP</p>
                      <p className="font-mono text-2xl font-black text-teal-300 mt-1">{rideOtp}</p>
                    </div>
                  </div>

                  {/* Interactive SVG Driver Tracking Map */}
                  <div className="relative bg-slate-950 rounded-2xl border border-slate-800 h-56 w-full overflow-hidden shadow-inner">
                    {/* Grid Background */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />
                    
                    {/* SVG Map Graphics */}
                    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 380 200" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="roadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
                          <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.6" />
                          <stop offset="100%" stopColor="#34d399" stopOpacity="0.9" />
                        </linearGradient>
                        <filter id="roadGlow" x="-10%" y="-10%" width="120%" height="120%">
                          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#14b8a6" floodOpacity="0.4" />
                        </filter>
                      </defs>
                      
                      {/* Base Street Line */}
                      <path
                        d="M 40,150 Q 80,105 120,60 T 240,160 T 340,80"
                        fill="none"
                        stroke="#334155"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      
                      {/* Active Route Path */}
                      <path
                        d="M 40,150 Q 80,105 120,60 T 240,160 T 340,80"
                        fill="none"
                        stroke="url(#roadGradient)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#roadGlow)"
                      />
                      
                      {/* Animated Center Dash Lines */}
                      <path
                        d="M 40,150 Q 80,105 120,60 T 240,160 T 340,80"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="1.2"
                        strokeDasharray="6,5"
                        strokeLinecap="round"
                        opacity="0.6"
                      />

                      {/* Origin Node */}
                      <circle cx="40" cy="150" r="5" fill="#38bdf8" />
                      
                      {/* Pickup Destination Pin */}
                      <g transform="translate(340, 80)">
                        <path d="M0,0 C-5,-5 -8,-10 -8,-15 C-8,-20 -5,-24 0,-24 C5,-24 8,-20 8,-15 C8,-10 5,-5 0,0 Z" fill="#34d399" />
                        <circle cx="0" cy="-15" r="3" fill="#022c22" />
                      </g>
                      
                      {/* Driving Cab Marker Pin */}
                      <g transform={`translate(${cabCoords.x}, ${cabCoords.y})`}>
                        {/* Ping radar effect */}
                        <circle cx="0" cy="0" r="15" fill="#14b8a6" fillOpacity="0.3" className="animate-ping" style={{ animationDuration: '2s' }} />
                        <circle cx="0" cy="0" r="11" fill="#14b8a6" stroke="#ffffff" strokeWidth="2.5" className="shadow-lg" />
                        <path
                          d="M-5,2 h10 v2 h-10 z M-4,0 l1,-3 h6 l1,3 z"
                          fill="#ffffff"
                          transform="scale(0.8) translate(0, -1)"
                        />
                      </g>
                    </svg>

                    {/* Overlay Labels */}
                    <div className="absolute left-4 bottom-3 bg-slate-900/95 backdrop-blur-sm border border-slate-800 rounded-lg px-2 py-0.5 text-[9px] font-black text-slate-400">
                      Start Location
                    </div>
                    <div className="absolute right-4 top-3 bg-slate-900/95 backdrop-blur-sm border border-slate-800 rounded-lg px-2 py-0.5 text-[9px] font-black text-emerald-400">
                      Pickup Point
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl">
              <h3 className="font-black text-slate-900 mb-4">Confirmation Status</h3>
              {statusSteps.map((label) => (
                <div key={label} className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
                  <span className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-700">{label}</span>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl">
              <h3 className="font-black text-slate-900 mb-4">Fare Breakdown</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Base amount</span>
                  <span>{formatMoney(booking.amount, booking.currency)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Taxes</span>
                  <span>{formatMoney(booking.taxes, booking.currency)}</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-bold text-slate-900">{isUnpaid ? 'Amount due' : 'Total paid'}</span>
                  <span className="text-2xl font-black text-teal-600">{formatMoney(booking.totalAmount || booking.amount, booking.currency)}</span>
                </div>
              </div>
              {booking.paymentTransactionId && (
                <p className="mt-4 text-[10px] font-mono text-slate-400 flex gap-2">
                  <CreditCard className="h-3.5 w-3.5" />
                  {booking.paymentTransactionId}
                </p>
              )}
            </div>

            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl">
              <div className="flex items-center gap-3 mb-5">
                <Shield className="h-5 w-5 text-teal-300" />
                <p className="text-sm font-bold">This is your saved booking confirmation.</p>
              </div>
              <Link to="/dashboard" className="block w-full text-center bg-teal-500 hover:bg-teal-600 py-3 rounded-2xl font-bold transition-colors">
                Back to My Bookings
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BookingConfirmationPage;
