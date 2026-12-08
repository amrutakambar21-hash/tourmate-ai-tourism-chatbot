import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';

interface ContactErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Destination Suggestion');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  function validate(): ContactErrors {
    const nextErrors: ContactErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        confirmation?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Could not submit your message. Please try again.');
      }

      setConfirmation(
        data.confirmation || 'Thank you! Your message has been sent to the TourMate AI team.'
      );
      setName('');
      setEmail('');
      setTopic('Destination Suggestion');
      setMessage('');
    } catch (err: unknown) {
      setServerError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 sm:py-24 bg-[#F6FAF9]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Contact Information Column */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-sm font-semibold text-[#0E7C5B] mb-2">
                Contact &amp; Feedback
              </p>
              <h2
                id="contact-heading"
                className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F2429] leading-tight [text-wrap:balance]"
              >
                Have feedback or a destination idea?
              </h2>
            </div>

            <p className="text-[#435E66] text-[0.975rem] leading-relaxed">
              Share your feedback on TourMate AI, suggest new travel prompts to test, or reach out
              regarding this third-year engineering project.
            </p>

            <div className="pt-2 space-y-3.5 text-sm text-[#355159]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-[#E6F4F9] text-[#0B6687] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-[#0F2429]">Project Inquiries</p>
                  <p className="text-[#4F6B73]">tourmate.project@college-demo.edu</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-[#E7F5EF] text-[#0E7C5B] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-[#0F2429]">Academic Department</p>
                  <p className="text-[#4F6B73]">Department of Computer Science &amp; Engineering</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#D4E6EA] rounded-2xl p-6 sm:p-8 shadow-xs">
              {confirmation ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-[#E8F6F1] text-[#0E7C5B] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F2429]">Message Received</h3>
                  <p className="text-sm sm:text-base text-[#425E66] max-w-md mx-auto leading-relaxed">
                    {confirmation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="mt-2 inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0E7C5B] hover:bg-[#0A6449] rounded-lg transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#16343B] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="e.g., Ananya Rao"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FCFD] border border-[#CBE0E6] text-sm text-[#0F2429] placeholder:text-[#749098] focus:outline-none focus:border-[#0E7C5B] focus:ring-2 focus:ring-[#0E7C5B]/15"
                      />
                      {errors.name && (
                        <p className="text-xs text-[#B42B2B] mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#16343B] mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FCFD] border border-[#CBE0E6] text-sm text-[#0F2429] placeholder:text-[#749098] focus:outline-none focus:border-[#0E7C5B] focus:ring-2 focus:ring-[#0E7C5B]/15"
                      />
                      {errors.email && (
                        <p className="text-xs text-[#B42B2B] mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-sm font-medium text-[#16343B] mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FCFD] border border-[#CBE0E6] text-sm text-[#0F2429] focus:outline-none focus:border-[#0E7C5B] focus:ring-2 focus:ring-[#0E7C5B]/15"
                    >
                      <option value="Destination Suggestion">Destination Suggestion</option>
                      <option value="Chatbot Feedback">Chatbot Feedback</option>
                      <option value="College Project Question">College Project Question</option>
                      <option value="General Inquiry">General Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#16343B] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Write your feedback or question here..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FCFD] border border-[#CBE0E6] text-sm text-[#0F2429] placeholder:text-[#749098] focus:outline-none focus:border-[#0E7C5B] focus:ring-2 focus:ring-[#0E7C5B]/15 resize-y"
                    />
                    {errors.message && (
                      <p className="text-xs text-[#B42B2B] mt-1">{errors.message}</p>
                    )}
                  </div>

                  {serverError && (
                    <p role="alert" className="text-sm text-[#B42B2B]">
                      {serverError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E7C5B] hover:bg-[#0A6449] rounded-lg transition-colors cursor-pointer disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] focus-visible:ring-offset-2"
                  >
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
