import React from 'react';
import {
  FaRocket, FaChartLine, FaBell, FaClipboardCheck, FaCalendarAlt, FaTachometerAlt, FaUserGraduate, FaTrophy,
  FaChalkboardTeacher, FaLightbulb, FaUsers, FaStar, FaPhone, FaEnvelope, FaMapMarkerAlt, FaArrowRight,
} from 'react-icons/fa';
import { BiWorld } from 'react-icons/bi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PageHero from '../../components/PageHero';
import Ico from '../../components/home/Ico';
import SectionHeading from '../../components/home/SectionHeading';
import PhotoCube from '../../components/home/PhotoCube';
import Object3D from '../../components/three/Object3D';
import { ScrollTilt, TiltCard } from '../../components/home/fx';
import { AnimatedNumber, Reveal } from '../../components/ui/Motion';
import best1 from '../../assets/best.jpg';
import best2 from '../../assets/best 2.jpg';
import best3 from '../../assets/best 3.jpg';
import heroUp1 from '../../assets/hero-up-1.jpg';

const STATS = [
  { icon: FaUserGraduate, count: 5000, suffix: '+', label: 'Students' },
  { icon: FaTrophy, count: 95, suffix: '%', label: 'Success rate' },
  { icon: FaChalkboardTeacher, count: 50, suffix: '+', label: 'Faculty' },
  { icon: BiWorld, count: 1500, suffix: '+', label: 'IIT selections' },
];

const JOURNEY = [
  { year: '2014', title: 'The Foundation', text: 'Started with a vision to revolutionize JEE coaching in Patna with just 50 students and 5 dedicated faculty members.', icon: FaRocket },
  { year: '2018', title: 'Rapid Growth', text: 'Achieved 90% success rate, expanded to 500+ students, and built a team of 20+ expert faculty from IITs.', icon: FaChartLine },
  { year: '2021', title: 'Digital Innovation', text: 'Launched advanced ERP platform with real-time tracking, online doubt resolution, and parent portal.', icon: FaTachometerAlt },
  { year: '2024', title: 'Excellence Milestone', text: 'Celebrating 5000+ successful students, 95% selection rate, and 1500+ IIT admissions.', icon: FaTrophy },
];

const FEATURES = [
  { icon: FaClipboardCheck, title: 'Real-Time Attendance', text: 'Automated attendance tracking with instant parent notifications via SMS and app' },
  { icon: FaChartLine, title: 'Performance Analytics', text: 'Advanced analytics dashboard showing progress, weak areas, and improvement trends' },
  { icon: FaBell, title: 'Smart Notifications', text: 'Automated alerts for tests, assignments, results, and important announcements' },
  { icon: FaUsers, title: 'Doubt Resolution Portal', text: '24/7 online doubt clearing through dedicated portal with faculty response within 2 hours' },
  { icon: FaCalendarAlt, title: 'Intelligent Scheduling', text: 'AI-powered test scheduling based on syllabus completion and student readiness' },
  { icon: FaTachometerAlt, title: 'Progress Dashboard', text: 'Comprehensive dashboard for students and parents to track all academic metrics' },
];

const APPROACH = [
  { icon: FaChalkboardTeacher, title: 'IIT alumni faculty', text: "Learn from those who've conquered JEE themselves - all our senior faculty are IIT graduates who understand the journey" },
  { icon: FaUsers, title: 'Small batch advantage', text: 'Maximum 30 students per batch ensures every student gets personalized attention and doubt resolution' },
  { icon: FaLightbulb, title: 'Conceptual clarity first', text: "We don't believe in rote learning - every concept is taught from fundamentals with real-world applications" },
];

const APART = ['Individual mentoring sessions', 'Parent-teacher meetings every month', 'Personalized study plans', '24/7 doubt resolution support', 'Regular motivational sessions'];

const CONTACTS = [
  { icon: FaPhone, label: 'Call us', value: '9905424369', href: 'tel:+919905424369' },
  { icon: FaEnvelope, label: 'Email us', value: 'admission@oasisjeeclasses.com', href: 'mailto:admission@oasisjeeclasses.com' },
  { icon: FaMapMarkerAlt, label: 'Visit us', value: 'Saguna More, Patna', href: '/contact' },
];

