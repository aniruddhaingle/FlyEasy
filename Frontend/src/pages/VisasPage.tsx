import React, { useState } from 'react';
import { Search, ShieldCheck, Clock, FileText, CheckCircle, ArrowRight, Upload, X } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import ChatBot from '../components/common/Chatbot';

interface VisaInfo {
  country: string;
  type: string;
  validity: string;
  processingTime: string;
  fee: number;
  documents: string[];
  description: string;
}

const VISA_DATA: Record<string, VisaInfo> = {
  'united kingdom': {
    country: 'United Kingdom',
    type: 'Standard Visitor Visa',
    validity: '6 Months (Multiple Entry)',
    processingTime: '10-15 Working Days',
    fee: 12500,
    documents: [
      'Original Passport valid for at least 6 months',
      'Employment Letter / Business Registration proof',
      'Bank statement of last 6 months (signed & stamped)',
      'Income Tax Returns (ITR) for last 3 years',
      'Detailed travel itinerary & hotel bookings'
    ],
    description: 'Required for tourist visits, visiting family/friends, business meetings, or short-term courses.'
  },
  'united states': {
    country: 'United States',
    type: 'B1/B2 Tourist & Business Visa',
    validity: '10 Years (Multiple Entry)',
    processingTime: '3-5 Weeks (after interview)',
    fee: 15500,
    documents: [
      'DS-160 Confirmation Page',
      'Valid Passport with previous US Visas (if any)',
      'Visa Fee Payment Receipt',
      'Appointment Confirmation letter',
      'Financial support documents & ITR'
    ],
    description: 'Allows travel to the US for tourism, business meetings, medical treatment, or visiting relatives.'
  },
  'united arab emirates': {
    country: 'United Arab Emirates',
    type: 'Tourist E-Visa (Single Entry)',
    validity: '30 Days',
    processingTime: '2-3 Working Days',
    fee: 6800,
    documents: [
      'Scanned copy of Passport bio pages',
      'Passport size photograph with white background',
      'Confirmed return flight ticket',
      'Hotel booking confirmation'
    ],
    description: 'Fast online e-visa perfect for shopping, leisure trips, and transit overlays in Dubai.'
  },
  'schengen area': {
    country: 'Schengen Area (Europe)',
    type: 'Short-stay Visa (Tourist)',
    validity: 'Up to 90 Days',
    processingTime: '12-15 Working Days',
    fee: 9200,
    documents: [
      'Schengen Visa Application Form',
      'Two recent passport photos',
      'Travel Medical Insurance covering up to €30,000',
      'Flight Reservation & Hotel vouchers',
      '6-month Bank Statement'
    ],
    description: 'Valid for travel across 27 European countries including France, Germany, Italy, Spain, and Switzerland.'
  },
  'singapore': {
    country: 'Singapore',
    type: 'Tourist E-Visa',
    validity: '2 Years (Multiple Entry)',
    processingTime: '4-5 Working Days',
    fee: 3500,
    documents: [
      'Passport bio pages scan',
      'Passport-size white background photo',
      ' सिंगापुर Form 14A filled',
      'Confirmed flight tickets',
      '6-month bank summary'
    ],
    description: 'E-visa processed electronically. Stays up to 30 days per entry.'
  }
};

const VisasPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string | null>('united arab emirates');
  const [step, setStep] = useState(1); // 1: Requirements, 2: Form, 3: Success
  const [formData, setFormData] = useState({
    fullName: '',
    passportNumber: '',
    email: '',
    phone: '',
    travelDate: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const visa = selectedCountry ? VISA_DATA[selectedCountry] : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase().trim();
    const found = Object.keys(VISA_DATA).find(c => c.includes(query) || query.includes(c));
    if (found) {
      setSelectedCountry(found);
      setStep(1);
    }
  };

  const handleApply = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setFormData(prev => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
    setStep(2);
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-24 pb-16 px-4 max-w-7xl mx-auto w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <span className="text-xs font-black tracking-widest text-teal-600 uppercase bg-teal-50 px-3 py-1.5 rounded-full">Visa Services</span>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mt-4 mb-3">
            Hassle-Free Visa Applications
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Get expert guidance, document checks, and fast processing for global destinations.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search country (e.g. UK, USA, Singapore, Schengen...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-24 py-4 rounded-2xl bg-white border border-gray-200 shadow-lg shadow-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm font-medium"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-2 rounded-xl text-xs transition-colors"
            >
              Search
            </button>
          </form>

          {/* Quick Shortcuts */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <span className="text-xs text-gray-400 font-bold uppercase">Popular:</span>
            {Object.keys(VISA_DATA).map(key => (
              <button
                key={key}
                onClick={() => {
                  setSelectedCountry(key);
                  setSearchQuery('');
                  setStep(1);
                }}
                className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all border ${
                  selectedCountry === key
                    ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-teal-500'
                }`}
              >
                {VISA_DATA[key].country}
              </button>
            ))}
          </div>
        </div>

        {visa && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl p-6 md:p-8 max-w-4xl mx-auto">
            {step === 1 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left side details */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900">{visa.country}</h2>
                    <p className="text-sm font-bold text-teal-600 mt-1">{visa.type}</p>
                    <p className="text-sm text-gray-500 mt-3 leading-relaxed">{visa.description}</p>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Requirements details */}
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-teal-600" /> Required Documents
                    </h3>
                    <ul className="space-y-3">
                      {visa.documents.map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                          <span className="font-semibold">{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right side checkout box */}
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100/50 flex flex-col justify-between">
                  <div className="space-y-5">
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Visa fee (incl. taxes)</p>
                      <p className="text-3xl font-black text-slate-900 mt-1">₹{visa.fee.toLocaleString()}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-xs text-gray-600 font-bold">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>Processing: {visa.processingTime}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-600 font-bold">
                        <ShieldCheck className="h-4 w-4 text-gray-400" />
                        <span>FlyEasy Verified Documentation</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleApply}
                    className="w-full bg-black hover:bg-neutral-900 text-white font-black py-4 rounded-xl shadow-lg mt-8 flex items-center justify-center gap-2 group transition-all"
                  >
                    <span>Apply for Visa</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-black text-slate-900">Visa Application Form</h2>
                  <button
                    onClick={() => setStep(1)}
                    className="text-gray-400 hover:text-black transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmitApplication} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Applicant Full Name</label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm font-semibold"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Passport Number</label>
                      <input
                        type="text"
                        required
                        value={formData.passportNumber}
                        onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm font-semibold"
                        placeholder="Z1234567"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm font-semibold"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm font-semibold"
                        placeholder="+91 99999 99999"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Estimated Travel Date</label>
                    <input
                      type="date"
                      required
                      value={formData.travelDate}
                      onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm font-semibold"
                    />
                  </div>

                  {/* Document upload box mockup */}
                  <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-teal-500 transition-colors">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-xs font-black text-slate-800">Upload Passport Front & Back (PDF/JPG)</p>
                    <p className="text-[10px] text-gray-400 mt-1 font-bold">Max file size: 5MB</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-xl shadow-lg mt-6 transition-all"
                  >
                    Submit & Pay Fee (₹{visa.fee.toLocaleString()})
                  </button>
                </form>
              </div>
            )}

            {step === 3 && (
              <div className="max-w-md mx-auto text-center py-8">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-2">Application Submitted!</h2>
                <p className="text-sm text-gray-500 font-bold mb-6">
                  Your visa request for **{visa.country}** has been recorded successfully.
                </p>
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-left text-xs text-gray-600 space-y-2 mb-8 font-bold">
                  <p>📄 **Reference:** EV-{Math.floor(Math.random()*900000 + 100000)}</p>
                  <p>👤 **Applicant:** {formData.fullName}</p>
                  <p>🛂 **Passport:** {formData.passportNumber}</p>
                  <p>📆 **Estimated Travel:** {formData.travelDate}</p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="w-full bg-black hover:bg-neutral-900 text-white font-black py-4 rounded-xl shadow-lg transition-all"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <ChatBot />
    </div>
  );
};

export default VisasPage;
