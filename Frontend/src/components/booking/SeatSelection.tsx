import React, { useState, useMemo } from 'react';

// ─── Seat type definitions ───────────────────────────────
type SeatCategory = 'standard' | 'premium' | 'business' | 'first' | 'occupied';
type CabinClass = 'economy' | 'premium' | 'business' | 'first';

interface SeatInfo {
  id: string;       // e.g. "1A"
  row: number;
  col: string;
  category: SeatCategory;
  price: number;    // surcharge on top of base fare
  label: string;
  isUpgrade: boolean; 
  isDowngrade?: boolean;
}

interface SeatSelectionProps {
  baseFare: number;
  cabinClass?: CabinClass;
  onSelect: (seats: SeatInfo[]) => void;
  selectedSeats?: SeatInfo[];
  maxSeats?: number;
  totalRows?: number;
  occupiedSeatIds?: string[]; // real booked seats from the database
}

// ─── Constants & Layout config ──────────────────────────────────
const SECTIONS = [
  { class: 'first' as const, name: 'First Class', startRow: 1, endRow: 2, cols: ['A', 'D', 'F'], labels: { A: 'Suite', D: 'Suite', F: 'Suite' } },
  { class: 'business' as const, name: 'Business Class', startRow: 3, endRow: 6, cols: ['A', 'C', 'D', 'F'], labels: { A: 'Window', C: 'Aisle', D: 'Aisle', F: 'Window' } },
  { class: 'premium' as const, name: 'Premium Economy', startRow: 7, endRow: 10, cols: ['A', 'B', 'C', 'D', 'E', 'F'], labels: { A: 'Window', B: 'Middle', C: 'Aisle', D: 'Aisle', E: 'Middle', F: 'Window' } },
  { class: 'standard' as const, name: 'Economy', startRow: 11, endRow: 32, cols: ['A', 'B', 'C', 'D', 'E', 'F'], labels: { A: 'Window', B: 'Middle', C: 'Aisle', D: 'Aisle', E: 'Middle', F: 'Window' } },
];

const SURCHARGES: Record<SeatCategory, number> = {
  first: 45000,
  business: 18000,
  premium: 2500,
  standard: 0,
  occupied: 0,
};

const CLASS_LEVELS: Record<string, number> = {
  economy: 0, standard: 0,
  premium: 1,
  business: 2,
  first: 3
};

const MAX_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];

// ─── Build seat map ──────────────────────────────────────
const buildSeatMap = (userClass: CabinClass = 'economy', occupiedSet: Set<string>): SeatInfo[][] => {
  const rows: SeatInfo[][] = [];

  for (let r = 1; r <= 32; r++) {
    const row: SeatInfo[] = [];
    const section = SECTIONS.find(s => r >= s.startRow && r <= s.endRow)!;
    
    for (const c of MAX_COLS) {
      if (!section.cols.includes(c)) {
        // Missing seat to create layout gaps (like 1-2 or 2-2)
        row.push({} as SeatInfo); // empty placeholder
        continue;
      }

      const seatId = `${r}${c}`;
      const isOccupied = occupiedSet.has(seatId);
      const seatCategory = isOccupied ? 'occupied' : section.class;
      
      const userLevel = CLASS_LEVELS[userClass];
      const seatLevel = CLASS_LEVELS[seatCategory] || 0;
      const isUpgrade = seatLevel > userLevel;
      const isDowngrade = seatCategory !== 'occupied' && seatLevel < userLevel;

      let surcharge = 0;
      if (!isOccupied) {
        // Only charge surcharge if they are upgrading to a higher class.
        // E.g. an Economy passenger picking a Business seat pays Business surcharge.
        // A Business passenger picking a Business seat pays 0 surcharge (included in base fare).
        if (isUpgrade) {
          surcharge = SURCHARGES[seatCategory];
        } else if (seatCategory === 'premium' && userClass === 'economy') {
           surcharge = SURCHARGES.premium;
        } else if (c === 'A' || c === 'F') { // Window seat markup for same class
          surcharge = 500;
        } else if (c === 'C' || c === 'D') { // Aisle seat markup
          surcharge = 250;
        }
      }

      row.push({
        id: seatId,
        row: r,
        col: c,
        category: seatCategory,
        price: surcharge,
        label: isOccupied ? 'Occupied' : isDowngrade ? 'Class Unavailable' : `${section.name} · ${section.labels[c as keyof typeof section.labels]}`,
        isUpgrade,
        isDowngrade
      });
    }
    rows.push(row);
  }
  return rows;
};

// ─── Styles per category ─────────────────────────────────
const seatStyles: Record<string, { bg: string; border: string; text: string; hoverBg: string }> = {
  standard: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    hoverBg: 'hover:bg-emerald-100 hover:border-emerald-400',
  },
  premium: {
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-700',
    hoverBg: 'hover:bg-violet-100 hover:border-violet-500',
  },
  business: {
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-700',
    hoverBg: 'hover:bg-amber-100 hover:border-amber-500',
  },
  first: {
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-700',
    hoverBg: 'hover:bg-rose-100 hover:border-rose-500',
  },
  occupied: {
    bg: 'bg-gray-100',
    border: 'border-gray-200',
    text: 'text-gray-300',
    hoverBg: '',
  },
};

