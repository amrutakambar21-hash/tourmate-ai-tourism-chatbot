import { useRef } from 'react';
import { Navbar } from './components/Navbar';
import { DestinationImage } from './components/DestinationImage';
import { ChatWorkspace } from './components/ChatWorkspace';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HERO_IMAGE } from './data/travelData';

export default function App() {
  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);

  function handleStartChat() {
    const chatSection = document.getElementById('chat-section');
    chatSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      chatInputRef.current?.focus();
    }, 350);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF9] text-[#0F2429]">
      <Navbar onStartChat={handleStartChat} />

      <main className="flex-1">
        {/* Scenic Travel Welcome Hero */}
        <section
          id="home"
          aria-labelledby="hero-heading"
          className="relative overflow-hidden bg-[#0D3832]"
        >
          <div className="absolute inset-0">
            <DestinationImage
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackTitle="TourMate AI Travel Companion"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#08242C]/75 via-[#0B3438]/65 to-[#092930]/85" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-24 sm:pt-16 sm:pb-28">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#BFE9F6] tracking-wide mb-3">
                AI Tourism Assistant &middot; Destinations, Itineraries &amp; Local Guides
              </p>
              <h1
                id="hero-heading"
                className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12] [text-wrap:balance]"
              >
                Explore destinations with your smart travel companion
              </h1>
              <p className="text-base sm:text-lg text-[#E4F4F8] mt-4 leading-relaxed max-w-xl">
                Hello! Welcome to TourMate AI. Ask naturally about tourist spots, day-by-day trip
                plans, best visiting seasons, local cuisines, travel tips, and approximate budgets.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Tourism Chatbot + Suggested Questions */}
        <ChatWorkspace inputRef={chatInputRef} />

        {/* Project Overview & Capabilities */}
        <AboutSection />

        {/* Feedback & Contact Form */}
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
