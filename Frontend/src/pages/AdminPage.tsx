import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Car, Hotel, Loader2, Plane, Plus, Save, ShieldCheck, Tags, Trash2, ClipboardList, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../utils/api';

type AdminTab = 'bookings' | 'flights' | 'hotels' | 'cabs' | 'deals' | 'airports' | 'auditLogs';
type ResourceTab = 'flights' | 'hotels' | 'cabs' | 'deals' | 'airports';

type FieldConfig = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'date' | 'checkbox';
  options?: string[];
};

type ResourceConfig = {
  label: string;
  endpoint: string;
  fields: FieldConfig[];
  blank: Record<string, any>;
  columns: string[];
  normalize?: (item: Record<string, any>) => Record<string, any>;
};

const resourceConfigs: Record<ResourceTab, ResourceConfig> = {
  flights: {
    label: 'Flights',
    endpoint: '/flights',
    columns: ['airline', 'flightNumber', 'fromCode', 'toCode', 'departureTime', 'seatsAvailable', 'status'],
    fields: [
      { key: 'airline', label: 'Airline' },
      { key: 'airlineLogo', label: 'Logo URL' },
      { key: 'flightNumber', label: 'Flight No.' },
      { key: 'from', label: 'From City' },
      { key: 'fromCode', label: 'From Code' },
      { key: 'to', label: 'To City' },
      { key: 'toCode', label: 'To Code' },
      { key: 'departureTime', label: 'Departure' },
      { key: 'arrivalTime', label: 'Arrival' },
      { key: 'duration', label: 'Duration' },
      { key: 'stops', label: 'Stops', type: 'number' },
      { key: 'prices.economy', label: 'Economy', type: 'number' },
      { key: 'prices.premium', label: 'Premium', type: 'number' },
      { key: 'prices.business', label: 'Business', type: 'number' },
      { key: 'prices.first', label: 'First', type: 'number' },
      { key: 'seatsAvailable', label: 'Seats', type: 'number' },
      { key: 'totalSeats', label: 'Total Seats', type: 'number' },
      { key: 'status', label: 'Status', type: 'select', options: ['scheduled', 'delayed', 'cancelled', 'landed'] },
    ],
    blank: {
      airline: '', airlineLogo: '', flightNumber: '', from: '', fromCode: '', to: '', toCode: '',
      departureTime: '09:00', arrivalTime: '11:00', duration: '2h 00m', stops: 0,
      prices: { economy: 4500, premium: 7000, business: 14000, first: 26000 },
      seatsAvailable: 180, totalSeats: 180, status: 'scheduled',
    },
  },
  hotels: {
    label: 'Hotels',
    endpoint: '/hotels',
    columns: ['name', 'city', 'stars', 'pricePerNight', 'availableRooms', 'available'],
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'location', label: 'Location' },
      { key: 'city', label: 'City' },
      { key: 'image', label: 'Image URL' },
      { key: 'rating', label: 'Rating', type: 'number' },
      { key: 'reviews', label: 'Reviews', type: 'number' },
      { key: 'pricePerNight', label: 'Price/Night', type: 'number' },
      { key: 'stars', label: 'Stars', type: 'number' },
      { key: 'propertyType', label: 'Type', type: 'select', options: ['Hotel', 'Resort', 'Villa', 'Apartment', 'Homestay'] },
      { key: 'totalRooms', label: 'Total Rooms', type: 'number' },
      { key: 'availableRooms', label: 'Available Rooms', type: 'number' },
      { key: 'available', label: 'Available', type: 'checkbox' },
      { key: 'description', label: 'Description' },
    ],
    blank: {
      name: '', location: '', city: '', image: '', rating: 4, reviews: 0, pricePerNight: 3500,
      stars: 3, propertyType: 'Hotel', totalRooms: 50, availableRooms: 25, available: true, description: '',
    },
  },
  cabs: {
    label: 'Cabs',
    endpoint: '/cabs',
    columns: ['name', 'type', 'driver', 'capacity', 'baseFare', 'pricePerKm', 'available'],
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Type', type: 'select', options: ['Mini', 'Sedan', 'SUV', 'Luxury', 'Auto', 'Bike'] },
      { key: 'capacity', label: 'Capacity', type: 'number' },
      { key: 'baseFare', label: 'Base Fare', type: 'number' },
      { key: 'pricePerKm', label: 'Price/Km', type: 'number' },
      { key: 'driver', label: 'Driver' },
      { key: 'driverPhone', label: 'Driver Phone' },
      { key: 'licensePlate', label: 'License Plate' },
      { key: 'eta', label: 'ETA' },
      { key: 'available', label: 'Available', type: 'checkbox' },
    ],
    blank: {
      name: '', type: 'Sedan', capacity: 4, baseFare: 80, pricePerKm: 15, driver: '',
      driverPhone: '', licensePlate: '', eta: '5 min', available: true,
    },
  },
  deals: {
    label: 'Deals',
    endpoint: '/deals',
    columns: ['title', 'category', 'discount', 'code', 'validUntil', 'active'],
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle' },
      { key: 'discount', label: 'Discount' },
      { key: 'image', label: 'Image URL' },
      { key: 'category', label: 'Category', type: 'select', options: ['flight', 'hotel', 'package', 'cab'] },
      { key: 'validUntil', label: 'Valid Until', type: 'date' },
      { key: 'code', label: 'Code' },
      { key: 'active', label: 'Active', type: 'checkbox' },
    ],
    blank: { title: '', subtitle: '', discount: '10% OFF', image: '', category: 'flight', validUntil: '', code: '', active: true },
    normalize: item => ({ ...item, validUntil: item.validUntil ? String(item.validUntil).slice(0, 10) : '' }),
  },
  airports: {
    label: 'Airports',
    endpoint: '/airports',
    columns: ['code', 'name', 'city', 'state', 'country', 'popular', 'active'],
    fields: [
      { key: 'code', label: 'IATA Code' },
      { key: 'name', label: 'Airport Name' },
      { key: 'city', label: 'City' },
      { key: 'state', label: 'State' },
      { key: 'country', label: 'Country' },
      { key: 'popular', label: 'Popular', type: 'checkbox' },
      { key: 'active', label: 'Active', type: 'checkbox' },
    ],
    blank: { code: '', name: '', city: '', state: '', country: 'India', popular: false, active: true },
  },
};

