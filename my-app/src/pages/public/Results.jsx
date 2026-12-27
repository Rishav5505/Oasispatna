import React from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import PageHero from '../../components/PageHero';
import SectionHeading from '../../components/home/SectionHeading';
import Object3D from '../../components/three/Object3D';
import { TiltCard } from '../../components/home/fx';
import { AnimatedNumber, Reveal } from '../../components/ui/Motion';
import { FaTrophy, FaMedal, FaStar, FaFire, FaChartBar, FaArrowRight } from 'react-icons/fa';
import { TOPPERS } from '../../data/toppers';

const Results = () => {
  const LOOKS = ['from-orange-600 via-orange-500 to-orange-700', 'from-ink-800 via-ink-900 to-ink-950', 'from-orange-500 via-orange-600 to-orange-400', 'from-ink-800 via-ink-800 to-ink-900'];
  const toppers = TOPPERS.map((t, i) => ({
    ...t, rank: `Maths-${t.maths}, Sci-${t.science}`, exam: 'Board Achievement', score: 'Outstanding Performance', gradient: LOOKS[i % LOOKS.length],
    icon: i === 3 ? <FaStar className="text-orange-200" /> : <FaMedal className="text-orange-200" />,
  }));

  const stats = [
    { label: 'Successful Students', value: 1000, suffix: '+', icon: <FaTrophy />, color: 'text-orange-600' },
    { label: 'Success Rate', value: 95, suffix: '%', icon: <FaFire />, color: 'text-orange-500' },
    { label: 'Years of Trust', value: 15, suffix: '+', icon: <FaStar />, color: 'text-orange-400' },
    { label: 'Expert Faculty', value: 10, suffix: '+', icon: <FaChartBar />, color: 'text-ink-950' }
  ];

  return (
    <div className="home-3d min-h-screen bg-[#fffaf5] flex flex-col selection:bg-orange-500 selection:text-white">
      <Navbar />

      <PageHero eyebrow="Legacy of excellence" title="Our" highlight="Hall of Fame" subtitle="Every year, our students break records and redefine success. Meet the warriors who conquered the toughest exams with precision." visual={<Object3D kind="trophy" className="h-64 lg:h-96 -my-6" />} overlap />

      {/* Impact Stats */}
      <section className="py-8 md:py-12 bg-white shadow-xl relative z-20 -mt-16 overflow-hidden rounded-[2rem] w-[calc(100%-2rem)] max-w-6xl mx-auto border border-orange-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center group p-3 border-r border-orange-50 last:border-0">
                <div className={`text-3xl mb-3 flex justify-center ${stat.color} group-hover:scale-110 group-hover:rotate-12 transition-all duration-300`}>
                  {stat.icon}
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-1 tracking-tight">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toppers Spotlight */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <SectionHeading eyebrow="Champions league" title="Elite performers" highlight="2024" subtitle="Leading the way to premier institutions across India" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {toppers.map((topper, index) => (
              <Reveal key={index} delay={index * 120} className="group relative">
                <TiltCard max={16} className="h-full rounded-[2rem]">
                <div className={`bg-gradient-to-br ${topper.gradient} rounded-[2rem] p-6 text-white h-full relative overflow-hidden shadow-xl shadow-orange-950/20`}>
                  {/* Decorative Overlay */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8 blur-[15px]"></div>
                  <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full -ml-8 -mb-8 blur-[15px]"></div>

                  <div className="text-5xl mb-6 flex justify-center transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 drop-shadow-2xl">
                    {topper.icon}
                  </div>
                  <div className="text-center relative z-10">
                    <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-bold tracking-widest uppercase mb-4 text-white border border-white/20">
                      {topper.badge}
                    </span>
                    <h3 className="text-2xl font-bold mb-1 tracking-tight uppercase">{topper.name}</h3>
                    <p className="text-orange-100 text-[10px] font-bold uppercase tracking-widest mb-6">{topper.exam}</p>

                    <div className="bg-black/20 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
                      <div className="text-[9px] text-white/60 font-bold uppercase tracking-widest mb-1">Academic Record</div>
                      <div className="text-xl font-bold tracking-tight">{topper.rank}</div>
                      <div className="h-0.5 bg-gradient-to-r from-transparent via-white/20 to-transparent my-3"></div>
                      <div className="text-xs text-white font-bold uppercase tracking-widest">{topper.score}</div>
                    </div>
                  </div>
                </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 text-center">
        <Reveal>
          <a href="/#demo-form" className="home-shine ui-btn-primary px-9 py-4 rounded-2xl text-base">Be the next topper <FaArrowRight /></a>
        </Reveal>
      </section>

      <Footer />
    </div>
  );
};

export default Results;
