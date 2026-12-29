'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { trackEnrollClick } from '@/lib/analytics';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Classes', href: '/#classes' },
  { label: 'Journey', href: '/journey' },
  { label: 'Sensei', href: '/#sensei' },
  { label: 'Masters', href: '/#masters' },
];

const SECTION_IDS = ['classes', 'sensei', 'masters'];

export default function Navigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const updateActiveState = () => {
      setScrolled(window.scrollY > 50);

      if (pathname !== '/') {
        setActiveSection('');
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current = '';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (probeY >= top && probeY < bottom) {
          current = id;
          break;
        }
      }

      setActiveSection(current);
    };

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (pathname === '/' && SECTION_IDS.includes(hash)) {
        setActiveSection(hash);
      } else {
        updateActiveState();
      }
    };

    updateActiveState();
    window.addEventListener('scroll', updateActiveState, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('scroll', updateActiveState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [pathname]);

  const isLinkActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' && !activeSection;
    }
    if (href.startsWith('/#')) {
      return pathname === '/' && activeSection === href.slice(2);
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-colors duration-300 ${
        scrolled ? 'bg-ink/90 backdrop-blur-md border-b border-white-off/5 py-4' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group relative z-50" aria-label="Vishakahu Academy Home">
          <div className="flex flex-col">
            <span className="font-serif text-lg tracking-widest text-paper uppercase group-hover:text-gold transition-colors">
              Vishakahu
            </span>
            <span className="text-[10px] tracking-[0.25em] text-white-off/60 uppercase">
              Academy
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-8 items-center" aria-label="Main Navigation">
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-serif tracking-widest uppercase transition-colors relative group ${
                  active ? 'text-gold' : 'text-white-off/80 hover:text-gold'
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-px bg-gold transition-all duration-300 ${
                    active ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
          <Link 
            href="/#enroll" 
            onClick={() => trackEnrollClick('navigation_desktop')}
            className="px-6 py-2 bg-crimson text-white hover:bg-deep-red font-serif tracking-[0.2em] font-bold text-xs uppercase transition-colors interactive clip-elegant"
          >
            Enroll Now
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-paper relative z-50 p-2 interactive"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 w-full bg-ink/95 backdrop-blur-lg border-b border-white-off/10 py-6 px-6 flex flex-col gap-6 md:hidden shadow-2xl"
            >
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`text-lg font-serif tracking-widest uppercase transition-colors relative w-fit ${
                      active ? 'text-gold' : 'text-paper hover:text-gold'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                    <span
                      className={`absolute -bottom-1 left-0 h-px bg-gold transition-all duration-300 ${
                        active ? 'w-full' : 'w-0'
                      }`}
                    />
                  </Link>
                );
              })}
              <Link 
                href="/#enroll" 
                className="w-full text-center px-6 py-4 bg-crimson text-white font-serif tracking-[0.2em] font-bold text-xs uppercase mt-4 clip-elegant"
                onClick={() => {
                  trackEnrollClick('navigation_mobile');
                  setMobileMenuOpen(false);
                }}
              >
                Enroll Now
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
