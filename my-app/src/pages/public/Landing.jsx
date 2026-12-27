import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiMapPin } from 'react-icons/fi';
import PublicPage from '../../components/PublicPage';
import { Tilt3D } from '../../components/ui/Tilt3D';
import { Reveal } from '../../components/ui/Motion';
import { LANDING } from '../../data/landing';

const Landing = ({ slug }) => {
  const p = LANDING[slug];
  return (
    <PublicPage
      title={p.title}
      subtitle={p.intro}
      action={<>
        <a href="/#demo-form" className="ui-btn-primary px-6 py-3.5 rounded-2xl text-base">Book a free demo <FiArrowRight /></a>
        <Link to="/scholarship-test" className="inline-flex items-center px-6 py-3.5 rounded-2xl font-bold bg-white/10 border border-white/20 hover:bg-white hover:text-ink-950 transition-colors">Take the scholarship test</Link>
      </>}
    >
      <h2 className="!text-3xl md:!text-4xl font-extrabold text-gray-900 tracking-tight">What you get at Oasis</h2>
      <div className="mt-8 grid sm:grid-cols-2 gap-5">
        {p.points.map(([title, text], i) => (
          <Reveal key={title} delay={(i % 2) * 90}>
          <Tilt3D max={8} className="h-full rounded-3xl bg-[#fffaf5] border border-brand-100 p-6">
            <h3 className="tilt-pop text-lg font-extrabold text-gray-900">{title}</h3>
            <p className="mt-2 text-gray-600 leading-relaxed">{text}</p>
          </Tilt3D>
          </Reveal>
        ))}
      </div>
      <h2 className="!text-3xl md:!text-4xl font-extrabold text-gray-900 tracking-tight mt-16">Common questions</h2>
      <dl className="mt-6 divide-y divide-gray-100 max-w-3xl">
        {p.faq.map(([q, a]) => (
          <Reveal key={q} className="py-5"><dt className="font-extrabold text-gray-900">{q}</dt><dd className="mt-1.5 text-gray-600 leading-relaxed">{a}</dd></Reveal>
        ))}
      </dl>
      <p className="mt-10 flex items-center gap-2 font-semibold text-gray-700"><FiMapPin className="text-brand-600 shrink-0" /> Union Bank building near Saguna More, Danapur, Patna 801503. <Link to="/contact" className="text-brand-600 underline underline-offset-4">Directions</Link></p>
    </PublicPage>
  );
};

export default Landing;