// ─── Component ───────────────────────────────────────────
const SeatSelection: React.FC<SeatSelectionProps> = ({
  baseFare,
  cabinClass = 'economy',
  onSelect,
  selectedSeats = [],
  maxSeats = 1,
  occupiedSeatIds = [],
}) => {
  const [hoveredSeat, setHoveredSeat] = useState<SeatInfo | null>(null);
  const occupiedSet = useMemo(() => new Set(occupiedSeatIds), [occupiedSeatIds]);
  const seatMap = useMemo(() => buildSeatMap(cabinClass, occupiedSet), [cabinClass, occupiedSet]);

  const handleClick = (seat: SeatInfo) => {
    if (!seat.id || seat.category === 'occupied' || seat.isDowngrade) return;
    
    const isAlreadySelected = selectedSeats.some(s => s.id === seat.id);
    
    if (isAlreadySelected) {
      onSelect(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length < maxSeats) {
        onSelect([...selectedSeats, seat]);
      } else {
        if (maxSeats === 1) {
          onSelect([seat]);
        } else {
          onSelect([...selectedSeats.slice(1), seat]);
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-md border border-gray-100">
      {/* Header */}
      <h2 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <svg className="h-5 w-5 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M4 9h16" />
          <path d="M12 5v16" />
        </svg>
        Choose Your Seat
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        Your booking class: <span className="font-bold text-gray-700 capitalize">{cabinClass}</span>. 
        Upgrades to higher cabins are strictly subject to surcharges.
      </p>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-xs font-semibold">
        {([
          { cat: 'standard', label: 'Economy', dot: 'bg-emerald-400' },
          { cat: 'premium', label: 'Premium', dot: 'bg-violet-400' },
          { cat: 'business', label: 'Business', dot: 'bg-amber-400' },
          { cat: 'first', label: 'First Class', dot: 'bg-rose-400' },
          { cat: 'occupied', label: 'Occupied', dot: 'bg-gray-300' },
        ] as const).map(l => (
          <div key={l.cat} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm ${l.dot}`} />
            <span className="text-gray-600">{l.label}</span>
          </div>
        ))}
      </div>

      {/* Aircraft body */}
      <div className="relative max-w-md mx-auto">
        {/* Nose */}
        <div className="flex justify-center mb-2">
          <div className="w-32 h-10 rounded-t-[60px] bg-gradient-to-b from-slate-200 to-slate-100 border border-b-0 border-gray-200 flex items-end justify-center pb-1">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Front</span>
          </div>
        </div>

        {/* Fuselage */}
        <div className="bg-gradient-to-b from-slate-50 to-white border border-gray-200 rounded-lg px-3 py-4 overflow-y-auto max-h-[500px] scrollbar-thin">
          {/* Column headers */}
          <div className="flex items-center justify-center gap-1 mb-2 sticky top-0 bg-white/90 backdrop-blur-sm py-1 z-10 border-b border-gray-100">
            <span className="w-7 text-center text-[9px] font-bold text-gray-300" />
            {MAX_COLS.map((c, i) => (
              <React.Fragment key={c}>
                <span className="w-9 text-center text-[10px] font-bold text-gray-400">{c}</span>
                {i === 2 && <span className="w-5 text-center text-[8px] text-gray-300"></span>}
              </React.Fragment>
            ))}
          </div>

          {/* Rows */}
          {seatMap.map((row, ri) => {
            const rowNum = ri + 1;
            // Check if section changed
            const currentSection = SECTIONS.find(s => rowNum >= s.startRow && rowNum <= s.endRow);
            const prevSection = ri > 0 ? SECTIONS.find(s => (rowNum - 1) >= s.startRow && (rowNum - 1) <= s.endRow) : null;
            
            const isNewSection = currentSection && (!prevSection || currentSection.class !== prevSection.class);

            let rowClass = "flex items-center justify-center gap-1 mb-1";
            if (currentSection?.class === 'first' || currentSection?.class === 'business') {
                rowClass += " mb-3"; // more legroom spacing visually
            }

            return (
              <React.Fragment key={rowNum}>
                {isNewSection && (
                  <div className="flex items-center justify-center my-4 relative">
                    <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                    <span className="bg-slate-50 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest relative z-10 border border-gray-200 rounded-full shadow-sm">
                      ━ {currentSection.name} ━
                    </span>
                  </div>
                )}
                
                <div className={rowClass}>
                  <span className="w-7 text-center text-[10px] font-bold text-gray-300">{rowNum}</span>
                  {row.map((seat, ci) => {
                    const isEmpty = !seat.id;

                    if (isEmpty) {
                      return <span key={`empty-${ci}`} className="w-9 h-9" />; // Spacer block
                    }

                    const isSelected = selectedSeats.some(s => s.id === seat.id);
                    const isHovered = hoveredSeat?.id === seat.id;
                    const style = seatStyles[seat.category];

                    // Make suites larger or different shape
                    let seatClasses = "relative w-9 h-9 rounded-lg border-2 text-[10px] font-bold transition-all duration-200 flex items-center justify-center";
                    if (seat.category === 'first') seatClasses = "relative w-10 h-10 rounded-xl border-[3px] text-[11px] font-bold transition-all duration-200 flex items-center justify-center";
                    if (seat.category === 'business') seatClasses = "relative w-9 h-10 rounded-xl border-2 text-[10px] font-bold transition-all duration-200 flex items-center justify-center";

                    return (
                      <React.Fragment key={seat.id}>
                        <button
                          type="button"
                          disabled={seat.category === 'occupied' || seat.isDowngrade}
                          onClick={() => handleClick(seat)}
                          onMouseEnter={() => setHoveredSeat(seat)}
                          onMouseLeave={() => setHoveredSeat(null)}
                          className={`
                            ${seatClasses}
                            ${isSelected
                              ? 'bg-gradient-to-br from-teal-500 to-cyan-500 border-teal-400 text-white shadow-lg shadow-teal-500/30 scale-110 z-10'
                              : `${style.bg} ${style.border} ${style.text} ${style.hoverBg}`
                            }
                            ${(seat.category === 'occupied' || seat.isDowngrade) ? 'cursor-not-allowed opacity-40 grayscale-[0.5]' : 'cursor-pointer'}
                            ${isHovered && seat.category !== 'occupied' && !seat.isDowngrade && !isSelected ? 'scale-110 z-10 shadow-md' : ''}
                            ${seat.isUpgrade && seat.category !== 'occupied' && !seat.isDowngrade && !isSelected ? 'shadow-inner' : ''}
                          `}
                        >
                          {isSelected ? '✓' : seat.category === 'occupied' ? '✕' : seat.col}
                          {seat.isUpgrade && !isSelected && seat.category !== 'occupied' && !seat.isDowngrade && (
                             <div className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border border-white"></div>
                          )}
                        </button>

                        {/* Aisle gap between C and D */}
                        {ci === 2 && <span className="w-5" />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Tail */}
        <div className="flex justify-center mt-2">
          <div className="w-32 h-6 rounded-b-[40px] bg-gradient-to-t from-slate-200 to-slate-100 border border-t-0 border-gray-200 flex items-start justify-center pt-0.5">
            <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Rear</span>
          </div>
        </div>
      </div>

      {/* Selected seat info bar */}
      <div className={`mt-6 rounded-xl p-4 border transition-all duration-300 ${
        selectedSeats.length > 0
          ? 'bg-teal-50 border-teal-200'
          : 'bg-gray-50 border-gray-200'
      }`}>
        {selectedSeats.length > 0 ? (
          <div className="flex flex-col gap-3">
             <div className="flex justify-between items-center text-sm font-bold border-b border-teal-100 pb-2">
                 <span className="text-teal-800">Seats Selected: {selectedSeats.length} / {maxSeats}</span>
                 <span className="text-teal-800">Total Surcharge: ₹{selectedSeats.reduce((acc, s) => acc + s.price, 0).toLocaleString()}</span>
             </div>
             {selectedSeats.map(selectedSeat => (
                 <div key={selectedSeat.id} className="flex items-center justify-between flex-wrap gap-3 py-1">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                       {selectedSeat.id}
                     </div>
                     <div>
                       <p className="font-bold text-gray-900 text-sm hidden md:block">{selectedSeat.label}</p>
                       <p className="font-bold text-gray-900 text-sm md:hidden">{selectedSeat.label.split('·')[0]}</p>
                       <p className="text-[11px] text-gray-400">Row {selectedSeat.row} · Seat {selectedSeat.col}</p>
                     </div>
                   </div>
                   <div className="text-right">
                     {selectedSeat.price > 0 ? (
                       <>
                         <p className="text-xs text-rose-500 font-semibold">{selectedSeat.isUpgrade ? 'Class Upgrade Surcharge' : 'Seat choice surcharge'}</p>
                         <p className="font-extrabold text-teal-600 text-lg">+₹{selectedSeat.price.toLocaleString()}</p>
                       </>
                     ) : (
                       <p className="font-bold text-emerald-600 text-sm mt-1">Included in fare ✓</p>
                     )}
                   </div>
                 </div>
             ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center">No seat selected — select up to {maxSeats} seat{maxSeats > 1 ? 's' : ''} or skip this step to be automatically assigned</p>
        )}
      </div>

      {/* Hover tooltip */}
      {hoveredSeat && hoveredSeat.category !== 'occupied' && !hoveredSeat.isDowngrade && !selectedSeats.some(s => s.id === hoveredSeat.id) && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-2xl z-50 flex items-center gap-2 animate-bounce-once pointer-events-none whitespace-nowrap">
          <span>Seat {hoveredSeat.id}</span>
          <span className="text-gray-400">·</span>
          <span className="text-teal-300">{hoveredSeat.label.split(' · ')[0]}</span>
          <span className="text-gray-400">·</span>
          <span className="text-amber-300">
            {hoveredSeat.price > 0 ? `+₹${hoveredSeat.price.toLocaleString()}` : 'Free'}
          </span>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;
