import React from 'react';
import { Target, Heart, Award, Users, Smile, Globe, Shield, Activity } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import ChatBot from '../components/common/Chatbot';

interface Stat {
  label: string;
  value: string;
  icon: React.ElementType;
}

const STATS: Stat[] = [
  { label: 'Happy Travelers', value: '1.2M+', icon: Smile },
  { label: 'Routes Covered', value: '150+', icon: Globe },
  { label: 'Verified Partners', value: '500+', icon: Award },
  { label: 'Support Uptime', value: '24/7', icon: Activity }
];

interface TeamMember {
  name: string;
  role: string;
  image: string;
  bio: string;
}

const TEAM: TeamMember[] = [
  {
    name: 'Sushma Sharma',
    role: 'Co-Founder & CEO',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=faces&q=80',
    bio: 'Travel enthusiast with 12+ years in hospitality management. Building FlyEasy to make global flight and hotel booking accessible to everyone.'
  },
  {
    name: 'Aniruddha Ingle',
    role: 'Co-Founder & CTO',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop&crop=faces&q=80',
    bio: 'Software engineer and former systems architect. Focused on building FlyEasy\'s offline-first capabilities, real-time caching, and API routing.'
  },
  {
    name: 'Rajesh Kumar',
    role: 'Head of Operations',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&crop=faces&q=80',
    bio: 'Ex-airline routing analyst. Coordinates directly with GDS flight partners and regional hotel aggregates to bring low fares.'
  }
];

const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-24 pb-16">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 text-center mb-16">
          <span className="text-xs font-black tracking-widest text-teal-600 uppercase bg-teal-50 px-3 py-1.5 rounded-full">Our Story</span>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight mt-6 mb-4 max-w-3xl mx-auto leading-tight">
            We are Reimagining how the World Travels
          </h1>
          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            FlyEasy was founded on a simple belief: booking flights, hotels, and holiday travel should be transparent, stress-free, and incredibly simple.
          </p>
        </section>

        {/* Stats Grid */}
        <section className="bg-black text-white py-16 mb-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              {STATS.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="space-y-2">
                    <div className="h-10 w-10 bg-teal-500/10 text-teal-400 rounded-2xl flex items-center justify-center mx-auto">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-4xl font-black tracking-tight">{stat.value}</p>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Vision & Values */}
        <section className="max-w-7xl mx-auto px-4 mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Our Core Mission</h2>
              <p className="text-slate-500 leading-relaxed font-semibold">
                At FlyEasy, we build travel technology that works for you. By combining high-performance databases, local offline support, and intelligent routing, we ensure you always get cheap bookings, real-time cancellation security, and premium verification at first glance.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="flex gap-3">
                  <Shield className="h-6 w-6 text-teal-600 shrink-0" />
                  <div>
                    <h4 className="font-black text-slate-950 text-sm">Secure Bookings</h4>
                    <p className="text-xs text-gray-500 font-bold mt-1">PCI-DSS checkout controls protect all credentials.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Target className="h-6 w-6 text-teal-600 shrink-0" />
                  <div>
                    <h4 className="font-black text-slate-950 text-sm">Dynamic Prices</h4>
                    <p className="text-xs text-gray-500 font-bold mt-1">Real-time partner adapters give direct supplier fares.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium values container */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl space-y-6">
              <h3 className="text-xl font-black text-slate-900">What Drives Us</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 font-black flex items-center justify-center shrink-0">1</span>
                  <div>
                    <h4 className="font-black text-slate-950 text-sm">Transparency</h4>
                    <p className="text-xs text-gray-500 mt-1 font-semibold">No hidden markups. Taxes, convenience fees, and refund parameters are completely transparent from the start.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 font-black flex items-center justify-center shrink-0">2</span>
                  <div>
                    <h4 className="font-black text-slate-950 text-sm">Innovation</h4>
                    <p className="text-xs text-gray-500 mt-1 font-semibold">Developing cutting-edge solutions like local RAG AI assistants and atomic seat lockers to prevent race conditions.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 font-black flex items-center justify-center shrink-0">3</span>
                  <div>
                    <h4 className="font-black text-slate-950 text-sm">Customer First</h4>
                    <p className="text-xs text-gray-500 mt-1 font-semibold">Instant cancellations and automated refund transfers because your schedule is dynamic and unpredictable.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Grid */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Meet the Leaders</h2>
            <p className="text-slate-500 text-sm mt-2 max-w-lg mx-auto font-bold">
              The technologists and operators building the future of leisure and business travel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TEAM.map((member, idx) => (
              <div key={idx} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-lg p-6 text-center space-y-4">
                <img src={member.image} alt={member.name} className="w-24 h-24 rounded-full object-cover mx-auto ring-4 ring-teal-50" />
                <div>
                  <h4 className="font-black text-slate-900 text-lg leading-none">{member.name}</h4>
                  <p className="text-xs font-bold text-teal-600 mt-1.5 leading-none">{member.role}</p>
                </div>
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ChatBot />
    </div>
  );
};

export default AboutPage;
