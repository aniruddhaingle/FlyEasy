import React from 'react';
import { Plane } from 'lucide-react';
import AirlineLogo from '../common/AirlineLogo';

interface TicketPDFProps {
  bookingRef: string;
  passengerName: string;
  flight: any;
  cabinClass: string;
  seat: string;
  date?: string;
  type?: 'Outbound' | 'Return';
}

const TicketPDF: React.FC<TicketPDFProps> = ({ bookingRef, passengerName, flight, cabinClass, seat, date, type = 'Outbound' }) => {
  if (!flight) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 w-[800px] flex overflow-hidden font-sans relative text-slate-800">
      
      {/* Left Main Section */}
      <div className="flex-1 p-6 border-r-2 border-dashed border-gray-300 relative bg-gradient-to-br from-slate-50 to-white">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-gray-200 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-lg border border-gray-100 flex items-center justify-center p-1 shadow-sm">
              <AirlineLogo airline={flight.airline} fallback={flight.airlineLogo} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">{flight.airline}</h2>
              <p className="text-xs font-bold text-gray-500 tracking-widest uppercase">Boarding Pass</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">Booking Ref</p>
            <p className="text-xl font-mono font-bold text-teal-600">{bookingRef}</p>
          </div>
        </div>

        {/* Passenger Info */}
        <div className="mb-6">
          <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">Passenger Name</p>
          <p className="text-lg font-black text-slate-900 uppercase">{passengerName}</p>
        </div>

        {/* Route Info */}
        <div className="flex items-center justify-between mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="w-32">
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">From</p>
            <h3 className="text-4xl font-black text-slate-900">{flight.fromCode}</h3>
            <p className="text-xs font-bold text-gray-500 truncate mt-1">{flight.from}</p>
            <p className="text-sm font-black text-slate-800 mt-2">{flight.departureTime}</p>
          </div>

          <div className="flex-1 flex flex-col items-center px-4 relative">
            <p className="text-xs font-bold text-gray-400 mb-2">{flight.duration} {flight.stops > 0 ? `(${flight.stops} Stop)` : '(Direct)'}</p>
            <div className="w-full h-[2px] bg-gray-300 relative flex items-center justify-center rounded-full">
               <Plane className="absolute right-0 top-1/2 -translate-y-1/2 h-5 w-5 text-teal-500 rotate-90 transform translate-x-3 bg-slate-50 px-0.5" />
            </div>
            <p className="text-[10px] font-bold text-teal-600 mt-3 tracking-widest uppercase">{type} FLIGHT</p>
          </div>

          <div className="w-32 text-right">
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">To</p>
            <h3 className="text-4xl font-black text-slate-900">{flight.toCode}</h3>
            <p className="text-xs font-bold text-gray-500 truncate mt-1">{flight.to}</p>
            <p className="text-sm font-black text-slate-800 mt-2">{flight.arrivalTime}</p>
          </div>
        </div>

        {/* Details Footer */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">Flight</p>
            <p className="text-lg font-bold text-slate-900">{flight.flightNumber}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">Date</p>
            <p className="text-lg font-bold text-slate-900">{date || 'TBD'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">Class</p>
            <p className="text-lg font-bold text-slate-900 capitalize">{cabinClass}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-teal-500 tracking-wider uppercase mb-1">Seat</p>
            <p className="text-2xl font-black text-teal-600">{seat}</p>
          </div>
        </div>

      </div>

      {/* Right Stub Section */}
      <div className="w-64 bg-teal-500 p-6 flex flex-col justify-between text-white relative">
        <div className="absolute top-0 bottom-0 -left-1 flex flex-col justify-between py-2">
            {[...Array(12)].map((_, i) => <div key={i} className="w-2 h-2 rounded-full bg-white"/>)}
        </div>

        <div>
          <h2 className="text-xl font-black tracking-tight">{flight.airline}</h2>
          <p className="text-[10px] font-bold text-teal-200 tracking-widest uppercase mb-4">Boarding Pass</p>
          
          <div className="mb-4">
            <p className="text-[10px] font-bold text-teal-200 tracking-wider uppercase">Name</p>
            <p className="text-sm font-bold uppercase truncate">{passengerName}</p>
          </div>

          <div className="flex justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold text-teal-200 tracking-wider uppercase">From</p>
              <p className="text-lg font-black">{flight.fromCode}</p>
            </div>
            <div className="px-2 pt-1"><Plane className="w-4 h-4 text-teal-200" /></div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-teal-200 tracking-wider uppercase">To</p>
              <p className="text-lg font-black">{flight.toCode}</p>
            </div>
          </div>

          <div className="flex justify-between">
            <div>
              <p className="text-[10px] font-bold text-teal-200 tracking-wider uppercase">Seat</p>
              <p className="text-xl font-black">{seat}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-teal-200 tracking-wider uppercase">Class</p>
              <p className="text-sm font-bold capitalize">{cabinClass}</p>
            </div>
          </div>
        </div>

        {/* Dummy Barcode */}
        <div className="mt-6 bg-white p-2 rounded-lg text-center">
            <div className="flex justify-between h-10 px-1 opacity-80 backdrop-grayscale">
                {[...Array(30)].map((_, i) => (
                    <div key={i} className="bg-black h-full" style={{ width: `${Math.random() * 4 + 1}px` }} />
                ))}
            </div>
            <p className="text-[8px] font-mono font-bold text-slate-800 mt-1 tracking-widest">{bookingRef}-{seat}</p>
        </div>

      </div>

    </div>
  );
};

export default TicketPDF;
