import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Plane, Building, Car, LogOut } from 'lucide-react';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) { try { setUser(JSON.parse(storedUser)); } catch (e) { setUser(null); } }
      else { setUser(null); }
    };
    loadUser();
    // Listen for custom auth events (fired from AuthPage on login/logout)
    window.addEventListener('auth-change', loadUser);
    window.addEventListener('storage', loadUser);
    return () => { window.removeEventListener('auth-change', loadUser); window.removeEventListener('storage', loadUser); };
  }, [location.pathname]);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  const navLinks = [
    { name: 'Flights', href: '/?tab=flights', activePath: '/flights', icon: <Plane className="h-4 w-4" /> },
    { name: 'Hotels', href: '/?tab=hotels', activePath: '/hotels', icon: <Building className="h-4 w-4" /> },
    { name: 'Cabs', href: '/?tab=cabs', activePath: '/cabs', icon: <Car className="h-4 w-4" /> },
  ];

  const navBg = isHome && !scrolled
    ? 'bg-transparent'
    : 'bg-white/95 backdrop-blur-xl shadow-lg shadow-gray-200/30 border-b border-gray-100/50';
  const textColor = isHome && !scrolled ? 'text-white' : 'text-gray-700';
  const logoText = isHome && !scrolled ? 'text-white' : 'text-gray-900';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-[1200px] mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img src="/images/logo.jpeg" alt="FlyEasy" className="w-9 h-9 rounded-xl mr-2 group-hover:scale-105 transition-transform shadow-md shadow-amber-500/20 object-cover" />
            <span className={`text-xl font-bold ${logoText} transition-colors`}>FlyEasy</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.name} to={link.href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  location.pathname === link.href
                    ? (isHome && !scrolled ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-700')
                    : `${textColor} hover:${isHome && !scrolled ? 'bg-white/10' : 'bg-gray-50'}`
                }`}>
                {link.icon} {link.name}
              </Link>
            ))}
          </div>

          {/* Right side — Auth buttons (always visible) + Hamburger */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/dashboard"
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                    isHome && !scrolled ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  }`}>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:inline">{user.name?.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout}
                  className={`p-2 rounded-lg transition-colors ${isHome && !scrolled ? 'text-gray-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}>
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 hover:shadow-lg transition-all transform hover:scale-105">
                Login / Signup
              </Link>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`md:hidden p-2 rounded-lg ml-1 ${isHome && !scrolled ? 'text-white bg-white/10' : 'text-gray-700 bg-gray-100'}`}>
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-white rounded-2xl shadow-xl border border-gray-100 mb-4 p-4 anim-scale-in">
            <div className="space-y-1">
              {navLinks.map(link => (
                <Link key={link.name} to={link.href} onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    location.pathname === link.href ? 'bg-amber-50 text-amber-700' : 'text-gray-600 hover:bg-gray-50'
                  }`}>{link.icon} {link.name}</Link>
              ))}
            </div>
            {user && (
              <div className="border-t border-gray-100 pt-3 mt-3 space-y-2">
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 bg-amber-50 text-amber-700 rounded-xl font-bold text-sm">Dashboard</Link>
                <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="w-full text-left px-4 py-3 text-red-500 font-semibold text-sm rounded-xl hover:bg-red-50">Logout</button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