const About = () => (
  <div className="home-3d min-h-screen bg-[#fffaf5]">
    <Navbar />
    <PageHero
      eyebrow="10+ years of excellence in JEE coaching"
      title="About"
      highlight="Oasis JEE Classes"
      subtitle="Founded in 2014, we've been transforming dreams into reality. Providing world-class education that makes IIT dreams achievable for every aspiring student in Bihar."
      visual={<PhotoCube images={[heroUp1, best1, best2, best3]} />}
      overlap
    />

    <section className="relative z-10 -mt-14 max-w-6xl mx-auto px-4 sm:px-6">
      <Reveal className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {STATS.map(({ icon, count, suffix, label }) => (
          <TiltCard key={label} max={14} className="rounded-3xl">
            <div className="h-full rounded-3xl bg-white border border-brand-100 shadow-card p-5 md:p-6 text-center">
              <Ico as={icon} className="mx-auto text-2xl text-brand-500" aria-hidden="true" />
              <p className="mt-2 text-3xl md:text-4xl font-black text-ink-950 tracking-tight"><AnimatedNumber value={count} suffix={suffix} duration={1600} /></p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gray-500">{label}</p>
            </div>
          </TiltCard>
        ))}
      </Reveal>
    </section>

    {/* Journey: the line fills in as the visitor scrolls */}
    <section className="py-16 md:py-24 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Our journey" title="A decade of" highlight="Innovation" subtitle="From a small coaching center to Bihar's leading JEE institute" />
        <ScrollTilt className="page-timeline relative">
          <span className="page-timeline-line" aria-hidden="true" />
          <ol className="space-y-8 md:space-y-0">
            {JOURNEY.map(({ year, title, text, icon }, i) => (
              <li key={year} className={`relative pl-16 md:pl-0 md:w-1/2 md:-mt-6 first:mt-0 ${i % 2 ? 'md:ml-auto md:pl-14' : 'md:pr-14'}`}>
                <span className={`absolute left-0 top-6 z-10 w-12 h-12 rounded-2xl bg-ink-950 text-white text-lg flex items-center justify-center shadow-brand-glow ${i % 2 ? 'md:-left-6' : 'md:left-auto md:-right-6'}`}><Ico as={icon} aria-hidden="true" /></span>
                <Reveal>
                  <TiltCard className="rounded-3xl">
                    <div className="rounded-3xl bg-white border border-brand-100 shadow-card p-6 md:p-7">
                      <p className="text-4xl font-black tracking-tight ui-gradient-text">{year}</p>
                      <h3 className="mt-1 text-xl font-extrabold text-gray-900">{title}</h3>
                      <p className="mt-2 text-gray-600 leading-relaxed">{text}</p>
                    </div>
                  </TiltCard>
                </Reveal>
              </li>
            ))}
          </ol>
        </ScrollTilt>
      </div>
    </section>

    <section className="py-16 md:py-20 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Our purpose" title="Mission &" highlight="Vision" />
        <div className="grid md:grid-cols-2 gap-5 md:gap-7">
          <Reveal className="h-full">
            <TiltCard className="h-full rounded-[2rem]">
              <div className="h-full rounded-[2rem] bg-ink-950 text-white p-7 md:p-10 shadow-card-hover">
                <span className="text-5xl" aria-hidden="true">🎯</span>
                <h3 className="mt-5 text-3xl font-extrabold tracking-tight">Our <span className="ui-gradient-text">Mission</span></h3>
                <p className="mt-4 text-white leading-relaxed">To transform aspiring students into confident achievers by providing holistic, technology-enabled JEE coaching that goes beyond traditional teaching. We are committed to nurturing not just academic excellence, but critical thinking, problem-solving abilities, and the resilience needed to crack JEE. Through personalized mentorship and unwavering support, we bridge the gap between dreams and IITs.</p>
              </div>
            </TiltCard>
          </Reveal>
          <Reveal delay={120} className="h-full">
            <TiltCard className="h-full rounded-[2rem]">
              <div className="h-full rounded-[2rem] bg-brand-sunset text-white p-7 md:p-10 shadow-card-hover">
                <span className="text-5xl" aria-hidden="true">🚀</span>
                <h3 className="mt-5 text-3xl font-extrabold tracking-tight">Our Vision</h3>
                <p className="mt-4 text-white leading-relaxed text-lg font-semibold">To be the leading JEE coaching institute in Bihar, recognized nationally for innovation in teaching methodology, student success rates, and consistently producing top rankers who shape the future of engineering.</p>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>

    <section className="py-16 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Smart coaching" title="ERP-powered" highlight="Learning" subtitle="Technology meets education - track, analyze, and excel" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {FEATURES.map(({ icon, title, text }, i) => (
            <Reveal key={title} delay={(i % 3) * 90}>
              <TiltCard max={12} className="group h-full rounded-3xl">
                <div className="h-full rounded-3xl bg-white border border-brand-100 shadow-card p-6 md:p-8">
                  <span className="w-14 h-14 rounded-2xl bg-ink-950 text-white text-2xl flex items-center justify-center shadow-brand-soft group-hover:rotate-6 group-hover:scale-110 transition-transform"><Ico as={icon} aria-hidden="true" /></span>
                  <h3 className="mt-5 text-xl font-extrabold text-gray-900">{title}</h3>
                  <p className="mt-2 text-gray-600 leading-relaxed">{text}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <section className="py-16 md:py-20 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div>
          <SectionHeading align="left" className="!mb-8" eyebrow="Our approach" title="Faculty" highlight="Philosophy" subtitle="Mentorship over teaching" />
          <div className="space-y-6">
            {APPROACH.map(({ icon, title, text }, i) => (
              <Reveal key={title} delay={i * 90} className="flex items-start gap-5">
                <span className="shrink-0 w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 text-xl flex items-center justify-center"><Ico as={icon} aria-hidden="true" /></span>
                <div>
                  <h3 className="font-extrabold text-gray-900">{title}</h3>
                  <p className="mt-1 text-gray-600 leading-relaxed">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal>
          <TiltCard className="rounded-[2rem]">
            <div className="relative overflow-hidden rounded-[2rem] bg-ink-950 text-white p-7 md:p-10 shadow-card-hover">
              <Object3D kind="cap" className="h-52 -mt-4" />
              <h3 className="text-2xl font-extrabold tracking-tight">What sets us apart</h3>
              <ul className="mt-5 space-y-3.5 text-white/80 font-medium">
                {APART.map((t) => <li key={t} className="flex items-center gap-3"><FaStar className="shrink-0 text-brand-500" aria-hidden="true" /> {t}</li>)}
              </ul>
            </div>
          </TiltCard>
        </Reveal>
      </div>
    </section>

    <section className="py-16 md:py-20 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <SectionHeading title="Join the" highlight="Oasis family" subtitle="Transform your IIT dreams into reality. Experience personalized mentorship, cutting-edge technology, and proven methodology." className="!mb-8" />
        <Reveal className="flex flex-col sm:flex-row justify-center gap-3">
          <a href="/#demo-form" className="home-shine ui-btn-primary px-8 py-4 rounded-2xl text-base">Book free demo class <FaArrowRight /></a>
          <a href="tel:+918825198919" className="ui-btn-dark px-8 py-4 rounded-2xl text-base"><FaPhone /> Talk to a counselor</a>
        </Reveal>
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {CONTACTS.map(({ icon, label, value, href }, i) => (
            <Reveal key={label} delay={i * 80}>
              <a href={href} className="home-key h-full flex items-center gap-4 rounded-2xl bg-white border border-brand-100 p-5">
                <Ico as={icon} className="shrink-0 text-xl text-brand-600" aria-hidden="true" />
                <span className="min-w-0"><span className="block text-xs font-bold uppercase tracking-wider text-gray-500">{label}</span><span className="block font-bold text-gray-900 break-words">{value}</span></span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default About;
