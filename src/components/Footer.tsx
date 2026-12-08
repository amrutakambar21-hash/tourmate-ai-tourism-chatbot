import { Compass } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-white border-t border-[#D8E8EC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-7 h-7 rounded-md bg-[#0E7C5B] text-white">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-bold text-sm text-[#0F2429]">TourMate AI</span>
        </div>

        <p className="text-sm text-[#4E6A72] text-center">
          Developed as a College Engineering Project
        </p>

        <nav aria-label="Footer navigation" className="flex items-center gap-6 text-sm text-[#46626A]">
          <a href="#home" className="hover:text-[#0E7C5B] transition-colors">
            Home
          </a>
          <a href="#about" className="hover:text-[#0E7C5B] transition-colors">
            About
          </a>
          <a href="#contact" className="hover:text-[#0E7C5B] transition-colors">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
