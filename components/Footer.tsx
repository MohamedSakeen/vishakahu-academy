'use client';

import Link from 'next/link';
import { Phone, MessageSquare } from 'lucide-react';
import { FaInstagram, FaFacebook, FaYoutube, FaWhatsapp } from 'react-icons/fa';
import { trackWhatsAppClick, trackPhoneClick, trackContactClick } from '@/lib/analytics';

export default function Footer() {
  return (
    <footer className="bg-ink border-t border-white-off/10 pt-20 pb-10 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-12 mb-16">

          {/* Brand Info */}
          <div className="col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex flex-col">
                <span className="font-serif text-xl tracking-widest text-paper uppercase">
                  Vishakahu
                </span>
                <span className="text-[10px] tracking-[0.25em] text-white-off/60 uppercase">
                  Academy
                </span>
              </div>
            </div>

            <p className="text-white-off/50 text-sm font-sans mb-6 leading-relaxed">
              Isshinryu Karate Dojo — Combining tradition, discipline, and practical self-defense into a complete martial arts system.
            </p>

            {/* Quick Social Buttons */}
            {/* <div className="flex items-center gap-3 ">
              <a
                href="https://www.instagram.com/vishakahu_academy"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Vishakahu Academy on Instagram"
                className="flex items-center justify-center text-white-off/70 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                href="https://www.facebook.com/profile.php?id=61558976488887"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Vishakahu Academy on Facebook"
                className="flex items-center justify-center text-white-off/70 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300"
              >
                <Facebook className="w-4 h-4" />
              </a>

              <a
                href="https://www.youtube.com/@MartialArtsAcademy2023"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Vishakahu Academy on YouTube"
                className="flex items-center justify-center text-white-off/70 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300"
              >
                <Youtube className="w-4 h-4" />
              </a>

              <a
                href="https://wa.me/919629368936"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('footer_icon')}
                aria-label="Chat with Vishakahu Academy on WhatsApp"
                className="flex items-center justify-center text-white-off/70 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div> */}
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="font-serif text-sm tracking-widest uppercase text-gold mb-6 border-b border-white-off/10 pb-4 inline-block font-semibold">Explore</h3>
            <ul className="space-y-4">
              {[
                { label: 'Home', href: '/' },
                { label: 'Classes', href: '/#classes' },
                { label: 'Journey', href: '/journey' },
                { label: 'Philosophy', href: '/#philosophy' },
                { label: 'Sensei', href: '/#sensei' },
                { label: 'Masters', href: '/#masters' },
                { label: 'Gallery', href: '/gallery' },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-white-off/60 hover:text-crimson transition-colors font-sans text-sm uppercase tracking-wider">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-serif text-sm tracking-widest uppercase text-gold mb-6 border-b border-white-off/10 pb-4 inline-block font-semibold">Contact</h3>
            <ul className="space-y-4 font-sans text-sm text-white-off/60">
              <li className="text-paper font-serif font-semibold">Kyoshi Vishnu</li>
              <li>
                <a 
                  href="tel:+919629368936" 
                  onClick={() => trackPhoneClick('footer')}
                  className="hover:text-gold transition-colors flex items-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-gold shrink-0" />
                  +91 96293 68936
                </a>
              </li>
              <li>
                <a 
                  href="mailto:vishnu.judovav@gmail.com" 
                  onClick={() => trackContactClick('email', 'footer')}
                  className="hover:text-gold transition-colors"
                >
                  vishnu.judovav@gmail.com
                </a>
              </li>
              <li className="mt-4 pt-4 border-t border-white-off/10 font-serif tracking-widest text-crimson">Tirunelveli & Chennai, India</li>
            </ul>
          </div>

          {/* Social Media Column */}
          <div>
            <h3 className="font-serif text-sm tracking-widest uppercase text-gold mb-6 border-b border-white-off/10 pb-4 inline-block font-semibold">Follow Us</h3>
            <ul className="space-y-4 font-sans text-sm text-white-off/60">
              <li>
                <a
                  href="https://www.instagram.com/vishakahu_academy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors flex items-center gap-3 group"
                >
                  <span className="flex items-center justify-center text-white-off/70 group-hover:border-gold group-hover:text-gold transition-colors">
                    <FaInstagram className="w-6 h-6" />
                  </span>
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/profile.php?id=61558976488887"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors flex items-center gap-3 group"
                >
                  <span className="flex items-center justify-center text-white-off/70 group-hover:border-gold group-hover:text-gold transition-colors">
                    <FaFacebook className="w-6 h-6" />
                  </span>
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/@MartialArtsAcademy2023"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors flex items-center gap-3 group"
                >
                  <span className="flex items-center justify-center text-white-off/70 group-hover:border-gold group-hover:text-gold transition-colors">
                    <FaYoutube className="w-6 h-6" />
                  </span>
                  YouTube
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/919629368936"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer_list')}
                  className="hover:text-gold transition-colors flex items-center gap-3 group"
                >
                  <span className="flex items-center justify-center text-white-off/70 group-hover:border-gold group-hover:text-gold transition-colors">
                    <FaWhatsapp className="w-6 h-6" />
                  </span>
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-white-off/10 flex flex-col md:flex-row items-center justify-between text-xs text-white-off/40 tracking-widest uppercase gap-4">
          <p>© {new Date().getFullYear()} Vishakahu Academy. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
