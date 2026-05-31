import jsPDF from 'jspdf';

interface TicketPassenger {
  name: string;
  email?: string;
  phone?: string;
  outboundSeat?: string;
  returnSeat?: string;
}

interface TicketFlight {
  airline?: string;
  flightNumber?: string;
  from?: string;
  fromCode?: string;
  to?: string;
  toCode?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  stops?: number;
  date?: string | Date;
  cabinClass?: string;
}

export interface FlightTicketInput {
  bookingReference: string;
  transactionId?: string;
  issuedAt?: string | Date;
  status?: string;
  tripType?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  passengers: TicketPassenger[];
  outbound: TicketFlight;
  inbound?: TicketFlight;
  baseFare: number;
  seatSurcharge?: number;
  taxes: number;
  total: number;
}

const NAVY: [number, number, number] = [15, 23, 42];
const TEAL: [number, number, number] = [13, 148, 136];
const SLATE: [number, number, number] = [71, 85, 105];
const BORDER: [number, number, number] = [226, 232, 240];
const LIGHT: [number, number, number] = [248, 250, 252];

const clean = (value: unknown, fallback = '-') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const titleCase = (value: string | undefined) =>
  clean(value).replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value: string | Date | undefined) => {
  if (!value) return 'To be advised';
  // Treat date-only strings ('yyyy-MM-dd') as local time.
  // new Date('2026-05-31') is UTC midnight = May 30 in IST. Appending T00:00:00 forces local-time parsing.
  const date = value instanceof Date ? value
    : (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
      ? new Date(value + 'T00:00:00')
      : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
};

const money = (amount: number) => `INR ${Math.max(0, amount || 0).toLocaleString('en-IN')}`;

export const downloadFlightTicketPdf = (ticket: FlightTicketInput) => {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = width - margin * 2;
  const footerTop = height - 48;
  let y = 0;

  pdf.setProperties({
    title: `FlyEasy e-ticket ${ticket.bookingReference}`,
    subject: 'Electronic Ticket and Itinerary Receipt',
    author: 'FlyEasy',
    creator: 'FlyEasy Booking Platform',
  });

  const drawHeader = (continued = false) => {
    pdf.setFillColor(...NAVY);
    pdf.rect(0, 0, width, 84, 'F');
    pdf.setFillColor(...TEAL);
    pdf.rect(0, 84, width, 4, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(25);
    pdf.setTextColor(255, 255, 255);
    pdf.text('FlyEasy', margin, 37);
    pdf.setFontSize(10);
    pdf.setTextColor(203, 213, 225);
    pdf.text(continued ? 'E-TICKET / ITINERARY RECEIPT - CONTINUED' : 'E-TICKET / ITINERARY RECEIPT', margin, 57);
    if (!continued) {
      pdf.setFillColor(...TEAL);
      pdf.roundedRect(width - margin - 100, 25, 100, 30, 6, 6, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.text(clean(ticket.status, 'Confirmed').toUpperCase(), width - margin - 50, 44, { align: 'center' });
    }
    y = 112;
  };

  const ensureSpace = (space: number) => {
    if (y + space <= footerTop - 12) return;
    pdf.addPage();
    drawHeader(true);
  };

  const sectionTitle = (title: string) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(...NAVY);
    pdf.text(title.toUpperCase(), margin, y);
    y += 12;
  };

  const drawSummaryItem = (label: string, value: string, x: number, itemWidth: number) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text(label.toUpperCase(), x, y + 17);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(...NAVY);
    pdf.text(pdf.splitTextToSize(value, itemWidth)[0], x, y + 34);
  };

  const drawFlight = (flight: TicketFlight, label: string) => {
    ensureSpace(102);
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(...BORDER);
    pdf.roundedRect(margin, y, contentWidth, 90, 6, 6, 'FD');
    pdf.setFillColor(...TEAL);
    pdf.rect(margin, y, 4, 90, 'F');

    pdf.setFillColor(236, 253, 250);
    pdf.roundedRect(margin + 16, y + 12, 66, 17, 4, 4, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(...TEAL);
    pdf.text(label.toUpperCase(), margin + 49, y + 23, { align: 'center' });
    pdf.setFontSize(9);
    pdf.setTextColor(...NAVY);
    pdf.text(`${clean(flight.airline, 'Airline')}  |  ${clean(flight.flightNumber)}`, margin + 95, y + 23);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...SLATE);
    pdf.text(formatDate(flight.date), width - margin - 14, y + 23, { align: 'right' });

    const departureX = margin + 22;
    const arrivalX = width - margin - 130;
    const routeMidpoint = (departureX + arrivalX + 70) / 2;
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...NAVY);
    pdf.setFontSize(18);
    pdf.text(clean(flight.departureTime, '--:--'), departureX, y + 55);
    pdf.text(clean(flight.arrivalTime, '--:--'), arrivalX, y + 55);
    pdf.setFontSize(13);
    pdf.text(clean(flight.fromCode, 'DEP'), departureX, y + 73);
    pdf.text(clean(flight.toCode, 'ARR'), arrivalX, y + 73);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(...SLATE);
    pdf.text(clean(flight.from), departureX + 38, y + 73);
    pdf.text(clean(flight.to), arrivalX + 37, y + 73);

    pdf.setDrawColor(148, 163, 184);
    pdf.line(departureX + 106, y + 54, arrivalX - 18, y + 54);
    pdf.setFillColor(...TEAL);
    pdf.triangle(arrivalX - 18, y + 54, arrivalX - 25, y + 50, arrivalX - 25, y + 58, 'F');
    pdf.setFontSize(7);
    pdf.setTextColor(...SLATE);
    const stopLabel = flight.stops && flight.stops > 0 ? `${flight.stops} stop${flight.stops > 1 ? 's' : ''}` : 'Non-stop';
    pdf.text(`${clean(flight.duration)}  |  ${stopLabel}`, routeMidpoint, y + 47, { align: 'center' });
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...TEAL);
    pdf.text(titleCase(flight.cabinClass), routeMidpoint, y + 68, { align: 'center' });
    y += 101;
  };

  drawHeader();

  pdf.setFillColor(...LIGHT);
  pdf.setDrawColor(...BORDER);
  pdf.roundedRect(margin, y, contentWidth, 57, 6, 6, 'FD');
  const summaryWidth = (contentWidth - 36) / 4;
  const fields = [
    ['Booking reference (PNR)', ticket.bookingReference],
    ['Issued on', formatDate(ticket.issuedAt || new Date())],
    ['Trip type', clean(ticket.tripType, ticket.inbound ? 'Round trip' : 'One way')],
    ['Payment status', titleCase(ticket.paymentStatus || 'Paid')],
  ];
  fields.forEach(([label, value], index) =>
    drawSummaryItem(label, value, margin + 13 + index * summaryWidth, summaryWidth - 10));
  y += 76;

  sectionTitle('Flight Itinerary');
  drawFlight(ticket.outbound, 'Outbound');
  if (ticket.inbound) drawFlight(ticket.inbound, 'Return');

  ensureSpace(45 + Math.max(ticket.passengers.length, 1) * 24);
  sectionTitle('Passenger Details');
  pdf.setFillColor(...LIGHT);
  pdf.rect(margin, y, contentWidth, 22, 'F');
  const columns = [margin + 12, margin + 37, margin + 235, margin + 353, margin + 440];
  ['#', 'Passenger name', 'Outbound seat', 'Return seat', 'Cabin'].forEach((heading, index) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.setTextColor(...SLATE);
    pdf.text(heading.toUpperCase(), columns[index], y + 14);
  });
  y += 22;
  const passengerRows = ticket.passengers.length ? ticket.passengers : [{ name: 'Lead passenger' }];
  passengerRows.forEach((passenger, index) => {
    ensureSpace(26);
    pdf.setDrawColor(...BORDER);
    pdf.line(margin, y + 23, margin + contentWidth, y + 23);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...NAVY);
    pdf.text(String(index + 1), columns[0], y + 15);
    pdf.setFont('helvetica', 'bold');
    pdf.text(pdf.splitTextToSize(clean(passenger.name).toUpperCase(), 180)[0], columns[1], y + 15);
    pdf.setFont('helvetica', 'normal');
    pdf.text(clean(passenger.outboundSeat, 'Assigned at check-in'), columns[2], y + 15);
    pdf.text(ticket.inbound ? clean(passenger.returnSeat, 'At check-in') : '-', columns[3], y + 15);
    pdf.text(titleCase(ticket.outbound.cabinClass), columns[4], y + 15);
    y += 24;
  });
  y += 16;

  ensureSpace(125);
  sectionTitle('Payment Receipt');
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(...BORDER);
  pdf.roundedRect(margin, y, contentWidth, 104, 6, 6, 'FD');
  const receiptRows: [string, string][] = [
    [`Fare (${passengerRows.length} passenger${passengerRows.length === 1 ? '' : 's'})`, money(ticket.baseFare)],
    ['Seat selection and add-ons', money(ticket.seatSurcharge || 0)],
    ['Taxes and fees (GST)', money(ticket.taxes)],
  ];
  let rowY = y + 19;
  receiptRows.forEach(([label, amount]) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...SLATE);
    pdf.text(label, margin + 14, rowY);
    pdf.text(amount, margin + contentWidth - 14, rowY, { align: 'right' });
    rowY += 17;
  });
  pdf.setDrawColor(...BORDER);
  pdf.line(margin + 14, rowY - 5, margin + contentWidth - 14, rowY - 5);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(...NAVY);
  pdf.text('TOTAL PAID', margin + 14, rowY + 14);
  pdf.setTextColor(...TEAL);
  pdf.text(money(ticket.total), margin + contentWidth - 14, rowY + 14, { align: 'right' });
  y += 118;

  ensureSpace(100);
  sectionTitle('Payment And Travel Information');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...SLATE);
  const transaction = ticket.transactionId ? `Payment transaction: ${ticket.transactionId}` : 'Payment confirmed online';
  const method = ticket.paymentMethod ? `Payment method: ${titleCase(ticket.paymentMethod)}` : '';
  pdf.text([transaction, method].filter(Boolean).join('  |  '), margin, y + 4);
  const instructions = [
    'Carry valid government-issued photo identification matching the passenger name.',
    'This e-ticket confirms your reservation; the airline issues a boarding pass after check-in.',
    'Baggage allowance, changes and cancellation rules follow the booked airline fare conditions.',
    'Assistance: aniruddha0305@gmail.com  |  +91 8120079752  |  www.flyeasy.in',
  ];
  let instructionY = y + 23;
  instructions.forEach((instruction) => {
    pdf.setFillColor(...TEAL);
    pdf.circle(margin + 3, instructionY - 3, 1.5, 'F');
    pdf.setTextColor(...SLATE);
    pdf.text(instruction, margin + 11, instructionY);
    instructionY += 15;
  });

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page);
    pdf.setFillColor(...LIGHT);
    pdf.rect(0, footerTop, width, height - footerTop, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`FlyEasy electronic ticket | Booking reference: ${ticket.bookingReference}`, margin, height - 27);
    pdf.text(`Page ${page} of ${pages}`, width - margin, height - 27, { align: 'right' });
    pdf.text('Computer-generated itinerary receipt. No signature is required.', margin, height - 14);
  }

  const fileReference = ticket.bookingReference.replace(/[^A-Za-z0-9-]/g, '_');
  pdf.save(`FlyEasy_ETicket_${fileReference}.pdf`);
};