const getNested = (obj: any, path: string) => path.split('.').reduce((acc, key) => acc?.[key], obj);

const setNested = (obj: any, path: string, value: any) => {
  const keys = path.split('.');
  const next = { ...obj };
  let cursor = next;
  keys.slice(0, -1).forEach(key => {
    cursor[key] = { ...(cursor[key] || {}) };
    cursor = cursor[key];
  });
  cursor[keys[keys.length - 1]] = value;
  return next;
};

const valueForDisplay = (value: any) => {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (value === undefined || value === null || value === '') return '-';
  if (String(value).includes('T') && !Number.isNaN(Date.parse(String(value)))) return String(value).slice(0, 10);
  return String(value);
};

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [bookings, setBookings] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  
  const [resources, setResources] = useState<Record<string, any[]>>({
    flights: [], hotels: [], cabs: [], deals: [], airports: []
  });
  const [forms, setForms] = useState<Record<string, any>>({
    flights: resourceConfigs.flights.blank,
    hotels: resourceConfigs.hotels.blank,
    cabs: resourceConfigs.cabs.blank,
    deals: resourceConfigs.deals.blank,
    airports: resourceConfigs.airports.blank,
  });
  const [editingIds, setEditingIds] = useState<Record<string, string | null>>({
    flights: null, hotels: null, cabs: null, deals: null, airports: null
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    const { data } = await api.get('/bookings/admin/all');
    setBookings(data.data || []);
  };

  const fetchResource = async (tab: ResourceTab) => {
    const config = resourceConfigs[tab];
    const { data } = await api.get(config.endpoint, { params: { limit: 100 } });
    setResources(current => ({ ...current, [tab]: data.data || [] }));
  };

  const fetchAuditLogs = async () => {
    try {
      const { data } = await api.get('/bookings/admin/audit-logs');
      setAuditLogs(data.data || []);
    } catch (err) {
      console.warn('Audit logs API not mounted yet, or error occurred:', err);
    }
  };

  const fetchAll = async () => {
    try {
      await Promise.all([
        fetchBookings(),
        fetchResource('flights'),
        fetchResource('hotels'),
        fetchResource('cabs'),
        fetchResource('deals'),
        fetchResource('airports'),
        fetchAuditLogs(),
      ]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Admin access required');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = bookings
      .filter(booking => booking.paymentStatus === 'paid')
      .reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);
    return [
      { label: 'Bookings', value: bookings.length, icon: Calendar },
      { label: 'Flights', value: resources.flights.length, icon: Plane },
      { label: 'Hotels', value: resources.hotels.length, icon: Hotel },
      { label: 'Airports', value: resources.airports.length, icon: MapPin },
      { label: 'Paid Revenue', value: `Rs. ${totalRevenue.toLocaleString('en-IN')}`, icon: ShieldCheck },
    ];
  }, [bookings, resources]);

  const updateBooking = async (bookingId: string, payload: Record<string, string>) => {
    setSavingId(bookingId);
    setError('');
    try {
      const { data } = await api.put(`/bookings/admin/${bookingId}`, payload);
      setBookings(current => current.map(booking => booking._id === bookingId ? data.data : booking));
      await fetchAuditLogs(); // reload logs
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not update booking');
    } finally {
      setSavingId(null);
    }
  };

  const refundBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to refund this booking? This will trigger a simulated/actual Razorpay Refund.')) return;
    setSavingId(bookingId);
    setError('');
    try {
      const { data } = await api.post(`/bookings/admin/${bookingId}/refund`);
      setBookings(current => current.map(booking => booking._id === bookingId ? data.data : booking));
      await fetchAuditLogs(); // reload logs
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not refund booking');
    } finally {
      setSavingId(null);
    }
  };

  const handleFieldChange = (tab: ResourceTab, field: FieldConfig, rawValue: any) => {
    const value = field.type === 'number' ? Number(rawValue) : field.type === 'checkbox' ? Boolean(rawValue) : rawValue;
    setForms(current => ({ ...current, [tab]: setNested(current[tab], field.key, value) }));
  };

  const editResource = (tab: ResourceTab, item: any) => {
    const config = resourceConfigs[tab];
    setEditingIds(current => ({ ...current, [tab]: item._id }));
    setForms(current => ({ ...current, [tab]: config.normalize ? config.normalize(item) : item }));
    setActiveTab(tab);
  };

  const resetResourceForm = (tab: ResourceTab) => {
    setEditingIds(current => ({ ...current, [tab]: null }));
    setForms(current => ({ ...current, [tab]: resourceConfigs[tab].blank }));
  };

  const saveResource = async (tab: ResourceTab) => {
    const config = resourceConfigs[tab];
    const id = editingIds[tab];
    setSavingId(`${tab}-form`);
    setError('');
    try {
      if (id) {
        await api.put(`${config.endpoint}/${id}`, forms[tab]);
      } else {
        await api.post(config.endpoint, forms[tab]);
      }
      await fetchResource(tab);
      await fetchAuditLogs(); // reload logs
      resetResourceForm(tab);
    } catch (err: any) {
      setError(err.response?.data?.message || `Could not save ${config.label.toLowerCase()}`);
    } finally {
      setSavingId(null);
    }
  };

  const deleteResource = async (tab: ResourceTab, item: any) => {
    if (!window.confirm(`Delete ${item.name || item.title || item.flightNumber || item.code || 'this item'}?`)) return;
    const config = resourceConfigs[tab];
    setSavingId(item._id);
    try {
      await api.delete(`${config.endpoint}/${item._id}`);
      await fetchResource(tab);
      await fetchAuditLogs(); // reload logs
    } catch (err: any) {
      setError(err.response?.data?.message || `Could not delete ${config.label.toLowerCase()}`);
    } finally {
      setSavingId(null);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'bookings', label: 'Bookings' },
    { id: 'flights', label: 'Flights' },
    { id: 'hotels', label: 'Hotels' },
    { id: 'cabs', label: 'Cabs' },
    { id: 'deals', label: 'Deals' },
    { id: 'airports', label: 'Airports' },
    { id: 'auditLogs', label: 'Audit Logs' },
  ];

  const renderResourceTab = (tab: ResourceTab) => {
    const config = resourceConfigs[tab];
    const form = forms[tab];

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-slate-900">{editingIds[tab] ? `Edit ${config.label.slice(0, -1)}` : `Add ${config.label.slice(0, -1)}`}</h2>
            {editingIds[tab] && (
              <button onClick={() => resetResourceForm(tab)} className="text-xs font-bold text-slate-500 hover:text-slate-900">New</button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
            {config.fields.map(field => (
              <label key={field.key} className="text-xs font-bold text-slate-500">
                {field.label}
                {field.type === 'select' ? (
                  <select
                    value={getNested(form, field.key) ?? ''}
                    onChange={event => handleFieldChange(tab, field, event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-teal-500 outline-none"
                  >
                    {field.options?.map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <input
                    type="checkbox"
                    checked={Boolean(getNested(form, field.key))}
                    onChange={event => handleFieldChange(tab, field, event.target.checked)}
                    className="mt-3 h-5 w-5 rounded border-slate-300 text-teal-500 focus:ring-teal-500"
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    value={getNested(form, field.key) ?? ''}
                    onChange={event => handleFieldChange(tab, field, event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                )}
              </label>
            ))}
          </div>
          <button
            onClick={() => saveResource(tab)}
            disabled={savingId === `${tab}-form`}
            className="mt-5 w-full rounded-xl bg-teal-500 px-4 py-3 font-black text-white hover:bg-teal-600 disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
          >
            {savingId === `${tab}-form` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save {config.label.slice(0, -1)}
          </button>
        </section>

        <section className="xl:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-black text-slate-900">{config.label}</h2>
            <span className="text-xs font-bold text-slate-400">{resources[tab]?.length || 0} records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400">
                <tr>
                  {config.columns.map(column => <th key={column} className="px-4 py-3 text-left">{column}</th>)}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(resources[tab] || []).map(item => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    {config.columns.map(column => (
                      <td key={column} className="px-4 py-3 text-slate-700 font-medium">{valueForDisplay(getNested(item, column))}</td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => editResource(tab, item)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 hover:bg-slate-200">Edit</button>
                        <button onClick={() => deleteResource(tab, item)} disabled={savingId === item._id} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-black text-red-600 hover:bg-red-100">
                          {savingId === item._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-teal-600">Operations</p>
          <h1 className="text-3xl font-black text-slate-900 mt-2">Admin Dashboard</h1>
        </div>

        {loading ? (
          <div className="h-80 flex items-center justify-center">
            <Loader2 className="h-9 w-9 animate-spin text-teal-500" />
          </div>
        ) : error && bookings.length === 0 ? (
          <div className="rounded-2xl bg-white border border-red-100 p-8 text-center">
            <p className="font-black text-red-600">{error}</p>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              {stats.map(stat => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                    <Icon className="h-5 w-5 text-teal-500 mb-4" />
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-black text-slate-900 mt-1">{stat.value}</p>
                  </div>
                );
              })}
            </section>

            <div className="mb-6 flex flex-wrap gap-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-black transition-colors ${activeTab === tab.id ? 'bg-teal-500 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error && <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</p>}

            {activeTab === 'bookings' ? (
              <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-black text-slate-900">Recent Bookings</h2>
                  <Tags className="h-5 w-5 text-teal-500" />
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400">
                      <tr>
                        <th className="px-5 py-3 text-left">Ref</th>
                        <th className="px-5 py-3 text-left">Customer</th>
                        <th className="px-5 py-3 text-left">Type</th>
                        <th className="px-5 py-3 text-left">Status</th>
                        <th className="px-5 py-3 text-left">Payment</th>
                        <th className="px-5 py-3 text-right">Total</th>
                        <th className="px-5 py-3 text-right font-black">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookings.slice(0, 50).map(booking => (
                        <tr key={booking._id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-mono font-bold text-slate-700">{booking.reference}</td>
                          <td className="px-5 py-4 text-slate-600">{booking.guestName || booking.user?.name || 'Guest'}</td>
                          <td className="px-5 py-4 capitalize font-bold text-slate-700">{booking.type}</td>
                          <td className="px-5 py-4">
                            <select value={booking.status || 'pending'} disabled={savingId === booking._id} onChange={event => updateBooking(booking._id, { status: event.target.value })} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold capitalize text-slate-700">
                              {['pending', 'confirmed', 'completed', 'cancelled'].map(status => <option key={status} value={status}>{status}</option>)}
                            </select>
                          </td>
                          <td className="px-5 py-4">
                            <select value={booking.paymentStatus || 'pending'} disabled={savingId === booking._id} onChange={event => updateBooking(booking._id, { paymentStatus: event.target.value })} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold capitalize text-slate-700">
                              {['pending', 'unpaid', 'paid', 'refunded', 'failed'].map(status => <option key={status} value={status}>{status}</option>)}
                            </select>
                          </td>
                          <td className="px-5 py-4 text-right font-black text-slate-900">Rs. {Number(booking.totalAmount || 0).toLocaleString('en-IN')}</td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex justify-end items-center gap-2">
                              {savingId === booking._id ? (
                                <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
                              ) : (
                                <>
                                  <button type="button" onClick={() => updateBooking(booking._id, { paymentStatus: 'paid', status: booking.status === 'pending' ? 'confirmed' : booking.status })} className="rounded-lg bg-teal-50 px-2 py-1.5 text-xs font-black text-teal-700 hover:bg-teal-100 transition-colors">
                                    Mark Paid
                                  </button>
                                  {booking.paymentStatus === 'paid' && (
                                    <button type="button" onClick={() => refundBooking(booking._id)} className="rounded-lg bg-rose-50 px-2 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100 transition-colors">
                                      Refund
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : activeTab === 'auditLogs' ? (
              <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-black text-slate-900">Administrative Audit Logs</h2>
                  <ClipboardList className="h-5 w-5 text-teal-500" />
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400">
                      <tr>
                        <th className="px-5 py-3 text-left">Time</th>
                        <th className="px-5 py-3 text-left">Actor</th>
                        <th className="px-5 py-3 text-left">Action</th>
                        <th className="px-5 py-3 text-left">Entity</th>
                        <th className="px-5 py-3 text-left">Note</th>
                        <th className="px-5 py-3 text-right">State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-8 text-center text-slate-400 font-bold">
                            No administrative changes recorded yet
                          </td>
                        </tr>
                      ) : (
                        auditLogs.map(log => (
                          <React.Fragment key={log._id}>
                            <tr className="hover:bg-slate-50">
                              <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                                {new Date(log.createdAt).toLocaleString('en-IN')}
                              </td>
                              <td className="px-5 py-4 text-slate-700 font-semibold">
                                {log.actor?.name || log.actor?.email || 'System'}
                              </td>
                              <td className="px-5 py-4">
                                <span className={`inline-block px-2.5 py-1 text-xs font-black rounded-lg ${
                                  log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-700' :
                                  log.action === 'UPDATE' ? 'bg-amber-50 text-amber-700' :
                                  'bg-rose-50 text-rose-700'
                                }`}>
                                  {log.action}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-slate-600 font-mono text-xs">
                                <span className="font-bold text-slate-800 block">{log.entityType}</span>
                                {log.entityId}
                              </td>
                              <td className="px-5 py-4 text-slate-500 max-w-xs truncate">
                                {log.note || '-'}
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setExpandedLogId(expandedLogId === log._id ? null : log._id)}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:text-teal-800"
                                >
                                  {expandedLogId === log._id ? (
                                    <>Collapse <ChevronUp className="h-3 w-3" /></>
                                  ) : (
                                    <>Inspect <ChevronDown className="h-3 w-3" /></>
                                  )}
                                </button>
                              </td>
                            </tr>
                            {expandedLogId === log._id && (
                              <tr className="bg-slate-50/50">
                                <td colSpan={6} className="px-8 py-5 border-t border-slate-100">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div>
                                      <h4 className="font-black text-slate-600 mb-2 uppercase tracking-wider">Before State</h4>
                                      <pre className="bg-slate-900 text-slate-300 p-4 rounded-xl max-h-60 overflow-y-auto font-mono text-[10px]">
                                        {log.before ? JSON.stringify(log.before, null, 2) : '(None - Newly Created)'}
                                      </pre>
                                    </div>
                                    <div>
                                      <h4 className="font-black text-slate-600 mb-2 uppercase tracking-wider">After State</h4>
                                      <pre className="bg-slate-900 text-slate-300 p-4 rounded-xl max-h-60 overflow-y-auto font-mono text-[10px]">
                                        {log.after ? JSON.stringify(log.after, null, 2) : '(None - Deleted)'}
                                      </pre>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : renderResourceTab(activeTab as ResourceTab)}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminPage;
