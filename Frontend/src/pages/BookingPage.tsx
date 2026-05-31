import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Plane, Building, Car, CreditCard, User, Mail, Phone, CheckCircle, ArrowLeft, Loader2, AlertCircle,
  Star, MapPin, Clock, Shield, Info, Users, ArrowRight, Check, Search, Globe, ChevronDown, ListCheck,
  Sparkles, CigaretteOff, Calendar, Download, Printer, Award, Heart, Briefcase, Compass
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import SeatSelection from '../components/booking/SeatSelection';
import api from '../utils/api';
import AirlineLogo from '../components/common/AirlineLogo';
import jsPDF from 'jspdf';
import { downloadFlightTicketPdf } from '../utils/flightTicketPdf';

interface SeatInfo {
  id: string;
  row: number;
  col: string;
  category: any;
  price: number;
  label: string;
  isUpgrade: boolean;
  isDowngrade?: boolean;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RoomTypeInfo {
  name: string;
  guests: number;
  beds: string;
  size: number;
  basePrice: number;
  features: string[];
  freeCancellation: boolean;
  noPrepayment: boolean;
  discount: number;
}

const generateRoomTypes = (roomTypes: string[], pricePerNight: number): RoomTypeInfo[] => {
  const defaults: Record<string, Partial<RoomTypeInfo>> = {
    'Standard': { guests: 2, beds: '1 double bed', size: 22, basePrice: 0.85, features: ['Air conditioning', 'Free WiFi', 'TV', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 0 },
    'Superior': { guests: 2, beds: '1 king bed', size: 28, basePrice: 1.0, features: ['Air conditioning', 'Free WiFi', 'Mini bar', 'City view', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Deluxe': { guests: 2, beds: '1 king bed', size: 32, basePrice: 1.15, features: ['Air conditioning', 'Free WiFi', 'Mini bar', 'Bathrobe', 'City view', 'Private bathroom', 'Balcony'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Premier Room': { guests: 2, beds: '1 king bed', size: 35, basePrice: 1.2, features: ['Air conditioning', 'Free WiFi', 'Lounge access', 'Mini bar', 'Premium toiletries', 'Balcony'], freeCancellation: true, noPrepayment: false, discount: 12 },
    'Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 48, basePrice: 1.6, features: ['Living area', 'Air conditioning', 'Free WiFi', 'Mini bar', 'Bathrobe', 'Panoramic view', 'Butler service'], freeCancellation: true, noPrepayment: true, discount: 20 },
    'Royal Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 65, basePrice: 2.2, features: ['Private lounge', 'Air conditioning', 'Free WiFi', 'Jacuzzi', 'Butler service', 'Dining area'], freeCancellation: false, noPrepayment: false, discount: 25 },
    'Luxury Suite': { guests: 3, beds: '1 king bed + living area', size: 55, basePrice: 1.8, features: ['Living area', 'Air conditioning', 'Free WiFi', 'Premium minibar', 'Bathrobe', 'City view'], freeCancellation: true, noPrepayment: true, discount: 18 },
    'Presidential Suite': { guests: 4, beds: '2 king beds + living area', size: 90, basePrice: 3.0, features: ['Multiple rooms', 'Private dining', 'Jacuzzi', 'Butler service', 'Panoramic view', 'Study'], freeCancellation: false, noPrepayment: false, discount: 30 },
    'Business Class': { guests: 2, beds: '1 king bed', size: 30, basePrice: 1.1, features: ['Work desk', 'Air conditioning', 'Free WiFi', 'Lounge access', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Dorm Bed': { guests: 1, beds: '1 bunk bed', size: 8, basePrice: 0.5, features: ['Shared bathroom', 'Free WiFi', 'Locker'], freeCancellation: true, noPrepayment: true, discount: 0 },
    'Private Room': { guests: 2, beds: '1 double bed', size: 14, basePrice: 0.8, features: ['Private bathroom', 'Free WiFi', 'Fan'], freeCancellation: true, noPrepayment: true, discount: 5 },
    'Garden Villa': { guests: 2, beds: '1 king bed', size: 45, basePrice: 1.5, features: ['Private garden', 'Air conditioning', 'Free WiFi', 'Outdoor shower', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Beach Villa': { guests: 2, beds: '1 king bed', size: 50, basePrice: 2.0, features: ['Beach access', 'Private pool', 'Air conditioning', 'Free WiFi', 'Butler service'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Wonderful Room': { guests: 2, beds: '1 king bed', size: 38, basePrice: 1.3, features: ['Air conditioning', 'Free WiFi', 'Music system', 'Mini bar', 'Rain shower'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Fabulous Suite': { guests: 3, beds: '1 king bed + daybed', size: 55, basePrice: 1.9, features: ['Private pool', 'Air conditioning', 'Free WiFi', 'Butler service', 'Terrace'], freeCancellation: true, noPrepayment: false, discount: 20 },
    'Tower Exclusive': { guests: 2, beds: '1 king bed', size: 33, basePrice: 1.15, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Cocktail hour', 'City view'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'ITC One Suite': { guests: 3, beds: '1 king bed + sofa', size: 52, basePrice: 1.7, features: ['Butler service', 'Private check-in', 'Air conditioning', 'Free WiFi', 'Lounge'], freeCancellation: true, noPrepayment: true, discount: 18 },
    'Royal Club': { guests: 2, beds: '1 king bed', size: 36, basePrice: 1.3, features: ['Club access', 'Air conditioning', 'Free WiFi', 'Evening cocktails', 'Express check-out'], freeCancellation: true, noPrepayment: true, discount: 14 },
    'Heritage Room': { guests: 2, beds: '1 four-poster bed', size: 30, basePrice: 1.1, features: ['Heritage décor', 'Air conditioning', 'Free WiFi', 'Antique furnishings'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Heritage Suite': { guests: 3, beds: '1 king bed + sitting area', size: 50, basePrice: 1.6, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Garden view'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Palace Room': { guests: 2, beds: '1 king bed', size: 40, basePrice: 1.4, features: ['Palace décor', 'Air conditioning', 'Free WiFi', 'Heritage views', 'Marble bathroom'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Nizam Suite': { guests: 3, beds: '1 four-poster king bed', size: 70, basePrice: 2.5, features: ['Antique furnishings', 'Private dining', 'Butler', 'Heritage art', 'Jacuzzi'], freeCancellation: false, noPrepayment: false, discount: 28 },
    'Historical Suite': { guests: 3, beds: '1 king bed + sitting room', size: 60, basePrice: 2.0, features: ['Museum-quality art', 'Private garden', 'Butler', 'Heritage walk', 'Marble bathroom'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Fairmont Room': { guests: 2, beds: '1 king bed', size: 33, basePrice: 1.1, features: ['Courtyard view', 'Air conditioning', 'Free WiFi', 'Rain shower', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Signature Suite': { guests: 3, beds: '1 king bed + living room', size: 55, basePrice: 1.8, features: ['Private lounge', 'Courtyard view', 'Butler', 'Air conditioning', 'Premium amenities'], freeCancellation: true, noPrepayment: false, discount: 18 },
    'Premium Suite': { guests: 3, beds: '1 king bed + sofa bed', size: 50, basePrice: 1.5, features: ['Living area', 'Air conditioning', 'Free WiFi', 'City view', 'Bathrobes'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Ocean Room': { guests: 2, beds: '1 king bed', size: 35, basePrice: 1.2, features: ['Ocean view', 'Air conditioning', 'Free WiFi', 'Balcony', 'Mini bar'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Underwater Suite': { guests: 2, beds: '1 king bed', size: 48, basePrice: 4.0, features: ['Underwater views', 'Air conditioning', 'Free WiFi', 'Butler service', 'Private dining'], freeCancellation: false, noPrepayment: false, discount: 35 },
    'Deluxe King': { guests: 2, beds: '1 king bed', size: 30, basePrice: 1.1, features: ['City view', 'Air conditioning', 'Free WiFi', 'Mini bar', 'Private bathroom'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'River View Suite': { guests: 3, beds: '1 king bed + sofa', size: 50, basePrice: 1.7, features: ['Thames view', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler service'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Superior King': { guests: 2, beds: '1 king bed', size: 28, basePrice: 1.0, features: ['Air conditioning', 'Free WiFi', 'Sitting area', 'Private bathroom', 'Afternoon tea'], freeCancellation: true, noPrepayment: true, discount: 8 },
    'Piccadilly Suite': { guests: 3, beds: '1 king bed + day bed', size: 55, basePrice: 2.0, features: ['Park view', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler', 'Grand décor'], freeCancellation: false, noPrepayment: false, discount: 22 },
    'Towers Club': { guests: 2, beds: '1 king bed', size: 34, basePrice: 1.2, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Evening cocktails', 'Express check-in'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Grand Chola Suite': { guests: 3, beds: '1 king bed + sitting area', size: 65, basePrice: 2.2, features: ['Chola-inspired décor', 'Private dining', 'Butler', 'Jacuzzi', 'Panoramic view'], freeCancellation: false, noPrepayment: false, discount: 25 },
    'Connemara Suite': { guests: 3, beds: '1 king bed + sitting area', size: 50, basePrice: 1.6, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Garden view'], freeCancellation: true, noPrepayment: true, discount: 15 },
    'Executive Club': { guests: 2, beds: '1 king bed', size: 32, basePrice: 1.15, features: ['Club lounge', 'Air conditioning', 'Free WiFi', 'Work desk', 'Express laundry'], freeCancellation: true, noPrepayment: true, discount: 10 },
    'Sonar Suite': { guests: 3, beds: '1 king bed + sofa', size: 50, basePrice: 1.6, features: ['Garden view', 'Living area', 'Air conditioning', 'Free WiFi', 'Spa access'], freeCancellation: true, noPrepayment: true, discount: 16 },
    'Kohinoor Suite': { guests: 3, beds: '1 king bed + sofa', size: 55, basePrice: 1.8, features: ['Heritage décor', 'Living area', 'Air conditioning', 'Free WiFi', 'Butler', 'City view'], freeCancellation: true, noPrepayment: false, discount: 20 },
    'Executive Suite': { guests: 2, beds: '1 king bed', size: 40, basePrice: 1.3, features: ['Work desk', 'Lounge access', 'Air conditioning', 'Free WiFi', 'Mini bar', 'City view'], freeCancellation: true, noPrepayment: true, discount: 12 },
    'Superior Room': { guests: 2, beds: '1 queen bed', size: 26, basePrice: 0.95, features: ['Air conditioning', 'Free WiFi', 'TV', 'Private bathroom', 'Work desk'], freeCancellation: true, noPrepayment: true, discount: 5 },
    'Deluxe Suite': { guests: 3, beds: '1 king bed + living area', size: 60, basePrice: 3.5, features: ['Duplex layout', 'Private pool', 'Air conditioning', 'Butler', 'Panoramic views'], freeCancellation: false, noPrepayment: false, discount: 30 },
  };

  return roomTypes.map(rt => {
    const d = defaults[rt] || {};
    const price = Math.round(pricePerNight * (d.basePrice || 1.0));
    return {
      name: rt,
      guests: d.guests || 2,
      beds: d.beds || '1 double bed',
      size: d.size || 25,
      basePrice: price,
      features: d.features || ['Air conditioning', 'Free WiFi', 'Private bathroom'],
      freeCancellation: d.freeCancellation !== false,
      noPrepayment: d.noPrepayment !== false,
      discount: d.discount || 0,
    };
  });
};

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-checkout-script')) {
      resolve(true); return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const stateData = location.state || {}; // Injected heavily from FlightsPage round-trips!

  // Contextual Data
  const legacyType = searchParams.get('type');
  const type = legacyType || (stateData.tripType ? 'flight' : 'flight');
  const id = searchParams.get('id') || '';
  const cabFare = searchParams.get('fare');
  const cabPickup = searchParams.get('pickup') || '';
  const cabDropoff = searchParams.get('dropoff') || '';
  const cabDistance = searchParams.get('distance') || '';

  const hotelRoomParam = searchParams.get('room') || 'Standard Room';
  const hotelPriceParam = searchParams.get('price');
  const hotelQtyParam = searchParams.get('qty') || '1';
  const hotelNightsParam = searchParams.get('nights') || '1';

  const isRoundTrip = stateData.tripType === 'roundTrip';
  const passengers = Number(stateData.passengers) || 1;
  const cabinClass = (searchParams.get('cabinClass') || stateData.outboundClass || 'economy') as 'economy' | 'premium' | 'business' | 'first';
  const returnCabinClass = (stateData.returnClass || 'economy') as 'economy' | 'premium' | 'business' | 'first';

  const cabinLabels: Record<string, string> = { economy: 'Economy', premium: 'Premium Economy', business: 'Business', first: 'First Class' };

  // State Management
  const totalSteps = type === 'flight' ? (isRoundTrip ? 4 : 3) : type === 'hotel' ? 2 : 1;
  const [step, setStep] = useState(1);
  const [passengersData, setPassengersData] = useState<{ firstName: string, lastName: string, email?: string, phone?: string }[]>(() => {
    return Array.from({ length: passengers }).map((_, i) => i === 0 ? { firstName: '', lastName: '', email: '', phone: '' } : { firstName: '', lastName: '' });
  });

  // Hotel specific details
  const [isWorkTrip, setIsWorkTrip] = useState<boolean | null>(null);
  const [paperless, setPaperless] = useState(true);
  const [isMainGuest, setIsMainGuest] = useState(true);
  const [guestFullName, setGuestFullName] = useState('');
  const [guestMobileNo, setGuestMobileNo] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyGstNo, setCompanyGstNo] = useState('');
  const [country, setCountry] = useState('India');
  const [specialRequests, setSpecialRequests] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [showInvoiceDetails, setShowInvoiceDetails] = useState(false);

  // Room type selection
  const [availableRooms, setAvailableRooms] = useState<RoomTypeInfo[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomTypeInfo | null>(null);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<any>(null);
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUser(user);

        // Auto-fill lead passenger details if step is 1 and fields are empty
        setPassengersData(prev => {
          const updated = [...prev];
          if (updated[0]) {
            const nameParts = user.name?.split(' ') || ['', ''];
            updated[0] = {
              ...updated[0],
              firstName: updated[0].firstName || nameParts[0] || '',
              lastName: updated[0].lastName || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''),
              email: updated[0].email || user.email || '',
              phone: updated[0].phone || user.phone || ''
            };
          }
          return updated;
        });
      } catch (e) { console.error('Auth parse error', e); }
    }
  }, []);

  // Post-payment Booking Status
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'processing' | 'success' | 'server_error'>('idle');
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  // PDF Ticket Logic
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadLegacyTicketPDF = () => {
    setIsDownloading(true);
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();
      const mx = 40; // margin x
      const cw = W - mx * 2; // content width
      let y = 0;

      const bookingRef = paymentId ? paymentId.substring(0, 20) : `FE-${Date.now().toString(36).toUpperCase()}`;
      const bookingDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
      pdf.text('Electronic Ticket / Itinerary Receipt', mx, 52);

      // Status badge
      pdf.setFillColor(20, 184, 166);
      pdf.roundedRect(W - mx - 90, 20, 90, 28, 4, 4, 'F');
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CONFIRMED', W - mx - 45, 38, { align: 'center' });

      y = 95;

      // ─── BOOKING INFO ROW ───
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(mx, y, cw, 50, 5, 5, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(mx, y, cw, 50, 5, 5, 'S');

      const infoLabels = ['Booking Reference', 'Issue Date', 'Status', 'Trip Type'];
      const infoValues = [bookingRef, bookingDate, 'Confirmed', isRoundTrip ? 'Round Trip' : 'One Way'];
      const infoX = [mx + 15, mx + 155, mx + 310, mx + 410];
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

      // ─── PASSENGER DETAILS ───
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(30, 30, 30);
      pdf.text('Passenger Details', mx, y);
      y += 15;

      // Table header
      pdf.setFillColor(241, 245, 249);
      pdf.rect(mx, y, cw, 20, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.line(mx, y + 20, mx + cw, y + 20);
      const paxHeaders = ['#', 'Passenger Name', 'Seat (Outbound)', isRoundTrip ? 'Seat (Return)' : '', 'Class'];
      const paxColX = [mx + 10, mx + 35, mx + 280, mx + 380, mx + 460];
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdf.setTextColor(100, 100, 100);
      paxHeaders.forEach((h, i) => { if (h) pdf.text(h.toUpperCase(), paxColX[i], y + 13); });
      y += 20;

      // Table rows
      passengersData.forEach((pax, i) => {
        const rowH = 22;
        if (i % 2 === 0) { pdf.setFillColor(255, 255, 255); } else { pdf.setFillColor(249, 250, 251); }
        pdf.rect(mx, y, cw, rowH, 'F');
        pdf.setDrawColor(240, 240, 240);
        pdf.line(mx, y + rowH, mx + cw, y + rowH);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(60, 60, 60);
        pdf.text(`${i + 1}`, paxColX[0], y + 14);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${pax.firstName} ${pax.lastName}`.toUpperCase(), paxColX[1], y + 14);
        pdf.setFont('helvetica', 'normal');
        pdf.text(selectedSeats[i]?.id || '—', paxColX[2], y + 14);
        if (isRoundTrip) pdf.text(selectedReturnSeats[i]?.id || '—', paxColX[3], y + 14);
        pdf.text(capFirst(cabinClass), paxColX[4], y + 14);
        y += rowH;
      });

      y += 20;

      // ─── FLIGHT ITINERARY ───
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(30, 30, 30);
      pdf.text('Flight Itinerary', mx, y);
      y += 12;

      const drawFlightCard = (flight: any, date: string, cabin: string, label: string, color: number[]) => {
        const cardH = 85;
        // Card background
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(mx, y, cw, cardH, 5, 5, 'F');
        pdf.setDrawColor(226, 232, 240);
        pdf.roundedRect(mx, y, cw, cardH, 5, 5, 'S');

        // Color accent left border
        pdf.setFillColor(color[0], color[1], color[2]);
        pdf.rect(mx, y, 4, cardH, 'F');

        // Label badge
        pdf.setFillColor(color[0], color[1], color[2]);
        pdf.roundedRect(mx + 15, y + 8, 65, 16, 3, 3, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);
        pdf.text(label.toUpperCase(), mx + 47, y + 19, { align: 'center' });

        // Airline + Flight Number
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(60, 60, 60);
        pdf.text(`${flight?.airline || 'Airline'} • ${flight?.flightNumber || ''}`, mx + 90, y + 19);

        // Date
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        pdf.text(`Date: ${date}`, mx + cw - 15, y + 19, { align: 'right' });

        // Departure
        const depX = mx + 25;
        const arrX = mx + cw - 120;
        const midX = (depX + arrX) / 2;

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(22);
        pdf.setTextColor(30, 30, 30);
        pdf.text(flight?.departureTime || '', depX, y + 50);
        pdf.setFontSize(18);
        pdf.text(flight?.fromCode || '???', depX, y + 68);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(120, 120, 120);
        pdf.text((flight?.from || '').substring(0, 25), depX, y + 78);

        // Arrow + Duration
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.8);
        pdf.line(depX + 100, y + 55, arrX - 20, y + 55);
        pdf.setFillColor(color[0], color[1], color[2]);
        pdf.triangle(arrX - 20, y + 55, arrX - 28, y + 51, arrX - 28, y + 59, 'F');
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(120, 120, 120);
        const durText = `${flight?.duration || ''} • ${flight?.stops > 0 ? `${flight.stops} Stop` : 'Direct'}`;
        pdf.text(durText, midX, y + 48, { align: 'center' });
        pdf.setFontSize(7);
        pdf.setTextColor(color[0], color[1], color[2]);
        pdf.setFont('helvetica', 'bold');
        pdf.text(capFirst(cabin), midX, y + 68, { align: 'center' });

        // Arrival
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(22);
        pdf.setTextColor(30, 30, 30);
        pdf.text(flight?.arrivalTime || '', arrX, y + 50);
        pdf.setFontSize(18);
        pdf.text(flight?.toCode || '???', arrX, y + 68);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(120, 120, 120);
        pdf.text((flight?.to || '').substring(0, 25), arrX, y + 78);

        y += cardH + 10;
      };

      if (outboundFlight) drawFlightCard(outboundFlight, stateData.date || 'TBD', cabinClass, 'Outbound', [20, 184, 166]);
      if (isRoundTrip && returnFlight) drawFlightCard(returnFlight, stateData.returnDate || 'TBD', returnCabinClass, 'Return', [245, 158, 11]);

      y += 10;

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

      const fareRows: [string, string][] = [
        [`Base Fare (${passengers} passenger${passengers > 1 ? 's' : ''})`, `₹${baseFare.toLocaleString('en-IN')}`],
        ['Seat Surcharge', `₹${seatSurcharge.toLocaleString('en-IN')}`],
        ['Taxes & Fees (18% GST)', `₹${taxes.toLocaleString('en-IN')}`],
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
      pdf.text('Total Amount Paid', mx + 15, fy);
      pdf.setFontSize(14);
      pdf.setTextColor(20, 184, 166);
      pdf.text(`₹${total.toLocaleString('en-IN')}`, mx + cw - 15, fy, { align: 'right' });

      y += 115;

      // ─── CONTACT INFO ───
      if (passengersData[0]?.email || passengersData[0]?.phone) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        const contactStr = [passengersData[0].email, passengersData[0].phone].filter(Boolean).join(' • ');
        pdf.text(`Contact: ${contactStr}`, mx, y);
        y += 14;
      }

      // ─── TERMS ───
      pdf.setDrawColor(230, 230, 230);
      pdf.line(mx, y, mx + cw, y);
      y += 14;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.5);
      pdf.setTextColor(150, 150, 150);
      const terms = [
        'This is a computer-generated electronic ticket and does not require a signature.',
        'Please carry a valid government-issued photo ID for airport check-in.',
        'Check-in opens 48 hours before departure. Web check-in is available on the airline website.',
        'Baggage allowance and cancellation policy are subject to fare rules of the booked class.',
      ];
      terms.forEach((t) => { pdf.text(`• ${t}`, mx, y); y += 10; });

      // ─── FOOTER ───
      y = H - 30;
      pdf.setFillColor(248, 250, 252);
      pdf.rect(0, H - 40, W, 40, 'F');
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Generated by FlyEasy — www.flyeasy.in — This is your official electronic ticket receipt.', W / 2, y, { align: 'center' });

      pdf.save(`FlyEasy_ETicket_${bookingRef}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadTicketPDF = () => {
    setIsDownloading(true);
    try {
      const bookingReference = confirmedBooking?.reference || `FE-${(confirmedBooking?._id || paymentId || 'PENDING').slice(-8).toUpperCase()}`;
      downloadFlightTicketPdf({
        bookingReference,
        transactionId: paymentId,
        issuedAt: confirmedBooking?.createdAt || new Date(),
        status: confirmedBooking?.status || 'Confirmed',
        tripType: isRoundTrip ? 'Round trip' : 'One way',
        paymentMethod: selectedPaymentMethod,
        paymentStatus: confirmedBooking?.paymentStatus || 'Paid',
        passengers: passengersData.map((passenger, index) => ({
          name: `${passenger.firstName} ${passenger.lastName}`,
          email: passenger.email,
          phone: passenger.phone,
          outboundSeat: selectedSeats[index]?.id,
          returnSeat: selectedReturnSeats[index]?.id,
        })),
        outbound: {
          ...outboundFlight,
          date: stateData.date || outboundFlight?.departureDate || outboundFlight?.date,
          cabinClass: cabinLabels[cabinClass] || cabinClass,
        },
        inbound: isRoundTrip && returnFlight ? {
          ...returnFlight,
          date: stateData.returnDate || returnFlight?.departureDate || returnFlight?.date,
          cabinClass: cabinLabels[returnCabinClass] || returnCabinClass,
        } : undefined,
        baseFare,
        seatSurcharge,
        taxes,
        total,
      });
    } catch (err) {
      console.error('Failed to generate e-ticket PDF', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePassengerChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = [...passengersData];
    updated[index] = { ...updated[index], [e.target.name]: e.target.value };
    setPassengersData(updated);
  };

  // Find item: first check router state, then try API
  const [apiItem, setApiItem] = useState<any>(null);
  const [loadingItem, setLoadingItem] = useState(false);

  useEffect(() => {
    if (stateData.outboundFlight || !id) return; // already have data from router state
    const fetchItem = async () => {
      setLoadingItem(true);
      try {
        if (type === 'flight') {
          const { data } = await api.get(`/flights/${id}`);
          if (data.success) setApiItem(data.data);
        } else if (type === 'hotel') {
          const { data } = await api.get(`/hotels/${id}`);
          if (data.success) setApiItem(data.data);
        } else if (type === 'cab') {
          const { data } = await api.get(`/cabs/${id}`);
          if (data.success) setApiItem(data.data);
        }
      } catch { } finally { setLoadingItem(false); }
    };
    fetchItem();
  }, [id, type, stateData.outboundFlight]);

  // Populate room types when hotel data is available
  useEffect(() => {
    if (type !== 'hotel') return;
    const hotelItem = apiItem || stateData.hotel;
    if (!hotelItem) return;
    const price = hotelPriceParam ? +hotelPriceParam : (hotelItem.pricePerNight || 3000);
    const roomTypeStrings: string[] = hotelItem.roomTypes?.length
      ? hotelItem.roomTypes
      : ['Standard', 'Superior', 'Deluxe', 'Suite'];
    const rooms = generateRoomTypes(roomTypeStrings, price);
    setAvailableRooms(rooms);
    // Pre-select the room that matches the URL param (or the first room)
    const preselected = rooms.find(r => r.name === hotelRoomParam) || rooms[0];
    if (preselected) setSelectedRoom(preselected);
  }, [apiItem, type, hotelPriceParam, hotelRoomParam, stateData.hotel]);

  // Master Items
  const outboundFlight = stateData.outboundFlight || apiItem;
  const returnFlight = stateData.returnFlight;
  const item = outboundFlight; // The primary target for labels

  // Seat Management
  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([]);
  const [selectedReturnSeats, setSelectedReturnSeats] = useState<SeatInfo[]>([]);
  const [outboundBookedSeats, setOutboundBookedSeats] = useState<string[]>([]);
  const [returnBookedSeats, setReturnBookedSeats] = useState<string[]>([]);

  // Fetch booked seats from the database when entering seat selection step
  useEffect(() => {
    const fetchBookedSeats = async (flightId: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
      try {
        const { data } = await api.get(`/flights/${flightId}/seats`);
        if (data.success) setter(data.data || []);
      } catch { /* seats API optional — will just show all seats available */ }
    };
    if (type === 'flight' && outboundFlight?._id && step === 2) {
      fetchBookedSeats(outboundFlight._id, setOutboundBookedSeats);
    }
    if (type === 'flight' && isRoundTrip && returnFlight?._id && step === 3) {
      fetchBookedSeats(returnFlight._id, setReturnBookedSeats);
    }
  }, [step, type, outboundFlight?._id, returnFlight?._id, isRoundTrip]);

  // Payment
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'pay_at_property'>('upi');

  // Prices
  const getBasePrice = () => {
    if (type === 'cab' && cabFare) return +cabFare;
    // Hotel: use selected room price * nights * qty (priority over URL params)
    if (type === 'hotel') {
      const nights = Number(hotelNightsParam) || 1;
      const qty = Number(hotelQtyParam) || 1;
      if (selectedRoom) return selectedRoom.basePrice * nights * qty;
      if (hotelPriceParam) return +hotelPriceParam * nights * qty;
      if (item && 'pricePerNight' in item) return (item as any).pricePerNight * nights * qty;
    }

    if (type === 'flight') {
      let sum = 0;
      if (outboundFlight) sum += ((outboundFlight.prices?.[cabinClass] || outboundFlight.price || 0) * passengers);
      if (isRoundTrip && returnFlight) sum += ((returnFlight.prices?.[returnCabinClass] || returnFlight.price || 0) * passengers);
      return sum;
    }
    return 0;
  };

  const getTitle = () => {
    if (!item) return 'Booking';
    if (type === 'flight') return isRoundTrip ? `${item.fromCode} ⇄ ${item.toCode}` : `${item.fromCode} → ${item.toCode}`;
    if (type === 'hotel') return item.name;
    if (type === 'cab') return item.name;
    return '';
  };

  const getSubtitle = () => {
    if (!item) return '';
    if (type === 'flight') return `${item.airline} ${isRoundTrip && returnFlight ? `+ ${returnFlight.airline}` : ''}`;
    if (type === 'hotel') return `${item.city} · ${item.stars}★`;
    if (type === 'cab') return `${item.type} · ${item.driver}`;
    return '';
  };

  const baseFare = getBasePrice();
  // Seat price aggregates ALL passengers if needed, but here we assume selectedSeat.price is flat added for the primary user/upgrade fee
  const outboundSeatPrice = selectedSeats.reduce((acc, s) => acc + s.price, 0);
  const returnSeatPrice = selectedReturnSeats.reduce((acc, s) => acc + s.price, 0);
  const seatSurcharge = outboundSeatPrice + returnSeatPrice;
  const taxes = Math.round((baseFare + seatSurcharge) * 0.18);
  const total = baseFare + seatSurcharge + taxes;

  useEffect(() => {
    if (total > 1000000 && selectedPaymentMethod === 'upi') {
      setSelectedPaymentMethod('card');
    }
  }, [total, selectedPaymentMethod]);

  const handleRazorpayPayment = useCallback(async () => {
    setPaymentLoading(true); setPaymentError('');
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) throw new Error('Failed to load Razorpay SDK.');

      const { data } = await api.post('/payments/create-order', {
        amount: total,
        currency: 'INR',
        receipt: `flyeasy_${type}_${Date.now()}`,
        notes: { bookingType: type, itemId: id || outboundFlight?._id, customerName: `${passengersData[0].firstName} ${passengersData[0].lastName}` },
      });

      if (!data.success) throw new Error(data.message);

      const options = {
        key: data.data.keyId, amount: Math.round(total * 100), currency: 'INR',
        name: 'FlyEasy', description: `Booking — ${getTitle()}`, order_id: data.data.orderId,
        prefill: { name: `${passengersData[0].firstName} ${passengersData[0].lastName}`, email: passengersData[0].email, contact: passengersData[0].phone?.replace(/[^0-9+]/g, ''), method: selectedPaymentMethod },
        theme: { color: '#14b8a6', backdrop_color: 'rgba(0,0,0,0.5)' },
        handler: async (response: any) => {
          setBookingStatus('processing');
          try {
            // 1. Verify Payment
            const verifyRes = await api.post('/payments/verify', response);
            if (!verifyRes.data.success) {
              throw new Error('Payment verification failed at gateway.');
            }

            // 2. Beyond this point, payment is successful.
            // Any further errors should NOT be reported as "Payment Failed".

            try {
              const outboundSeatIds = type === 'flight' ? selectedSeats.map(s => s.id) : [];
              const returnSeatIds = type === 'flight' && isRoundTrip ? selectedReturnSeats.map(s => s.id) : [];

              // Reserve seats atomically in the database
              if (type === 'flight') {
                if (outboundSeatIds.length > 0 && outboundFlight?._id) {
                  await api.post(`/flights/${outboundFlight._id}/seats/reserve`, { seatIds: outboundSeatIds });
                }
                if (isRoundTrip && returnFlight?._id && returnSeatIds.length > 0) {
                  await api.post(`/flights/${returnFlight._id}/seats/reserve`, { seatIds: returnSeatIds });
                }
              }

              // Finalize and create the booking in the database!
              const bookingData = {
                type,
                itemId: id || outboundFlight?._id,
                title: getTitle(),
                subtitle: type === 'hotel' && selectedRoom ? `${selectedRoom.name} · ${getSubtitle()}` : getSubtitle(),
                amount: baseFare + seatSurcharge,
                date: stateData?.date || outboundFlight?.departureDate || outboundFlight?.date || new Date().toISOString(),
                returnDate: isRoundTrip && returnFlight ? (stateData?.returnDate || returnFlight?.departureDate || new Date().toISOString()) : undefined,
                passengers,
                guestName: !isMainGuest && guestFullName ? guestFullName : `${passengersData[0].firstName} ${passengersData[0].lastName}`,
                guestEmail: passengersData[0].email,
                guestPhone: !isMainGuest && guestMobileNo ? guestMobileNo : passengersData[0].phone,
                paymentMethod: selectedPaymentMethod,
                idempotencyKey: `booking-${type}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                seats: [...outboundSeatIds, ...returnSeatIds],
                outboundSeats: outboundSeatIds,
                returnSeats: returnSeatIds,
                paymentTransactionId: verifyRes.data.data.paymentId,
                cabinClass,
                returnFlightId: isRoundTrip ? returnFlight?._id : undefined,
                returnCabinClass: isRoundTrip ? returnCabinClass : undefined,
                specialRequests: [
                  specialRequests,
                  type === 'cab' && cabPickup ? `Pickup: ${cabPickup}` : '',
                  type === 'cab' && cabDropoff ? `Drop-off: ${cabDropoff}` : '',
                  type === 'cab' && cabDistance ? `Distance: ${cabDistance} km` : '',
                  isWorkTrip && companyName ? `[Business] Company: ${companyName}` : '',
                  isWorkTrip && companyGstNo ? `GSTIN: ${companyGstNo}` : '',
                ].filter(Boolean).join(' | ') || undefined,
              };
              const bookingRes = await api.post('/bookings', bookingData);

              setPaymentId(verifyRes.data.data.paymentId);
              setConfirmedBooking(bookingRes.data.data);
              setBookingStatus('success');
              setStep(totalSteps + 1);
            } catch (bookingErr: any) {
              console.error('Payment verified but booking failed', bookingErr);
              setPaymentId(verifyRes.data.data.paymentId);
              setBookingStatus('server_error');
              // We don't advance the step to 'success', but we enable a special error UI
            }
          } catch (err: any) {
            setBookingStatus('idle');
            if (err.response?.status === 409) {
              setPaymentError(err.response.data.message || 'One or more seats were just booked by another passenger.');
            } else {
              setPaymentError(err.message || 'Payment verification failed.');
            }
          }
          finally { setPaymentLoading(false); }
        },
        modal: { ondismiss: () => setPaymentLoading(false) }
      };

      // Auth Guard
      if (!localStorage.getItem('token')) {
        setPaymentError('Authentication required. Please sign in to complete your booking.');
        setPaymentLoading(false);
        // Prompt scroll to top where login prompt is
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (r: any) => { setPaymentError(`Failed: ${r.error.description}`); setPaymentLoading(false); });
      rzp.open();
    } catch (err: any) {
      setPaymentError(err.message || 'Something went wrong.');
      setPaymentLoading(false);
    }
  }, [total, type, id, outboundFlight, returnFlight, passengersData, totalSteps, selectedPaymentMethod, selectedSeats, selectedReturnSeats, isRoundTrip]);

  const handlePayAtPropertyBooking = useCallback(async () => {
    if (type !== 'hotel') return;
    setPaymentLoading(true);
    setPaymentError('');
    setBookingStatus('processing');

    try {
      if (!localStorage.getItem('token')) {
        setPaymentError('Authentication required. Please sign in to complete your booking.');
        setBookingStatus('idle');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const bookingData = {
        type,
        itemId: id,
        title: getTitle(),
        subtitle: selectedRoom ? `${selectedRoom.name} Â· ${getSubtitle()}` : getSubtitle(),
        amount: baseFare + seatSurcharge,
        date: stateData?.date || new Date().toISOString(),
        returnDate: stateData?.returnDate || undefined,
        passengers,
        guestName: !isMainGuest && guestFullName ? guestFullName : `${passengersData[0].firstName} ${passengersData[0].lastName}`,
        guestEmail: passengersData[0].email,
        guestPhone: !isMainGuest && guestMobileNo ? guestMobileNo : passengersData[0].phone,
        paymentMethod: 'pay_at_property',
        paymentTransactionId: `PAY_AT_PROPERTY-${Date.now()}`,
        idempotencyKey: `booking-${type}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        specialRequests: [
          specialRequests,
          isWorkTrip && companyName ? `[Business] Company: ${companyName}` : '',
          isWorkTrip && companyGstNo ? `GSTIN: ${companyGstNo}` : '',
        ].filter(Boolean).join(' | ') || undefined,
      };

      const bookingRes = await api.post('/bookings', bookingData);
      setPaymentId('PAY AT PROPERTY');
      setConfirmedBooking(bookingRes.data.data);
      setBookingStatus('success');
      setStep(totalSteps + 1);
    } catch (err: any) {
      setBookingStatus('idle');
      setPaymentError(err.response?.data?.message || err.message || 'Could not confirm this booking.');
    } finally {
      setPaymentLoading(false);
    }
  }, [type, id, selectedRoom, baseFare, seatSurcharge, stateData, passengers, isMainGuest, guestFullName, passengersData, guestMobileNo, specialRequests, isWorkTrip, companyName, companyGstNo, totalSteps]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < totalSteps) setStep(step + 1);
  };

  const goBack = () => { if (step > 1) setStep(step - 1); };

  const typeIcon = type === 'flight' ? <Plane className="h-5 w-5" /> : type === 'hotel' ? <Building className="h-5 w-5" /> : <Car className="h-5 w-5" />;
  const typeColor = type === 'flight' ? 'from-blue-500 to-indigo-600' : type === 'hotel' ? 'from-emerald-500 to-teal-600' : 'from-amber-500 to-orange-600';

  if (loadingItem) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 text-teal-500 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Validating Itinerary...</p>
      </div>
    );
  }

  if (step === totalSteps + 1) {
    const bookingId = confirmedBooking?._id ? confirmedBooking._id.substring(confirmedBooking._id.length - 8).toUpperCase() : `FE-${(paymentId || 'PAYMENT').substring(3, 9).toUpperCase()}`;
    const leadPassenger = `${passengersData[0]?.firstName || 'PASSENGER'} ${passengersData[0]?.lastName || ''}`.toUpperCase();
    const parseLocalDate = (v?: string) => v ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? v + 'T00:00:00' : v) : new Date();
    const flightDate = parseLocalDate(stateData?.date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    const returnDateString = stateData?.returnDate ? parseLocalDate(stateData.returnDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : '';
    const rideOtp = String(Math.abs(bookingId.split('').reduce((sum: number, char: string) => sum + char.charCodeAt(0), 0)) % 9000 + 1000);
    const cabEtaMinutes = Number.parseInt(String(item?.eta || ''), 10) || Math.max(4, Math.min(18, Math.round((Number(cabDistance) || 6) * 1.4)));
    const cabProgress = Math.max(18, Math.min(82, 100 - cabEtaMinutes * 4));
    const isPayAtProperty = selectedPaymentMethod === 'pay_at_property' || confirmedBooking?.paymentStatus === 'unpaid';
    const paymentStatusText = isPayAtProperty ? 'Payment due at property' : `â‚¹${total.toLocaleString()} paid via ${selectedPaymentMethod.toUpperCase()}`;

    return (
      <>
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-gray-50 to-slate-100 pb-20">
          <Navbar />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
            {/* Top Success Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-500 shadow-md mb-6 animate-pulse">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Booking Confirmed! 🎉
              </h1>
              <p className="text-slate-500 max-w-xl mx-auto text-base">
                {isPayAtProperty ? 'Your stay is confirmed. Pay the amount directly at the property during check-in.' : 'Your payment was successfully processed.'} We've emailed your {type === 'hotel' ? 'voucher' : 'ticket'} and official receipt to <span className="font-semibold text-slate-800">{passengersData[0]?.email}</span>.
              </p>
            </div>

            {/* Main Interactive Workspace Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* LEFT: Premium Digital Ticket (Boarding Pass Layout) */}
              <div className="lg:col-span-7 space-y-6">

                {type === 'flight' ? (
                  /* ─── PREMIUM FLIGHT TICKET ─── */
                  <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    {/* Top Accent Strip */}
                    <div className="h-3 bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-600" />

                    {/* Ticket Body */}
                    <div className="p-6 sm:p-8 space-y-6">

                      {/* Ticket Header */}
                      <div className="flex justify-between items-center pb-4 border-b border-dashed border-slate-200">
                        <div className="flex items-center gap-2">
                          <Plane className="h-5 w-5 text-teal-600 rotate-45" />
                          <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">FlyEasy Boarding Pass</span>
                        </div>
                        <span className="bg-teal-50 text-teal-700 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm border border-teal-100">
                          {cabinLabels[cabinClass] || 'Economy'}
                        </span>
                      </div>

                      {/* Flight Details Block */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Outbound Journey Node */}
                        <div className="md:col-span-5 text-left">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Departure</p>
                          <p className="text-4xl font-black text-slate-800 tracking-tight">{item?.fromCode || 'DEL'}</p>
                          <p className="text-xs font-bold text-slate-600 mt-1 truncate">{item?.from || 'New Delhi'}</p>
                          <p className="text-sm font-semibold text-teal-600 mt-2">{item?.departureTime || '06:00'}</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-1">{flightDate}</p>
                        </div>

                        {/* Mid-journey timeline line */}
                        <div className="md:col-span-2 flex flex-col items-center justify-center py-2 md:py-0">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{item?.duration || '2h 15m'}</span>
                          <div className="relative w-full flex items-center justify-center">
                            <div className="w-full h-[2px] bg-slate-200" />
                            <div className="absolute w-2 h-2 rounded-full bg-teal-500" />
                            <Plane className="absolute h-4 w-4 text-teal-500 rotate-90 bg-white px-0.5" />
                          </div>
                          <span className="text-[9px] text-teal-600 font-bold mt-1.5 uppercase bg-teal-50 px-2 py-0.5 rounded-full">
                            {item?.stops > 0 ? `${item.stops} Stop` : 'Direct'}
                          </span>
                        </div>

                        {/* Destination Journey Node */}
                        <div className="md:col-span-5 text-right md:text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Arrival</p>
                          <p className="text-4xl font-black text-slate-800 tracking-tight">{item?.toCode || 'BOM'}</p>
                          <p className="text-xs font-bold text-slate-600 mt-1 truncate">{item?.to || 'Mumbai'}</p>
                          <p className="text-sm font-semibold text-teal-600 mt-2">{item?.arrivalTime || '08:15'}</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-1">{flightDate}</p>
                        </div>
                      </div>

                      {/* Ticket Tear Slot Details */}
                      <div className="relative py-4 my-2">
                        {/* Dot Cut Notch Effects */}
                        <div className="absolute -left-10 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-100 border border-slate-200/50 shadow-inner z-10" />
                        <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-100 border border-slate-200/50 shadow-inner z-10" />
                        <div className="w-full border-t-2 border-dashed border-slate-200/80" />
                      </div>

                      {/* Seat details / Passenger info */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Passenger</span>
                          <span className="text-xs font-bold text-slate-800 truncate block">{leadPassenger}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Booking Ref</span>
                          <span className="text-xs font-mono font-bold text-teal-600 block">{bookingId}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Seats (Outbound)</span>
                          <span className="text-xs font-mono font-bold text-slate-800 block">
                            {selectedSeats.length > 0 ? selectedSeats.map(s => s.id).join(', ') : 'Auto'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Carrier / Flight</span>
                          <span className="text-xs font-bold text-slate-800 block truncate">{item?.airline} {item?.flightNumber || 'FE-102'}</span>
                        </div>
                      </div>

                      {/* Return Flight Stub (If Round Trip) */}
                      {isRoundTrip && returnFlight && (
                        <div className="mt-6 pt-6 border-t border-slate-100 space-y-4 text-left">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-amber-600 flex items-center gap-1 uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded">
                              🔄 Return Ticket
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">{returnDateString}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-lg font-black text-slate-800">{returnFlight.fromCode} → {returnFlight.toCode}</p>
                              <p className="text-xs text-slate-500">{returnFlight.airline} • {returnFlight.departureTime} - {returnFlight.arrivalTime}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Seats</span>
                              <span className="text-xs font-mono font-bold text-slate-800">
                                {selectedReturnSeats.length > 0 ? selectedReturnSeats.map(s => s.id).join(', ') : 'Auto'}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Ticket Footer / Barcode */}
                      <div className="pt-6 border-t border-slate-100 flex flex-col items-center justify-center space-y-3">
                        <div className="w-full max-w-sm px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                          {/* Lightweight SVG Barcode for visual wow-factor */}
                          <svg className="w-full h-10 text-slate-800" viewBox="0 0 100 40" preserveAspectRatio="none">
                            <rect x="0" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="3" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="6" y="0" width="4" height="40" fill="currentColor" />
                            <rect x="12" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="14" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="18" y="0" width="3" height="40" fill="currentColor" />
                            <rect x="23" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="26" y="0" width="5" height="40" fill="currentColor" />
                            <rect x="33" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="37" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="40" y="0" width="3" height="40" fill="currentColor" />
                            <rect x="45" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="49" y="0" width="4" height="40" fill="currentColor" />
                            <rect x="55" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="58" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="62" y="0" width="3" height="40" fill="currentColor" />
                            <rect x="67" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="70" y="0" width="5" height="40" fill="currentColor" />
                            <rect x="77" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="81" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="84" y="0" width="4" height="40" fill="currentColor" />
                            <rect x="90" y="0" width="2" height="40" fill="currentColor" />
                            <rect x="94" y="0" width="1" height="40" fill="currentColor" />
                            <rect x="97" y="0" width="3" height="40" fill="currentColor" />
                          </svg>
                          <span className="text-[9px] font-mono text-slate-400 tracking-[0.4em] block mt-1.5 uppercase">
                            *{bookingId}*
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : type === 'hotel' ? (
                  /* ─── PREMIUM HOTEL RESERVATION VOUCHER ─── */
                  <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    <div className="h-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

                    <div className="p-6 sm:p-8 space-y-6 text-left">
                      <div className="flex justify-between items-center pb-4 border-b border-dashed border-slate-200">
                        <div className="flex items-center gap-2">
                          <Building className="h-5 w-5 text-emerald-600" />
                          <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">FlyEasy Stay Voucher</span>
                        </div>
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-100">
                          Confirmed Room
                        </span>
                      </div>

                      {/* Hotel Info Block */}
                      <div className="flex flex-col sm:flex-row gap-5">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-1">
                            {[...Array(item?.stars || 4)].map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                            ))}
                            <span className="text-xs font-bold text-slate-400 ml-1">· Luxury Class</span>
                          </div>
                          <h3 className="text-2xl font-black text-slate-800 leading-tight">{item?.name}</h3>
                          <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                            {item?.location ? `${item.location}, ` : ''}{item?.city || 'Delhi'}, India
                          </p>
                        </div>
                      </div>

                      {/* Check-In / Check-Out Grid */}
                      <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                        <div className="border-r border-slate-200 pr-2">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Check-In</span>
                          <span className="text-sm font-bold text-slate-800 block">Fri 24 Apr 2026</span>
                          <span className="text-xs text-slate-500">From 12:00 PM</span>
                        </div>
                        <div className="pl-2">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Check-Out</span>
                          <span className="text-sm font-bold text-slate-800 block">Sat 25 Apr 2026</span>
                          <span className="text-xs text-slate-500">Until 11:00 AM</span>
                        </div>
                      </div>

                      {/* Guest details */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Lead Guest</span>
                          <span className="text-xs font-bold text-slate-800 block truncate">{leadPassenger}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Booking Ref</span>
                          <span className="text-xs font-mono font-bold text-emerald-600 block">{bookingId}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Nights / Qty</span>
                          <span className="text-xs font-bold text-slate-800 block">{hotelNightsParam} Night(s) / {hotelQtyParam} Room(s)</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Room Type</span>
                          <span className="text-xs font-bold text-slate-800 block truncate">{hotelRoomParam}</span>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                        <span className="flex items-center gap-1 text-emerald-600 font-bold">
                          <Shield className="h-4 w-4" /> Guest insurance covered
                        </span>
                        <span>Free Wi-Fi & Breakfast Included</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ─── PREMIUM CAB BOOKING RECEIPT ─── */
                  <div className="relative bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    <div className="h-3 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600" />

                    <div className="p-6 sm:p-8 space-y-6 text-left">
                      <div className="flex justify-between items-center pb-4 border-b border-dashed border-slate-200">
                        <div className="flex items-center gap-2">
                          <Car className="h-5 w-5 text-amber-500" />
                          <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">FlyEasy Ride Voucher</span>
                        </div>
                        <span className="bg-amber-50 text-amber-700 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-amber-100">
                          Ride Confirmed
                        </span>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] bg-amber-500 text-white font-bold px-2 py-0.5 rounded uppercase">
                              {item?.type || 'Sedan'}
                            </span>
                            <h3 className="text-2xl font-black text-slate-800 leading-tight mt-2">{item?.name || 'Cab Service'}</h3>
                            <p className="text-xs text-slate-500 mt-1">Assigned driver: <span className="font-semibold text-slate-800">{item?.driver || 'Rajesh K.'}</span></p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 font-bold block">Ride OTP</span>
                            <span className="bg-amber-50 font-mono font-black text-lg px-3 py-1 rounded border border-amber-200 text-amber-700 inline-block mt-1">
                              {rideOtp}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="text-xs font-black text-slate-800">Driver is moving toward pickup</p>
                              <p className="text-[11px] text-slate-500">Arriving in about {cabEtaMinutes} minutes</p>
                            </div>
                            <span className="text-[10px] font-bold text-amber-700 bg-white px-2 py-1 rounded-full border border-amber-100">
                              Live pickup
                            </span>
                          </div>
                          <div className="relative h-10">
                            <div className="absolute left-2 right-2 top-1/2 h-1 -translate-y-1/2 rounded-full bg-amber-200" />
                            <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-amber-500" style={{ left: '0.5rem', width: `${cabProgress}%` }} />
                            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${cabProgress}%` }}>
                              <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg">
                                <Car className="h-4 w-4" />
                              </div>
                            </div>
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-900" />
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-500" />
                          </div>
                        </div>

                        {/* Route Detail node visualization */}
                        <div className="relative bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-4">
                          <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className="w-3 h-3 rounded-full bg-amber-500" />
                              <div className="w-[2px] h-8 bg-slate-300" />
                              <div className="w-3 h-3 rounded-full bg-emerald-500" />
                            </div>
                            <div className="flex-1 space-y-3">
                              <div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pickup Location</p>
                                <p className="text-xs font-bold text-slate-700">{cabPickup || 'Pickup location'}</p>
                              </div>
                              <div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Drop Location</p>
                                <p className="text-xs font-bold text-slate-700">{cabDropoff || 'Selected destination'}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Booking properties */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Customer</span>
                            <span className="text-xs font-bold text-slate-800 block truncate">{leadPassenger}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Booking Ref</span>
                            <span className="text-xs font-mono font-bold text-amber-600 block">{bookingId}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Trip Date</span>
                            <span className="text-xs font-bold text-slate-800 block truncate">{flightDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Additional Trip Perks/Protection Stub */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg text-left flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                      <Shield className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Premium Booking Protection Active</h4>
                      <p className="text-xs text-slate-500">Your reservation is 100% verified and protected under our travel guarantee.</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-teal-600 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100 shrink-0">
                    Active Guarantee
                  </span>
                </div>

              </div>

              {/* RIGHT: Booking Verified Checklist & Payments Stub */}
              <div className="lg:col-span-5 space-y-6">

                {/* Visual Status Step Checklist */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl text-left space-y-6">
                  <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                    <ListCheck className="h-5 w-5 text-teal-600" />
                    Confirmation Status
                  </h3>

                  {/* Status checklist entries */}
                  <div className="space-y-4 relative pl-3 border-l-2 border-slate-100">
                    {/* Item 1 */}
                    <div className="relative">
                      <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                      <div className="flex flex-col pl-2">
                        <span className="text-xs font-bold text-slate-800">{isPayAtProperty ? 'Pay at Property Selected' : 'Secure Payment Authorized'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{paymentStatusText}</span>
                      </div>
                    </div>
                    {/* Item 2 */}
                    <div className="relative">
                      <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                      <div className="flex flex-col pl-2">
                        <span className="text-xs font-bold text-slate-800">Inventory Blocked & Confirmed</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Successfully secured on provider servers</span>
                      </div>
                    </div>
                    {/* Item 3 */}
                    <div className="relative">
                      <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                      <div className="flex flex-col pl-2">
                        <span className="text-xs font-bold text-slate-800">Digital E-Ticket Dispatch</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Reference key: {bookingId}</span>
                      </div>
                    </div>
                    {/* Item 4 */}
                    <div className="relative">
                      <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100 animate-pulse" />
                      <div className="flex flex-col pl-2">
                        <span className="text-xs font-bold text-slate-800">Itinerary Sent to Passenger</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{passengersData[0]?.email || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Payment details Stub */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl text-left space-y-4">
                  <h3 className="font-extrabold text-slate-800 text-lg">Fare Breakdown</h3>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-slate-500 font-medium">
                      <span>Base Fare ({passengers} pax)</span>
                      <span>₹{baseFare.toLocaleString('en-IN')}</span>
                    </div>
                    {seatSurcharge > 0 && (
                      <div className="flex justify-between text-slate-500 font-medium">
                        <span>Seat Surcharge</span>
                        <span>₹{seatSurcharge.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500 font-medium">
                      <span>Taxes & GST (18%)</span>
                      <span>₹{taxes.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                      <span className="font-bold text-slate-800">{isPayAtProperty ? 'Amount Due' : 'Total Charged'}</span>
                      <span className="font-black text-2xl text-teal-600">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {paymentId && (
                    <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between font-mono">
                      <span>Payment Ref:</span>
                      <span className="font-semibold text-slate-600 truncate max-w-[200px]">{paymentId}</span>
                    </div>
                  )}
                </div>

                {/* Primary Action Panel */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <h4 className="text-white font-bold text-sm text-center">Manage Your Electronic Booking</h4>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {/* View Dashboard */}
                    <Link
                      to="/dashboard"
                      className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-500 text-white py-3 rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all text-center text-sm shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Award className="h-4 w-4" /> View Dashboard
                    </Link>

                    {/* Download Ticket (Flight only) */}
                    {type === 'flight' && (
                      <button
                        disabled={isDownloading}
                        onClick={downloadTicketPDF}
                        className="flex-1 bg-white hover:bg-slate-50 text-slate-800 py-3 rounded-2xl font-bold border border-slate-200 transition-all text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4 text-teal-500" />
                            <span>Get E-Ticket</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Secondary Back to Home */}
                  <Link
                    to="/"
                    className="block text-center text-xs font-bold text-slate-400 hover:text-white transition-colors pt-2"
                  >
                    Return to Home Page
                  </Link>
                </div>

              </div>

            </div>
          </div>
        </div>
      </>
    );
  }

  const isDetailsStep = step === 1 && type !== 'cab';
  const isSeatOutbound = type === 'flight' && step === 2;
  const isSeatReturn = type === 'flight' && isRoundTrip && step === 3;
  const isPaymentStep = type === 'cab' ? step === 1 : type === 'flight' ? (isRoundTrip ? step === 4 : step === 3) : step === 2;

  const stepLabels = type === 'flight'
    ? (isRoundTrip ? ['Details', 'OB Seat', 'RT Seat', 'Payment'] : ['Details', 'Seat', 'Payment'])
    : type === 'hotel'
      ? ['Details', 'Payment']
      : ['Payment'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button onClick={() => step === 1 ? navigate(-1) : goBack()} className="flex items-center text-gray-500 hover:text-gray-700 mb-6 text-sm font-medium transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </button>

        {/* Dynamic Progress Bar */}
        <div className="flex items-center justify-center mb-10 overflow-x-auto">
          {stepLabels.map((label, i) => {
            const s = i + 1;
            return (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${step >= s ? 'bg-[#003b95] text-white shadow-md' : 'bg-white border-2 border-gray-200 text-gray-400'
                    }`}>
                    {step > s ? <Check className="h-5 w-5" /> : s}
                  </div>
                  <span className={`text-[11px] mt-2 font-bold ${step >= s ? 'text-gray-900' : 'text-gray-400'}`}>{label}</span>
                </div>
                {s < totalSteps && <div className={`w-10 sm:w-16 h-1 mx-2 shrink-0 rounded-full transition-all duration-300 ${step > s ? 'bg-teal-500' : 'bg-gray-200'}`} />}
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>

              {/* DETAILS STEP */}
              {isDetailsStep && (
                type === 'hotel' ? (
                  /* ─── HOTEL BOOKING DETAILS (BOOKING.COM STYLE) ─── */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* LEFT SIDEBAR (SUMMARY) - col-span 4 */}
                    <div className="lg:col-span-4 space-y-4">

                      {/* Hotel Info Card */}
                      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                        <div className="p-4 bg-gray-50 border-b border-gray-200">
                          <div className="flex items-center gap-1 mb-1">
                            {[...Array(item?.stars || 0)].map((_, i) => (
                              <Star key={i} className="h-3 w-3 text-amber-400 fill-amber-400" />
                            ))}
                            <span className="text-[10px] text-gray-500 font-bold uppercase ml-1">Hotel</span>
                          </div>
                          <h3 className="font-bold text-gray-900 leading-tight mb-1">{item?.name}</h3>
                          <p className="text-xs text-gray-500">{item?.location}, {item?.city}, India</p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="bg-blue-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">9.4</span>
                            <span className="text-[10px] font-bold text-gray-900">Superb</span>
                            <span className="text-[10px] text-gray-400">· 7 reviews</span>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <div className="flex items-center gap-1 text-[10px] text-gray-600">
                              <Globe className="h-3 w-3 text-green-600" /> Free WiFi
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-gray-600">
                              <Car className="h-3 w-3 text-green-600" /> Parking
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Booking Summary Card */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                        <div className="p-4 border-b border-gray-200">
                          <h4 className="font-bold text-sm text-gray-900">Your booking details</h4>
                        </div>
                        <div className="p-4 space-y-4">
                          <div className="flex gap-4">
                            <div className="flex-1">
                              <p className="text-[11px] font-bold text-gray-500 mb-1">Check-in</p>
                              <p className="text-sm font-bold text-gray-900">Fri 24 Apr 2026</p>
                              <p className="text-[11px] text-gray-500">12:00 – 12:00</p>
                            </div>
                            <div className="w-px bg-gray-200" />
                            <div className="flex-1">
                              <p className="text-[11px] font-bold text-gray-500 mb-1">Check-out</p>
                              <p className="text-sm font-bold text-gray-900">Sat 25 Apr 2026</p>
                              <p className="text-[11px] text-gray-500">00:00 – 10:00</p>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-gray-100">
                            <p className="text-[11px] font-bold text-gray-500 mb-1">Total length of stay:</p>
                            <p className="text-sm font-bold text-gray-900">{hotelNightsParam} night{Number(hotelNightsParam) > 1 ? 's' : ''}</p>
                          </div>
                          <div className="pt-2 border-t border-gray-100">
                            <p className="text-[11px] font-bold text-gray-500 mb-1">You selected</p>
                            <p className="text-sm font-bold text-gray-900">{hotelQtyParam} x {selectedRoom?.name || hotelRoomParam}</p>
                            <button type="button" onClick={() => navigate(-1)} className="text-xs text-blue-600 font-bold hover:underline mt-1">Change your selection</button>
                          </div>
                        </div>
                      </div>

                      {/* Price Summary Card */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-gray-200 bg-blue-50/50">
                          <h4 className="font-bold text-sm text-gray-900">Your price summary</h4>
                        </div>
                        <div className="p-4 space-y-2">
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded flex justify-between items-end">
                            <div>
                              <p className="text-2xl font-black text-gray-900">Price</p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-black text-gray-900">₹{(baseFare).toLocaleString()}</p>
                              <p className="text-[10px] text-gray-500">+ ₹{Math.round(baseFare * 0.18).toLocaleString()} taxes and charges</p>
                            </div>
                          </div>
                          <div className="pt-4 space-y-1">
                            <h5 className="font-bold text-xs text-gray-900">Price information</h5>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1">
                              <CreditCard className="h-3 w-3" /> Excludes ₹{Math.round(baseFare * 0.18).toLocaleString()} in taxes and charges
                            </p>
                            {showInvoiceDetails && (
                              <div className="text-[10px] text-gray-500 pl-4 space-y-1 mt-1">
                                <div className="flex justify-between"><span>Goods & services tax (18%)</span><span>₹{Math.round(baseFare * 0.18).toLocaleString()}</span></div>
                              </div>
                            )}
                            <button type="button" onClick={() => setShowInvoiceDetails(!showInvoiceDetails)} className="text-[10px] text-blue-600 font-bold border-none bg-none p-0 mt-1">
                              {showInvoiceDetails ? 'Hide details' : 'Show details'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Payment Schedule */}
                      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                        <h4 className="font-bold text-sm text-gray-900 mb-2">Your payment schedule</h4>
                        <p className="text-xs text-green-700 font-medium">No payment today. You'll pay when you stay.</p>
                      </div>

                    </div>

                    {/* MAIN COLUMN (FORM) - col-span 8 */}
                    <div className="lg:col-span-8 space-y-6">

                      {/* Sign in Prompt (Only if not logged in) */}
                      {!currentUser && (
                        <div className="bg-white rounded-lg border border-blue-200 p-4 flex items-center gap-4 shadow-sm">
                          <div className="p-3 bg-blue-50 rounded-full">
                            <User className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">
                              <span onClick={() => navigate('/login')} className="text-blue-600 font-bold hover:underline cursor-pointer">Sign in</span> to book with your saved details or <span onClick={() => navigate('/signup')} className="text-blue-600 font-bold hover:underline cursor-pointer">register</span> to manage your bookings on the go!
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Room Type Selection */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-6">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                          <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                            <Building className="h-5 w-5 text-blue-600" />
                            Select Room Type
                          </h3>
                          <p className="text-xs text-gray-500 mt-1">Choose the room type that best suits your stay</p>
                        </div>

                        <div className="p-4 space-y-3">
                          {availableRooms.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 text-sm">Loading room options...</div>
                          ) : (
                            availableRooms.map((room) => {
                              const isSelected = selectedRoom?.name === room.name;
                              return (
                                <div
                                  key={room.name}
                                  onClick={() => setSelectedRoom(room)}
                                  className={`relative rounded-xl border-2 cursor-pointer transition-all duration-200 overflow-hidden text-left
                                    ${isSelected
                                      ? 'border-blue-600 bg-blue-50/60 shadow-md ring-2 ring-blue-200'
                                      : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
                                    }`}
                                >
                                  {/* Selection indicator */}
                                  <div className={`absolute top-4 right-4 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                                    ${isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'}`}>
                                    {isSelected && <Check className="h-3 w-3 text-white" />}
                                  </div>

                                  <div className="p-4">
                                    {/* Room name + price */}
                                    <div className="flex items-start justify-between pr-8 mb-3">
                                      <div>
                                        <h4 className="font-bold text-gray-900 text-sm">{room.name}</h4>
                                        <p className="text-[11px] text-gray-500 mt-0.5">{room.beds} · {room.size} m²</p>
                                      </div>
                                      <div className="text-right">
                                        <p className="text-lg font-black text-gray-900">₹{room.basePrice.toLocaleString('en-IN')}</p>
                                        <p className="text-[10px] text-gray-400">per night</p>
                                      </div>
                                    </div>

                                    {/* Guest capacity */}
                                    <div className="flex items-center gap-4 mb-3">
                                      <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
                                        <Users className="h-3.5 w-3.5 text-gray-400" />
                                        {room.guests} guest{room.guests > 1 ? 's' : ''}
                                      </div>
                                      {room.freeCancellation && (
                                        <div className="flex items-center gap-1.5 text-[11px] text-green-700 font-bold">
                                          <CheckCircle className="h-3.5 w-3.5" />
                                          Free cancellation
                                        </div>
                                      )}
                                      {room.noPrepayment && (
                                        <div className="flex items-center gap-1.5 text-[11px] text-green-700 font-bold">
                                          <CreditCard className="h-3.5 w-3.5" />
                                          No prepayment
                                        </div>
                                      )}
                                    </div>

                                    {/* Features */}
                                    <div className="flex flex-wrap gap-1.5">
                                      {room.features.slice(0, 5).map((f) => (
                                        <span key={f} className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded-full">
                                          <Check className="h-2.5 w-2.5 text-green-500" /> {f}
                                        </span>
                                      ))}
                                      {room.features.length > 5 && (
                                        <span className="text-[10px] text-blue-500 font-medium">+{room.features.length - 5} more</span>
                                      )}
                                    </div>

                                    {/* Discount badge */}
                                    {room.discount > 0 && (
                                      <div className="mt-3 inline-flex items-center gap-1 bg-red-50 text-red-600 text-[10px] font-bold px-2.5 py-1 rounded-full border border-red-100">
                                        🔥 {room.discount}% off — Limited offer
                                      </div>
                                    )}
                                  </div>

                                  {/* Selected overlay accent */}
                                  {isSelected && (
                                    <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Selected room summary footer */}
                        {selectedRoom && (
                          <div className="px-4 py-3 border-t border-blue-100 bg-blue-50 flex items-center justify-between">
                            <div className="text-xs text-blue-800 font-bold">
                              ✓ {selectedRoom.name} selected
                            </div>
                            <div className="text-xs text-blue-700 font-medium">
                              ₹{(selectedRoom.basePrice * (Number(hotelNightsParam) || 1) * (Number(hotelQtyParam) || 1)).toLocaleString('en-IN')} for {hotelNightsParam} night{Number(hotelNightsParam) > 1 ? 's' : ''}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Details Form Card */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="p-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-6 font-primary">Enter your details</h2>

                          <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4 flex items-start gap-3 mb-8">
                            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-700">Almost done! Just fill in the <span className="text-red-500">*</span> required info</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-700">First name <span className="text-red-500">*</span></label>
                              <input
                                type="text"
                                name="firstName"
                                value={passengersData[0].firstName}
                                onChange={(e) => handlePassengerChange(0, e)}
                                required
                                className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-700">Last name <span className="text-red-500">*</span></label>
                              <input
                                type="text"
                                name="lastName"
                                value={passengersData[0].lastName}
                                onChange={(e) => handlePassengerChange(0, e)}
                                required
                                className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-sm font-bold text-gray-700">Email address <span className="text-red-500">*</span></label>
                              <input
                                type="email"
                                name="email"
                                value={passengersData[0].email}
                                onChange={(e) => handlePassengerChange(0, e)}
                                required
                                className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm"
                              />
                              <p className="text-[10px] text-gray-500">We'll send your confirmation email to this address</p>
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-700">Country/region <span className="text-red-500">*</span></label>
                              <div className="relative">
                                <select
                                  value={country}
                                  onChange={(e) => setCountry(e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm appearance-none bg-white"
                                >
                                  <option>India</option>
                                  <option>United States</option>
                                  <option>United Kingdom</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-sm font-bold text-gray-700">Phone number <span className="text-red-500">*</span></label>
                              <div className="flex gap-2">
                                <div className="relative w-24">
                                  <select className="w-full px-2 py-2 border border-gray-400 rounded text-sm appearance-none bg-white">
                                    <option>IN +91</option>
                                    <option>US +1</option>
                                  </select>
                                  <ChevronDown className="absolute right-2 top-2.5 h-4 w-4 text-gray-400" />
                                </div>
                                <input
                                  type="tel"
                                  name="phone"
                                  value={passengersData[0].phone}
                                  onChange={(e) => handlePassengerChange(0, e)}
                                  required
                                  className="flex-1 px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm"
                                />
                              </div>
                              <p className="text-[10px] text-gray-500">To verify your booking, and for the property to connect if needed</p>
                            </div>
                          </div>

                          <div 
                            onClick={() => setPaperless(!paperless)}
                            className={`mt-6 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-3 text-left
                              ${paperless 
                                ? 'bg-blue-50/50 border-blue-200 shadow-sm' 
                                : 'bg-white border-gray-200 hover:border-gray-300'}`}
                          >
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200
                              ${paperless ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'}`}>
                              {paperless && <Check className="h-3 w-3 text-white stroke-[3px]" />}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-900">Yes, I'd like free paperless confirmation</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">Highly recommended — instantly sent to your email and phone</p>
                            </div>
                          </div>
                        </div>

                        {/* Who are you booking for */}
                        <div className="px-6 pb-6 pt-5 border-t border-gray-100 text-left">
                          <p className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-1.5">
                            Who are you booking for?
                            <span className="text-[10px] text-gray-400 font-normal bg-gray-100 px-1.5 py-0.5 rounded">Optional</span>
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div
                              onClick={() => setIsMainGuest(true)}
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-3 text-left
                                ${isMainGuest 
                                  ? 'bg-blue-50/60 border-blue-600 shadow-sm' 
                                  : 'bg-white border-gray-200 hover:border-gray-300'}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors
                                ${isMainGuest ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                <User className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <p className="text-xs font-bold text-gray-900">I am the main guest</p>
                                <p className="text-[10px] text-gray-400 mt-0.5">Booking is for myself</p>
                              </div>
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                                ${isMainGuest ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'}`}>
                                {isMainGuest && <Check className="h-2.5 w-2.5 text-white" />}
                              </div>
                            </div>

                            <div
                              onClick={() => setIsMainGuest(false)}
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-3 text-left
                                ${!isMainGuest 
                                  ? 'bg-blue-50/60 border-blue-600 shadow-sm' 
                                  : 'bg-white border-gray-200 hover:border-gray-300'}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors
                                ${!isMainGuest ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                <Users className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <p className="text-xs font-bold text-gray-900">Someone else</p>
                                <p className="text-[10px] text-gray-400 mt-0.5">Booking for another person</p>
                              </div>
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                                ${!isMainGuest ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'}`}>
                                {!isMainGuest && <Check className="h-2.5 w-2.5 text-white" />}
                              </div>
                            </div>
                          </div>

                          {/* Dynamic Proxy Guest Sub-Form */}
                          {!isMainGuest && (
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 mt-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <Users className="h-4 w-4 text-blue-600" /> Lead Guest Information
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[11px] font-bold text-slate-600">Full Name of Lead Guest <span className="text-red-500">*</span></label>
                                  <input 
                                    type="text" 
                                    required={!isMainGuest}
                                    placeholder="Enter guest's full name"
                                    value={guestFullName}
                                    onChange={(e) => setGuestFullName(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs bg-white"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[11px] font-bold text-slate-600">Guest Mobile Number <span className="text-red-500">*</span></label>
                                  <input 
                                    type="tel" 
                                    required={!isMainGuest}
                                    placeholder="Enter guest's phone number"
                                    value={guestMobileNo}
                                    onChange={(e) => setGuestMobileNo(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs bg-white"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Work trip */}
                        <div className="px-6 pb-6 pt-5 border-t border-gray-100 text-left">
                          <p className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-1.5">
                            Are you travelling for work?
                            <span className="text-[10px] text-gray-400 font-normal bg-gray-100 px-1.5 py-0.5 rounded">Optional</span>
                          </p>
                          <div className="flex gap-3">
                            <div
                              onClick={() => setIsWorkTrip(true)}
                              className={`flex-1 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 font-bold text-sm
                                ${isWorkTrip === true 
                                  ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm' 
                                  : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
                            >
                              <Briefcase className="h-4 w-4" />
                              <span>Yes</span>
                            </div>

                            <div
                              onClick={() => setIsWorkTrip(false)}
                              className={`flex-1 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 font-bold text-sm
                                ${isWorkTrip === false 
                                  ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm' 
                                  : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
                            >
                              <Compass className="h-4 w-4" />
                              <span>No</span>
                            </div>
                          </div>

                          {/* Dynamic Business GST Invoicing Sub-Form */}
                          {isWorkTrip === true && (
                            <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200/50 mt-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                              <p className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
                                <Briefcase className="h-4 w-4 text-teal-600" /> Business / Corporate Invoicing (GST)
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[11px] font-bold text-teal-800">Company Name <span className="text-red-500">*</span></label>
                                  <input 
                                    type="text" 
                                    required={isWorkTrip === true}
                                    placeholder="e.g. Acme Corporation"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    className="w-full px-3 py-2 border border-teal-200 rounded focus:ring-1 focus:ring-teal-500 outline-none text-xs bg-white text-teal-900"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[11px] font-bold text-teal-800">GST Registration Number (GSTIN) <span className="text-red-500">*</span></label>
                                  <input 
                                    type="text" 
                                    required={isWorkTrip === true}
                                    placeholder="e.g. 07AAAAA1111A1Z1"
                                    maxLength={15}
                                    value={companyGstNo}
                                    onChange={(e) => setCompanyGstNo(e.target.value.toUpperCase())}
                                    className="w-full px-3 py-2 border border-teal-200 rounded focus:ring-1 focus:ring-teal-500 outline-none text-xs bg-white text-teal-900 font-mono uppercase"
                                  />
                                </div>
                              </div>
                              <p className="text-[10px] text-teal-600 font-medium">✓ Secure an extra 18% tax credit claim with your GST invoicing details.</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Good to know Section */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <h3 className="font-bold text-lg text-gray-900 mb-4">Good to know:</h3>
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                            <span className="text-sm text-gray-700">No credit card needed</span>
                          </div>
                          <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                            <span className="text-sm text-gray-700">Stay flexible: You can cancel for free before 18:00 on 24 April 2026, so lock in this great price today.</span>
                          </div>
                          <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                            <span className="text-sm text-gray-700">No payment needed now. You'll pay at the property.</span>
                          </div>
                        </div>
                      </div>

                      {/* Add to your stay */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <h3 className="font-bold text-lg text-gray-900 mb-4">Add to your stay</h3>
                        <div className="space-y-4">
                          <label className="flex items-start gap-4 cursor-pointer group">
                            <input type="checkbox" className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-gray-900">I'll need a flight for my trip</p>
                                <Plane className="h-4 w-4 text-gray-400" />
                              </div>
                              <p className="text-[11px] text-gray-500">Flexible flight options from Bhopal to New Delhi from ₹ 9,337/round trip. Finish booking this stay to get flight recommendations that match your selected dates.</p>
                            </div>
                          </label>
                          <label className="flex items-start gap-4 cursor-pointer group">
                            <input type="checkbox" className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-gray-900">I'm interested in renting a car with 5% off</p>
                                <Car className="h-4 w-4 text-gray-400" />
                              </div>
                              <p className="text-[11px] text-gray-500">Save 5% on all rental cars when you book with us - we'll add car hire options in your booking confirmation.</p>
                            </div>
                          </label>
                        </div>
                      </div>

                      {/* Special Requests */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <h3 className="font-bold text-lg text-gray-900 mb-2">Special requests</h3>
                        <p className="text-sm text-gray-600 mb-4">Special requests cannot be guaranteed – but the property will do its best to meet your needs. You can always make a special request after your booking is complete!</p>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700">Please write your requests in English. <span className="text-xs text-gray-400 font-normal">(optional)</span></label>
                          <textarea
                            value={specialRequests}
                            onChange={(e) => setSpecialRequests(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm h-32 resize-none"
                          />
                        </div>
                      </div>

                      {/* Check-in Details */}
                      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <h3 className="font-bold text-lg text-gray-900 mb-4">Check-in details</h3>
                        <div className="space-y-4">
                          <div className="flex items-start gap-3">
                            <div className="p-1 bg-green-50 rounded-full border border-green-200">
                              <Check className="h-4 w-4 text-green-600" />
                            </div>
                            <span className="text-sm text-gray-700 font-medium">Your room will be ready for check-in between 12:00 and 12:00</span>
                          </div>
                          <div className="flex items-start gap-3">
                            <Building className="h-5 w-5 text-gray-400 shrink-0" />
                            <span className="text-sm text-gray-700 font-medium">24-hour front desk – Help whenever you need it!</span>
                          </div>

                          <div className="space-y-2 pt-2">
                            <label className="text-sm font-bold text-gray-700">Add your estimated arrival time <span className="text-xs text-gray-400 font-normal">(optional)</span></label>
                            <div className="relative w-full max-w-md">
                              <select
                                value={arrivalTime}
                                onChange={(e) => setArrivalTime(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-400 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm appearance-none bg-white"
                              >
                                <option value="">Please select</option>
                                <option value="12:00-13:00">12:00 - 13:00</option>
                                <option value="13:00-14:00">13:00 - 14:00</option>
                                <option value="14:00-15:00">14:00 - 15:00</option>
                              </select>
                              <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
                            </div>
                            <p className="text-[10px] text-gray-500">Time is for New Delhi time zone</p>
                          </div>
                        </div>
                      </div>

                      {/* Navigation Buttons for Hotel Detail Form */}
                      <div className="flex justify-end gap-4 mt-6">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded font-bold text-sm transition-all shadow-md">
                          Next: Final Details
                        </button>
                      </div>

                    </div>
                  </div>
                ) : (
                  /* ─── FLIGHT/CAB DETAILS (EXISTING) ─── */
                  <div className="space-y-6">
                    {passengersData.map((pax, index) => (
                      <div key={index} className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                          <User className="h-5 w-5 mr-2 text-teal-500" />
                          {index === 0 ? 'Lead Passenger Details' : `Passenger ${index + 1} Details`}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">First Name</label>
                            <input type="text" name="firstName" value={pax.firstName} onChange={(e) => handlePassengerChange(index, e)} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label>
                            <input type="text" name="lastName" value={pax.lastName} onChange={(e) => handlePassengerChange(index, e)} required className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" />
                          </div>
                          {index === 0 && (
                            <>
                              <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                  <input type="email" name="email" value={pax.email || ''} onChange={(e) => handlePassengerChange(index, e)} required className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" />
                                </div>
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                  <input type="tel" name="phone" value={pax.phone || ''} onChange={(e) => handlePassengerChange(index, e)} required className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" />
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                        {index === passengersData.length - 1 && (
                          <button type="submit" className="mt-8 w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl">
                            {type === 'flight' ? 'Continue to Seat Selection' : 'Continue to Payment'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* SEAT STEP (OUTBOUND) */}
              {isSeatOutbound && (
                <div>
                  <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-6 rounded-r-xl">
                    <p className="font-bold text-teal-800 flex items-center gap-2"><Plane className="w-5 h-5 tilt" /> Outbound Flight</p>
                    <p className="text-sm text-teal-600 font-medium mt-1">{outboundFlight.fromCode} → {outboundFlight.toCode} ({cabinClass})</p>
                  </div>
                  <SeatSelection baseFare={outboundFlight?.prices?.[cabinClass] || baseFare} cabinClass={cabinClass} onSelect={setSelectedSeats} selectedSeats={selectedSeats} maxSeats={passengers} totalRows={30} occupiedSeatIds={outboundBookedSeats} />
                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={goBack} className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-bold hover:bg-gray-200 transition-all">Back</button>
                    <button type="submit" className="flex-1 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all">
                      {selectedSeats.length > 0 ? (isRoundTrip ? 'Continue to Return Seats' : 'Continue to Payment') : 'Skip Seat Selection'}
                    </button>
                  </div>
                </div>
              )}

              {/* SEAT STEP (RETURN) */}
              {isSeatReturn && (
                <div>
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6 rounded-r-xl">
                    <p className="font-bold text-amber-800 flex items-center gap-2"><Plane className="w-5 h-5 rotate-180" /> Return Flight</p>
                    <p className="text-sm text-amber-600 font-medium mt-1">{returnFlight.fromCode} → {returnFlight.toCode} ({returnCabinClass})</p>
                  </div>
                  <SeatSelection baseFare={returnFlight?.prices?.[returnCabinClass] || baseFare} cabinClass={returnCabinClass} onSelect={setSelectedReturnSeats} selectedSeats={selectedReturnSeats} maxSeats={passengers} totalRows={30} occupiedSeatIds={returnBookedSeats} />
                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={goBack} className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-bold hover:bg-gray-200 transition-all">Back</button>
                    <button type="submit" className="flex-1 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all">
                      {selectedReturnSeats.length > 0 ? 'Continue to Payment' : 'Skip Seat Selection'}
                    </button>
                  </div>
                </div>
              )}

            </form>

            {/* PAYMENT STEP */}
            {isPaymentStep && (
              <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <CreditCard className="h-6 w-6 text-teal-500" /> Final Checkout
                </h2>

                {type === 'cab' && (
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 mb-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-lg">
                        {(currentUser?.name || passengersData[0]?.firstName || 'R').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Rider from dashboard</p>
                        <h3 className="font-black text-slate-900 text-lg mt-1">
                          {currentUser?.name || `${passengersData[0]?.firstName} ${passengersData[0]?.lastName}`.trim() || 'Signed-in rider'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {currentUser?.email || passengersData[0]?.email || 'Sign in to use your saved profile'}
                          {(currentUser?.phone || passengersData[0]?.phone) ? ` · ${currentUser?.phone || passengersData[0]?.phone}` : ''}
                        </p>
                        <p className="text-xs text-slate-600 mt-3">
                          Choose payment mode below. After payment, FlyEasy assigns your driver, pickup ETA, and ride OTP.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Invoice Breakdown</h3>

                  {type === 'hotel' ? (
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-slate-600 font-medium flex items-center gap-2"><Building className="w-3 h-3 text-slate-400" /> Accommodation ({hotelNightsParam} night{Number(hotelNightsParam) > 1 ? 's' : ''})</span>
                      <span className="text-slate-900 font-bold">₹{(baseFare).toLocaleString()}</span>
                    </div>
                  ) : type === 'cab' ? (
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-slate-600 font-medium flex items-center gap-2"><Car className="w-3 h-3 text-slate-400" /> Ride fare</span>
                      <span className="text-slate-900 font-bold">₹{baseFare.toLocaleString()}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-slate-600 font-medium flex items-center gap-2"><Plane className="w-3 h-3 text-slate-400" /> Outbound Base Fare ({passengers}x)</span>
                      <span className="text-slate-900 font-bold">₹{(baseFare * (type === 'flight' ? passengers : 1)).toLocaleString()}</span>
                    </div>
                  )}
                  {outboundSeatPrice > 0 && (
                    <div className="flex justify-between text-xs mb-3 pl-5">
                      <span className="text-amber-600">Seat Surcharge [{selectedSeats.map(s => s.id).join(', ')}]</span>
                      <span className="font-bold text-amber-600">+₹{outboundSeatPrice.toLocaleString()}</span>
                    </div>
                  )}

                  {/* Return Row */}
                  {isRoundTrip && (
                    <>
                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-slate-600 font-medium flex items-center gap-2"><Plane className="w-3 h-3 text-slate-400 rotate-180" /> Return Base Fare ({passengers}x)</span>
                        <span className="font-bold text-slate-900">₹{((returnFlight?.prices?.[returnCabinClass] || returnFlight?.price || 0) * passengers).toLocaleString()}</span>
                      </div>
                      {returnSeatPrice > 0 && (
                        <div className="flex justify-between text-xs mb-3 pl-5">
                          <span className="text-amber-600">Seat Surcharge [{selectedReturnSeats.map(s => s.id).join(', ')}]</span>
                          <span className="font-bold text-amber-600">+₹{returnSeatPrice.toLocaleString()}</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Taxes Row */}
                  <div className="flex justify-between text-sm mb-4 border-t border-slate-200 mt-4 pt-4">
                    <span className="text-slate-500 font-medium">Taxes & Platform Fees (18%)</span>
                    <span className="text-slate-500">₹{taxes.toLocaleString()}</span>
                  </div>

                  {/* Grand Total Row */}
                  <div className="flex justify-between items-end border-t border-slate-200 pt-4 mt-2">
                    <span className="text-sm font-bold text-slate-900">Total to Pay</span>
                    <span className="text-3xl font-black text-teal-600">₹{total.toLocaleString()}</span>
                  </div>
                </div>

                {paymentError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <p className="text-sm text-red-700">{paymentError}</p>
                  </div>
                )}

                <div className={`grid gap-3 mb-8 ${type === 'hotel' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'}`}>
                  <button type="button" onClick={() => setSelectedPaymentMethod('upi')} disabled={total > 100000}
                    className={`p-4 rounded-xl text-left border-2 font-bold transition-colors relative flex flex-col justify-center ${selectedPaymentMethod === 'upi' ? 'bg-teal-50 border-teal-500 text-teal-700' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'} ${total > 100000 ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}>
                    <span>📱 UPI</span>
                    {total > 100000 && <span className="text-[10px] font-semibold text-rose-500 mt-1 whitespace-nowrap">Limit: ₹1,00,000 max</span>}
                  </button>
                  <button type="button" onClick={() => setSelectedPaymentMethod('card')}
                    className={`p-4 rounded-xl text-left border-2 font-bold transition-colors flex flex-col justify-center ${selectedPaymentMethod === 'card' ? 'bg-teal-50 border-teal-500 text-teal-700' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}>
                    <span>💳 Card / EMI</span>
                  </button>
                  {type === 'hotel' && (
                    <button type="button" onClick={() => setSelectedPaymentMethod('pay_at_property')}
                      className={`p-4 rounded-xl text-left border-2 font-bold transition-colors flex flex-col justify-center ${selectedPaymentMethod === 'pay_at_property' ? 'bg-amber-50 border-amber-500 text-amber-700' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}>
                      <span>Pay at Property</span>
                      <span className="text-[10px] font-semibold mt-1">Confirm now, pay at check-in</span>
                    </button>
                  )}
                </div>

                <div className="flex gap-4">
                  <button type="button" onClick={() => type === 'cab' ? navigate(-1) : goBack()} disabled={paymentLoading || bookingStatus === 'processing'} className="py-4 px-6 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors">Back</button>
                  <button onClick={selectedPaymentMethod === 'pay_at_property' ? handlePayAtPropertyBooking : handleRazorpayPayment} disabled={paymentLoading || bookingStatus === 'processing'} className="flex-1 py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-500/30 transition-all active:scale-95 disabled:opacity-70">
                    {bookingStatus === 'processing' ? <Loader2 className="w-5 h-5 animate-spin" /> : (paymentLoading ? 'Confirming...' : selectedPaymentMethod === 'pay_at_property' ? 'Confirm Booking' : type === 'cab' ? 'Confirm Ride & Pay' : 'Pay Safely')}
                  </button>
                </div>

                {bookingStatus === 'server_error' && (
                  <div className="mt-8 p-6 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-4 animate-in fade-in">
                    <AlertCircle className="h-6 w-6 text-amber-600 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-amber-900 mb-1">Payment Successful, but Booking Delayed</h4>
                      <p className="text-sm text-amber-700 leading-relaxed mb-3">
                        We've received your payment of <strong>₹{total.toLocaleString()}</strong> (Ref: {paymentId}), but we encountered a technical hiccup while saving your booking details.
                      </p>
                      <p className="text-sm text-amber-700 font-bold mb-4">Don't worry, your seat is reserved. Our team will manually confirm your booking within 2 hours.</p>
                      <div className="flex gap-3">
                        <Link to="/" className="text-xs bg-amber-200 text-amber-900 px-3 py-2 rounded-lg font-bold hover:bg-amber-300 transition-colors">Return Home</Link>
                        <button onClick={() => window.location.reload()} className="text-xs bg-white text-amber-900 border border-amber-300 px-3 py-2 rounded-lg font-bold hover:bg-amber-50 transition-colors">Retry Saving</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Sticky Side Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4 pb-4 border-b border-gray-100">Booking Summary</h3>

              {/* ── FLIGHT Summary ── */}
              {type === 'flight' && (
                <>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-2 bg-gray-50 rounded-lg shrink-0">
                      <Plane className="w-6 h-6 text-slate-400 tilt" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase">Outbound</p>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{outboundFlight?.fromCode} to {outboundFlight?.toCode}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">{cabinLabels[cabinClass]}</p>
                    </div>
                  </div>

                  {isRoundTrip && returnFlight && (
                    <div className="flex items-start gap-4 mb-4 pt-4 border-t border-dashed border-gray-100">
                      <div className="p-2 bg-gray-50 rounded-lg shrink-0">
                        <Plane className="w-6 h-6 text-slate-400 rotate-180" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase">Return</p>
                        <p className="font-bold text-slate-900 text-sm mt-0.5">{returnFlight.fromCode} to {returnFlight.toCode}</p>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">{cabinLabels[returnCabinClass]}</p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── HOTEL Summary ── */}
              {type === 'hotel' && item && (
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-2 bg-emerald-50 rounded-lg shrink-0">
                    <Building className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{item.city}{item.stars ? ` · ${item.stars}★` : ''}</p>
                    {item.propertyType && (
                      <p className="text-xs text-slate-400 mt-0.5">{item.propertyType}</p>
                    )}
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-400">Price per night</p>
                      <p className="text-lg font-bold text-emerald-600">{item.currency || '₹'}{item.pricePerNight?.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ── CAB Summary ── */}
              {type === 'cab' && item && (
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-2 bg-amber-50 rounded-lg shrink-0">
                    <Car className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{item.type}{item.driver ? ` · ${item.driver}` : ''}</p>
                    {(cabPickup || cabDropoff) && (
                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        {cabPickup && <p><span className="font-bold text-slate-800">Pickup:</span> {cabPickup}</p>}
                        {cabDropoff && <p><span className="font-bold text-slate-800">Drop-off:</span> {cabDropoff}</p>}
                        {cabDistance && <p><span className="font-bold text-slate-800">Distance:</span> {cabDistance} km</p>}
                      </div>
                    )}
                    {cabFare && (
                      <div className="mt-2 pt-2 border-t border-gray-100">
                        <p className="text-xs text-gray-400">Ride Fare</p>
                        <p className="text-lg font-bold text-amber-600">₹{Number(cabFare).toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {isDetailsStep || isSeatOutbound || isSeatReturn ? (
                <div className="mt-8 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Estimated Total</p>
                  <p className="text-3xl font-black text-slate-900">₹{total.toLocaleString()}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default BookingPage;
