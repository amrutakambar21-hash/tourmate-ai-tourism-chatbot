import { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';

interface NavbarProps {
  onStartChat: () => void;
}

export function Navbar({ onStartChat }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D8E8EC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="#home"
          onClick={handleNavClick}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F2429] hover:text-[#0E7C5B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] rounded-md"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0E7C5B] text-white shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>TourMate AI</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#3C565E]"
        >
          <a
            href="#home"
            className="hover:text-[#0E7C5B] hover:underline underline-offset-4 decoration-[#0E7C5B]/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] rounded-sm"
          >
            Home
          </a>
          <a
            href="#about"
            className="hover:text-[#0E7C5B] hover:underline underline-offset-4 decoration-[#0E7C5B]/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] rounded-sm"
          >
            About
          </a>
          <a
            href="#contact"
            className="hover:text-[#0E7C5B] hover:underline underline-offset-4 decoration-[#0E7C5B]/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] rounded-sm"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu button on small viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartChat();
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0E7C5B] hover:bg-[#0A6449] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] focus-visible:ring-offset-2"
          >
            Start Chat
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#2C464E] hover:bg-[#EAF4F8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E2EFF2] bg-white px-4 py-3 flex flex-col gap-1"
        >
          <a
            href="#home"
            onClick={handleNavClick}
            className="px-3 py-2.5 text-sm font-medium text-[#1E3B42] hover:bg-[#EDF7FB] hover:text-[#0E7C5B] rounded-lg transition-colors"
          >
            Home
          </a>
          <a
            href="#about"
            onClick={handleNavClick}
            className="px-3 py-2.5 text-sm font-medium text-[#1E3B42] hover:bg-[#EDF7FB] hover:text-[#0E7C5B] rounded-lg transition-colors"
          >
            About
          </a>
          <a
            href="#contact"
            onClick={handleNavClick}
            className="px-3 py-2.5 text-sm font-medium text-[#1E3B42] hover:bg-[#EDF7FB] hover:text-[#0E7C5B] rounded-lg transition-colors"
          >
            Contact
          </a>
        </nav>
      )}
    </header>
  );
}
