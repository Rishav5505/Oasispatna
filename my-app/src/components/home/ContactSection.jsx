import React from 'react';
import Ico from './Ico';
import { FiMapPin, FiPhone, FiGlobe, FiClock, FiArrowRight, FiPhoneCall } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';
import SectionHeading from './SectionHeading';
import { Magnetic } from './fx';
import Wave3D from '../three/Wave3D';

const INFO = [
  { label: 'Address', icon: FiMapPin, body: <>Union Bank building near saguna more<br />Danapur patna -801503</> },
  { label: 'Phone', icon: FiPhone, body: <>9905424369, 8825198919</> },
  { label: 'Website', icon: FiGlobe, body: <>www.oasisjeeclasses.com</> },
  { label: 'Office Hours', icon: FiClock, body: <>Mon - Sat: 9:00 AM - 6:00 PM<br /><span className="text-gray-500 font-medium text-sm">Sunday: By Appointment</span></> },
];

export const ContactSection = () => (
  <section className="py-12 md:py-16 w-full bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading align="left" className="!mb-7" eyebrow="Contact" title="Visit" highlight="Us" subtitle="We're here to help you succeed" />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Reveal className="lg:col-span-2">
          <div className="ui-card h-full px-5 sm:px-6 flex flex-col divide-y divide-gray-100 dark:divide-white/5">
            {INFO.map(({ label, icon, body }) => (
              <div key={label} className="flex-1 flex items-center gap-4 py-4">
                <span className="shrink-0 w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center text-lg"><Ico as={icon} /></span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-500">{label}</p>
                  <p className="text-gray-900 dark:text-white font-semibold leading-snug break-words">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={120} className="lg:col-span-3">
          <div className="ui-card overflow-hidden h-[280px] sm:h-[340px] lg:h-full lg:min-h-[360px]">
            <iframe
              src="https://www.google.com/maps?q=Saguna+More+Danapur+Patna+801503&z=15&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              title="Oasis JEE Classes Location"
              className="w-full h-full"
            />
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

// The one final conversion band (footer CTA strip is hidden on Home).
export const FinalCta = () => (
  <section className="relative w-full bg-ink-950 text-white overflow-hidden">
    <Wave3D className="absolute inset-x-0 bottom-0 h-[55%] opacity-60" />
    <div className="absolute -top-32 left-1/4 w-[30rem] h-[30rem] rounded-full bg-brand-500/30 blur-[120px] home-orb pointer-events-none" />
    <div className="absolute -bottom-40 -right-20 w-[26rem] h-[26rem] rounded-full bg-brand-700/30 blur-[110px] pointer-events-none" />
    <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
    <span className="home-symbol absolute top-10 right-[8%] text-6xl font-serif text-white/10 pointer-events-none select-none" aria-hidden="true">∫</span>
    <span className="home-symbol absolute bottom-8 left-[6%] text-5xl font-serif text-white/10 pointer-events-none select-none" style={{ '--delay': '-3s' }} aria-hidden="true">π</span>

    <Reveal className="relative max-w-5xl mx-auto px-4 sm:px-6 py-14 md:py-16 text-center">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" /> Admissions Open 2026-27
      </span>
      <h2 className="mt-5 text-4xl sm:text-5xl font-black tracking-tight leading-[1.05]">
        Ready to start your <span className="ui-gradient-text home-lit">JEE journey?</span>
      </h2>
      <p className="mt-4 text-white/70 text-base md:text-lg max-w-xl mx-auto">
        Book a free demo class and meet our faculty — or talk to a counsellor today.
      </p>
      <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <Magnetic>
          <a href="#demo-form" className="home-shine ui-btn-primary w-full px-8 py-4 text-base rounded-2xl shadow-brand-glow group">
            Book Free Demo <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </a>
        </Magnetic>
        <a href="tel:+918825198919" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl border border-white/20 bg-white/5 font-bold hover:bg-white hover:text-ink-950 transition-all">
          <FiPhoneCall /> Call 8825198919
        </a>
      </div>
    </Reveal>
  </section>
);

export default ContactSection;
