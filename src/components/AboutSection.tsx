import { PROJECT_CAPABILITIES } from '../data/travelData';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-white border-y border-[#DCEBEE] py-16 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12 sm:mb-16">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#0E7C5B] mb-2">
              About TourMate AI
            </p>
            <h2
              id="about-heading"
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F2429] leading-tight [text-wrap:balance]"
            >
              Conversational travel guidance built for clarity and ease
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4 text-[#415C64] text-[0.975rem] leading-relaxed">
            <p>
              TourMate AI is a full-stack AI Tourism Chatbot created as a third-year engineering
              college project. Instead of searching through dozens of scattered travel blogs,
              travelers can ask natural questions in plain English and receive structured,
              easy-to-read recommendations in seconds.
            </p>
            <p>
              The application pairs a responsive React interface with a secure Node.js and Express
              backend connected to Google&apos;s Gemini AI model. Your recent conversation stays in
              context during the session, so follow-up questions like &ldquo;What about its
              food?&rdquo; or &ldquo;Plan a 2-day budget for that trip&rdquo; work naturally.
            </p>
          </div>
        </div>

        {/* Capabilities Asymmetric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {PROJECT_CAPABILITIES.map((item, idx) => (
            <div
              key={item.number}
              className={`rounded-2xl border border-[#DCEBEF] p-6 sm:p-7 transition-colors ${
                idx === 0 || idx === 3 ? 'bg-[#F5FBFC]' : 'bg-white'
              }`}
            >
              <span className="text-sm font-bold text-[#0E7C5B] tabular-nums">
                {item.number}
              </span>
              <h3 className="text-lg font-bold text-[#0F2429] mt-2 tracking-tight">
                {item.title}
              </h3>
              <p className="text-sm sm:text-[0.9375rem] text-[#445F67] leading-relaxed mt-2.5">
                {item.description}
              </p>
              <p className="text-xs font-medium text-[#1E6780] mt-4 pt-3.5 border-t border-[#E1EFF3]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
