import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Plane, Building, Car, Calendar, Settings, LogOut, CreditCard, Download, CheckCircle, Loader2, XCircle } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ChatBot from '../components/common/Chatbot';
import api from '../utils/api';
import AirlineLogo from '../components/common/AirlineLogo';
import jsPDF from 'jspdf';
import { downloadFlightTicketPdf } from '../utils/flightTicketPdf';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'bookings' | 'profile' | 'settings'>('bookings');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState<Record<string, boolean>>({});
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const openBookingConfirmation = (bookingId: string) => {
    navigate(`/booking-confirmation/${bookingId}`);
  };

  // Safely format a date string without UTC→local timezone shift.
  // '2026-05-31' parsed by new Date() is UTC midnight which displays as May 30 in IST (UTC+5:30).
  const fmtDate = (value?: string) => {
    if (!value) return '—';
    const s = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value;
    return new Date(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatPaymentStatus = (status?: string) => {
    if (!status) return 'Paid';
    if (status === 'unpaid' || status === 'pending') return 'Unpaid';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatPaymentMethod = (method?: string) => {
    if (method === 'pay_at_property') return 'Pay at property';
    if (method === 'cash') return 'Cash';
    return method ? method.toUpperCase() : 'Card';
  };

  const paymentBadgeColor = (status?: string) => {
    if (status === 'unpaid' || status === 'pending') return 'bg-amber-50 text-amber-700 border-amber-100';
    if (status === 'paid') return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    if (status === 'refunded') return 'bg-blue-50 text-blue-700 border-blue-100';
    return 'bg-gray-50 text-gray-600 border-gray-100';
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This action is permanent.')) return;
    setCancellingId(bookingId);
    try {
      const { data } = await api.put(`/bookings/${bookingId}/cancel`, { reason: 'Cancelled from Web Dashboard' });
      if (data.success) {
        // Update user state for reward points
        const userRes = await api.get('/auth/me');
        setUser(userRes.data.user);

        // Update bookings list
        setBookings(prev => prev.map(b => (b._id === bookingId || b.id === bookingId) ? { ...b, status: 'cancelled', paymentStatus: 'refunded' } : b));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const downloadTicketPDF = (booking: any) => {
    const bookingId = booking._id || booking.id;
    setIsDownloading(prev => ({ ...prev, [bookingId]: true }));
    try {
      if (booking.type === 'flight' && booking.flight) {
        const reference = booking.reference || `FE-${String(bookingId).slice(-8).toUpperCase()}`;
        const passengerCount = Math.max(Number(booking.passengers) || 1, 1);
        const amount = booking.amount || Math.round((booking.totalAmount || 0) / 1.18);
        const taxes = booking.taxes || Math.max((booking.totalAmount || amount) - amount, 0);
        downloadFlightTicketPdf({
          bookingReference: reference,
          transactionId: booking.paymentTransactionId,
          issuedAt: booking.createdAt,
          status: booking.status || 'Confirmed',
          tripType: booking.returnDate ? 'Round trip' : 'One way',
          paymentMethod: booking.paymentMethod,
          paymentStatus: booking.paymentStatus,
          passengers: Array.from({ length: passengerCount }, (_, index) => ({
            name: index === 0 ? (booking.guestName || user?.name || 'Lead Passenger') : `Passenger ${index + 1}`,
            email: index === 0 ? (booking.guestEmail || user?.email) : undefined,
            outboundSeat: booking.outboundSeats?.[index] || booking.seats?.[index],
            returnSeat: booking.returnFlight ? (booking.returnSeats?.[index] || booking.seats?.[index + passengerCount]) : undefined,
          })),
          outbound: {
            ...booking.flight,
            date: booking.date,
            cabinClass: booking.cabinClass || 'Economy',
          },
          inbound: booking.returnFlight ? {
            ...booking.returnFlight,
            date: booking.returnDate,
            cabinClass: booking.returnCabinClass || booking.cabinClass || 'Economy',
          } : undefined,
          baseFare: amount,
          taxes,
          total: booking.totalAmount || amount + taxes,
        });
        return;
      }

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();
      const mx = 40; // margin x
      const cw = W - mx * 2; // content width
      let y = 0;

      const bookingRef = booking.reference || `FE-${bookingId.substring(bookingId.length - 8).toUpperCase()}`;
      const bookingDate = fmtDate(booking.date);
      
      const isHotel = booking.type === 'hotel';
      const isCab = booking.type === 'cab';
      const paymentStatusValue = formatPaymentStatus(booking.paymentStatus);
      const paymentMethodValue = formatPaymentMethod(booking.paymentMethod);

      // ─── HEADER BAR ───
      pdf.setFillColor(15, 23, 42); // slate-900
      pdf.rect(0, 0, W, 70, 'F');
      // Teal accent line
      pdf.setFillColor(20, 184, 166);
      pdf.rect(0, 70, W, 4, 'F');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(22);
      pdf.setTextColor(255, 255, 255);
      pdf.text('FlyEasy', mx, 35);
      pdf.setFontSize(10);
      pdf.setTextColor(148, 163, 184); // slate-400
      
      const docTitle = isHotel 
        ? 'Hotel Booking Confirmation / Stay Voucher' 
        : isCab 
          ? 'Cab Booking Confirmation / Ride Receipt' 
          : 'Electronic Ticket / Itinerary Receipt';
      pdf.text(docTitle, mx, 52);

      // Status badge
      pdf.setFillColor(20, 184, 166);
      pdf.roundedRect(W - mx - 90, 20, 90, 28, 4, 4, 'F');
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.text((booking.status || 'Confirmed').toUpperCase(), W - mx - 45, 38, { align: 'center' });

      y = 95;

      // ─── BOOKING INFO ROW ───
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(mx, y, cw, 50, 5, 5, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(mx, y, cw, 50, 5, 5, 'S');

      const infoLabels = [
        'Booking Reference', 
        isHotel ? 'Stay Date' : isCab ? 'Ride Date' : 'Travel Date', 
        'Status', 
        'Payment',
        'Booking Type'
      ];
      const infoValues = [
        bookingRef, 
        bookingDate, 
        booking.status ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1) : 'Confirmed', 
        paymentStatusValue,
        booking.type ? booking.type.charAt(0).toUpperCase() + booking.type.slice(1) : 'Flight'
      ];
      const infoX = [mx + 15, mx + 140, mx + 260, mx + 355, mx + 455];
      infoLabels.forEach((lbl, i) => {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(120, 120, 120);
        pdf.text(lbl.toUpperCase(), infoX[i], y + 18);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.setTextColor(30, 30, 30);
        pdf.text(infoValues[i], infoX[i], y + 34);
      });

      y += 65;

      // ─── TRIP DETAILS ───
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(30, 30, 30);
      pdf.text(isHotel ? 'Accommodation Details' : isCab ? 'Ride Details' : 'Itinerary Details', mx, y);
      y += 15;

      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(mx, y, cw, 100, 5, 5, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(mx, y, cw, 100, 5, 5, 'S');

      // Title & Subtitle Info inside PDF
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.setTextColor(15, 23, 42);
      pdf.text(booking.title || 'Trip Details', mx + 15, y + 25);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(100, 100, 100);
      pdf.text(booking.subtitle || '', mx + 15, y + 42);

      if (booking.type === 'flight' && booking.flight) {
        const flight = booking.flight;
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.setTextColor(30, 30, 30);
        pdf.text(`${flight.fromCode || flight.from} [${flight.departureTime || ''}]  →  ${flight.toCode || flight.to} [${flight.arrivalTime || ''}]`, mx + 15, y + 65);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        pdf.text(`Duration: ${flight.duration || '—'} · ${flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop`}`, mx + 15, y + 80);
      } else {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(80, 80, 80);
        pdf.text(isHotel ? `Check-in Date: ${bookingDate}` : `Scheduled Date: ${bookingDate}`, mx + 15, y + 65);
        if (booking.returnDate) {
          const retDate = fmtDate(booking.returnDate);
          pdf.text(isHotel ? `Check-out Date: ${retDate}` : `Return/Drop Date: ${retDate}`, mx + 15, y + 80);
        }
      }

      y += 115;

      // ─── PASSENGER DETAILS ───
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(30, 30, 30);
      pdf.text(isHotel ? 'Guest Details' : isCab ? 'Rider Details' : 'Passenger / Guest Details', mx, y);
      y += 15;

      // Table header
      pdf.setFillColor(241, 245, 249);
      pdf.rect(mx, y, cw, 20, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.line(mx, y + 20, mx + cw, y + 20);
      
      const paxHeaders = [
        '#', 
        isHotel ? 'Guest Name' : 'Passenger Name', 
        'Contact Info', 
        isHotel ? 'Room Preference' : isCab ? 'Ride Preference' : 'Seats / Preference'
      ];
      const paxColX = [mx + 10, mx + 35, mx + 200, mx + 380];
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdf.setTextColor(100, 100, 100);
      paxHeaders.forEach((h, i) => { pdf.text(h.toUpperCase(), paxColX[i], y + 13); });
      y += 20;

      // Guest info row
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(50, 50, 50);
      pdf.text('1', paxColX[0], y + 15);
      pdf.text(booking.guestName || user?.name || 'Lead Guest', paxColX[1], y + 15);
      pdf.text(booking.guestEmail || user?.email || '—', paxColX[2], y + 15);
      pdf.text(booking.seats && booking.seats.length > 0 ? booking.seats.join(', ') : (booking.seatPreference || '—'), paxColX[3], y + 15);
      y += 30;

      // ─── FARE BREAKDOWN ───
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(30, 30, 30);
      pdf.text('Fare Summary', mx, y);
      y += 12;

      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(mx, y, cw, 100, 5, 5, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(mx, y, cw, 100, 5, 5, 'S');

      const amountVal = booking.amount || Math.round((booking.totalAmount || 0) / 1.18);
      const taxesVal = booking.taxes || (booking.totalAmount - amountVal) || 0;
      const totalVal = booking.totalAmount || booking.amount || 0;

      const fareRows: [string, string][] = [
        ['Base Price', `₹${amountVal.toLocaleString('en-IN')}`],
        ['Taxes & Fees (18% GST)', `₹${taxesVal.toLocaleString('en-IN')}`],
        ['Payment', `${paymentStatusValue} - ${paymentMethodValue}`],
      ];
      let fy = y + 18;
      fareRows.forEach(([label, val]) => {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(80, 80, 80);
        pdf.text(label, mx + 15, fy);
        pdf.text(val, mx + cw - 15, fy, { align: 'right' });
        fy += 18;
      });

      // Total line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(mx + 10, fy, mx + cw - 10, fy);
      fy += 16;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.setTextColor(15, 23, 42);
      pdf.text(paymentStatusValue === 'Unpaid' ? 'Amount Due' : 'Total Amount Paid', mx + 15, fy);
      pdf.setFontSize(14);
      pdf.setTextColor(20, 184, 166);
      pdf.text(`₹${totalVal.toLocaleString('en-IN')}`, mx + cw - 15, fy, { align: 'right' });

      y += 115;

      // ─── TERMS ───
      pdf.setDrawColor(230, 230, 230);
      pdf.line(mx, y, mx + cw, y);
      y += 14;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.5);
      pdf.setTextColor(150, 150, 150);
      const terms = [
        'This is an official computer-generated electronic confirmation receipt and does not require a physical signature.',
        'Please carry a valid government-issued photo ID for airport check-in, hotel registration or driver verification.',
        'Check-in rules are subject to the policies of the specific airline, hotel, or cab operator.',
        'Support email: aniruddha0305@gmail.com · Helpline: +91 8120079752',
      ];
      terms.forEach((t) => { pdf.text(`• ${t}`, mx, y); y += 10; });

      // ─── FOOTER ───
      y = H - 30;
      pdf.setFillColor(248, 250, 252);
      pdf.rect(0, H - 40, W, 40, 'F');
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Generated by FlyEasy — www.flyeasy.in — Premium Travel Simplified.', W / 2, y, { align: 'center' });

      const fileName = isHotel 
        ? `FlyEasy_StayVoucher_${bookingRef}.pdf` 
        : isCab 
          ? `FlyEasy_CabReceipt_${bookingRef}.pdf` 
          : `FlyEasy_ETicket_${bookingRef}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setIsDownloading(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [userRes, bookingsRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/bookings')
        ]);
        setUser(userRes.data.user);

        // Client-side fallback: mark past confirmed bookings as completed
        const now = new Date();
        const processed = (bookingsRes.data.data || []).map((b: any) => {
          if (b.status === 'confirmed') {
            const endDate = new Date(b.returnDate || b.date);
            if (endDate < now) return { ...b, status: 'completed' };
          }
          return b;
        });
        setBookings(processed);
      } catch (err) {
        console.error('Failed to load dashboard', err);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBookings = filterStatus === 'all' ? bookings : bookings.filter(b => b.status === filterStatus);

  const statusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
    }
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'flight': return <Plane className="h-4 w-4" />;
      case 'hotel': return <Building className="h-4 w-4" />;
      case 'cab': return <Car className="h-4 w-4" />;
    }
  };

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: 'from-blue-500 to-indigo-600' },
    { label: 'Active Trips', value: bookings.filter(b => b.status === 'confirmed').length, icon: Plane, color: 'from-teal-500 to-cyan-600' },
    { label: 'Reward Points', value: (user?.rewardPoints || 0).toLocaleString(), icon: CreditCard, color: 'from-purple-500 to-pink-600' },
    { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
  ];

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center flex-col">
        <Loader2 className="h-12 w-12 text-teal-500 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white pt-24 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-2xl object-cover shadow-xl border-2 border-teal-400" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="text-center md:text-left">
              <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {user.name}! 👋</h1>
              <p className="text-gray-400 mt-1">{user.email}</p>
              <div className="flex items-center gap-3 mt-2 justify-center md:justify-start">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold border border-amber-500/30">{user.tier} Member</span>
                <span className="text-sm text-gray-400">Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${s.color} flex items-center justify-center`}>
                  <s.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Nav */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden sticky top-20">
              {[
                { id: 'bookings' as const, label: 'My Bookings', icon: Calendar },
                { id: 'profile' as const, label: 'Profile', icon: User },
                { id: 'settings' as const, label: 'Settings', icon: Settings },
              ].map(item => (
                <button key={item.id} onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-5 py-4 text-left text-sm font-medium transition-all ${
                    activeTab === item.id
                      ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-500'
                      : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'
                  }`}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-5 py-4 text-left text-sm font-medium text-red-500 hover:bg-red-50 border-l-4 border-transparent transition-all">
                <LogOut className="h-4 w-4" /> Log Out
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <h2 className="text-xl font-bold text-gray-900">My Bookings</h2>
                  <div className="flex gap-2 overflow-x-auto">
                    {['all', 'confirmed', 'completed', 'cancelled'].map(s => (
                      <button key={s} onClick={() => setFilterStatus(s)}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-all ${
                          filterStatus === s ? 'bg-teal-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredBookings.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center shadow-md">
                    <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No bookings found</h3>
                    <p className="text-gray-500 mb-4">Start exploring and book your next adventure!</p>
                    <Link to="/flights" className="inline-block bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-2.5 rounded-xl font-semibold hover:scale-105 transition-transform">
                      Explore Flights
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredBookings.map(booking => {
                      const bookingId = booking._id || booking.id;
                      const primaryAirline = booking.subtitle?.split('·')[0]?.split('+')[0]?.trim() || 'IndiGo';
                      const formattedPrice = (booking.totalAmount || booking.amount || 0).toLocaleString('en-IN');
                      
                      return (
                        <div
                          key={bookingId}
                          role="button"
                          tabIndex={0}
                          onClick={() => openBookingConfirmation(bookingId)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              openBookingConfirmation(bookingId);
                            }
                          }}
                          className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg hover:border-teal-100 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-start gap-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 ${
                                booking.type === 'flight' ? 'bg-white p-1 shadow-sm border border-gray-100' : 
                                `bg-gradient-to-r text-white shadow-sm ${
                                  booking.type === 'hotel' ? 'from-emerald-500 to-teal-600' :
                                  'from-amber-500 to-orange-600'
                                }`
                              }`}>
                                {booking.type === 'flight' ? (
                                  <AirlineLogo airline={primaryAirline} />
                                ) : (
                                  typeIcon(booking.type)
                                )}
                              </div>
                              <div>
                                <h3 className="font-bold text-gray-900 text-base md:text-lg flex items-center gap-2 flex-wrap">
                                  {booking.title}
                                </h3>
                                <p className="text-sm text-gray-500 mt-0.5">{booking.subtitle}</p>
                                
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2">
                                  <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5 text-teal-500" />
                                    {fmtDate(booking.date)}
                                    {booking.returnDate && ` - ${fmtDate(booking.returnDate)}`}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    Ref: <span className="font-mono font-semibold text-gray-600">{booking.reference}</span>
                                  </span>
                                </div>

                                {booking.seats && booking.seats.length > 0 && (
                                  <div className="flex items-center gap-1.5 mt-2.5">
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Seats:</span>
                                    {booking.seats.map((seat: string) => (
                                      <span key={seat} className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded-md border border-teal-100">
                                        {seat}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center md:items-end justify-between md:justify-start md:flex-col gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                              <div className="text-left md:text-right">
                                <p className="text-xl font-black text-gray-900">{booking.currency || '₹'}{formattedPrice}</p>
                                <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize mt-1 ${statusColor(booking.status)}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    booking.status === 'confirmed' ? 'bg-green-500' :
                                    booking.status === 'pending' ? 'bg-yellow-500' :
                                    booking.status === 'cancelled' ? 'bg-red-500' :
                                    'bg-blue-500'
                                  }`} />
                                  {booking.status}
                                </span>
                                <span className={`ml-2 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border mt-1 ${paymentBadgeColor(booking.paymentStatus)}`}>
                                  {formatPaymentStatus(booking.paymentStatus)}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    downloadTicketPDF(booking);
                                  }}
                                  disabled={isDownloading[bookingId]}
                                  className="flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:text-white bg-teal-50 hover:bg-teal-600 disabled:opacity-50 px-3.5 py-2 rounded-xl transition-all border border-teal-100 hover:border-teal-600 shadow-sm"
                                  title={`Download ${booking.type === 'flight' ? 'Ticket' : booking.type === 'hotel' ? 'Voucher' : 'Receipt'} PDF`}
                                >
                                  {isDownloading[bookingId] ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Download className="h-3.5 w-3.5" />
                                  )}
                                  <span>{booking.type === 'flight' ? 'Ticket' : booking.type === 'hotel' ? 'Voucher' : 'Receipt'}</span>
                                </button>
                                
                                {['confirmed', 'pending'].includes(booking.status) && (
                                  <button
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleCancelBooking(bookingId);
                                    }}
                                    disabled={cancellingId === bookingId}
                                    className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-white bg-red-50 hover:bg-red-600 disabled:opacity-50 px-3.5 py-2 rounded-xl transition-all border border-red-100 hover:border-red-600 shadow-sm"
                                    title="Cancel Booking"
                                  >
                                    {cancellingId === bookingId ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <XCircle className="h-3.5 w-3.5" />
                                    )}
                                    <span>Cancel</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                    <input type="text" defaultValue={user.name} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                    <input type="email" defaultValue={user.email} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                    <input type="tel" defaultValue={user.phone} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Member Since</label>
                    <input type="text" defaultValue={new Date(user.createdAt).toLocaleDateString()} disabled className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500" />
                  </div>
                </div>
                <button className="mt-6 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform shadow-lg">
                  Save Changes
                </button>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Settings</h2>
                <div className="space-y-6">
                  {[
                    { label: 'Email Notifications', desc: 'Receive booking confirmations and deals', defaultChecked: true },
                    { label: 'SMS Alerts', desc: 'Get flight status updates via SMS', defaultChecked: true },
                    { label: 'Marketing Emails', desc: 'Stay updated with travel deals and offers', defaultChecked: false },
                    { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security', defaultChecked: false },
                  ].map((setting, i) => (
                    <div key={i} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                      <div>
                        <p className="font-semibold text-gray-900">{setting.label}</p>
                        <p className="text-sm text-gray-500">{setting.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" defaultChecked={setting.defaultChecked} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default DashboardPage;
