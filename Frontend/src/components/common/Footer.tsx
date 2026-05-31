import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-white">
    <div className="max-w-[1200px] mx-auto px-4 py-14">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center mb-5">
            <img src="/images/logo.jpeg" alt="FlyEasy" className="w-9 h-9 rounded-xl mr-2 shadow-md shadow-amber-500/20 object-cover" />
            <span className="text-xl font-bold">FlyEasy</span>
          </div>
          <p className="text-gray-500 text-sm leading-relaxed mb-5">Travel smarter with AI-powered booking. Compare prices, book instantly, explore the world.</p>
          <div className="flex gap-3">
            {['X', 'in', 'ig'].map((s, i) => (
              <a key={i} href="#" className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 hover:bg-amber-500/20 hover:text-amber-400 transition-all text-xs font-bold border border-white/5">{s}</a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Services</h3>
          <ul className="space-y-3">
            {[
              { name: 'Flights', href: '/flights' },
              { name: 'Hotels', href: '/hotels' },
              { name: 'Cabs', href: '/cabs' },
              { name: 'Holiday Packages', href: '/packages' }
            ].map(link => (
              <li key={link.name}>
                <Link to={link.href} className="text-sm text-gray-500 hover:text-amber-400 transition-colors flex items-center gap-1 group">
                  <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />{link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Company</h3>
          <ul className="space-y-3">
            {[
              { name: 'About Us', href: '/about' },
              { name: 'Visa Services', href: '/visas' },
              { name: 'Contact Support', href: '/dashboard' },
            ].map(link => (
              <li key={link.name}>
                <Link to={link.href} className="text-sm text-gray-500 hover:text-amber-400 transition-colors flex items-center gap-1 group">
                  <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />{link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Get in Touch</h3>
          <div className="space-y-4">
            {[
              { icon: <Mail className="h-3.5 w-3.5 text-amber-400" />, text: 'aniruddha0305@gmail.com' },
              { icon: <Phone className="h-3.5 w-3.5 text-amber-400" />, text: '+91 8120079752' },
              { icon: <MapPin className="h-3.5 w-3.5 text-amber-400" />, text: 'Bangalore, India' },
            ].map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">{c.icon}</div>
                <span className="text-sm text-gray-500">{c.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
        <p className="text-xs text-gray-600">© {new Date().getFullYear()} FlyEasy. All rights reserved.</p>
        <div className="flex gap-5">
          {['Terms', 'Privacy', 'Cookies'].map(t => (<a key={t} href="#" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">{t}</a>))}
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
