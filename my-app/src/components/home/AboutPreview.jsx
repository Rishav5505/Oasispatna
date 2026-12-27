import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiHeart, FiUsers, FiZap } from 'react-icons/fi';
import Ico from './Ico';
import { Reveal } from '../ui/Motion';
import SectionHeading from './SectionHeading';
import batchPhoto from '../../assets/475679772_1285121712542788_7912544254822272362_n.jpg';
import mentorPhoto from '../../assets/552586383_1326566728853861_1335730407087314294_n.jpg';
import classPhoto from '../../assets/552813229_1326566475520553_6957503931969458658_n.jpg';

const POINTS = [
  { icon: FiUsers, title: 'Small batches', text: '25 to 30 students, so nobody gets lost at the back.' },
  { icon: FiZap, title: 'Concepts before shortcuts', text: 'Every chapter starts from the basics, then moves to exam questions.' },
  { icon: FiHeart, title: 'Parents stay in the loop', text: 'Attendance, marks and fees are open to parents in their own portal.' },
];

const AboutPreview = () => (
  <section className="bg-[#fffaf5] py-12 md:py-16 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
      <Reveal className="about-photos">
        <img src={batchPhoto} alt="An Oasis batch with their teacher" loading="lazy" />
        <img src={mentorPhoto} alt="A teacher guiding a student" loading="lazy" />
        <img src={classPhoto} alt="A class at the Saguna More centre" loading="lazy" />
      </Reveal>
      <div>
        <SectionHeading align="left" className="!mb-6" eyebrow="About Oasis" title="Big dreams," highlight={'small\u00a0batches'} subtitle="A coaching institute at Saguna More, Danapur, preparing students of Class 7 to 12 for JEE, NEET, Olympiads and boards." />
        <ul className="space-y-4">
          {POINTS.map(({ icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="shrink-0 w-11 h-11 rounded-xl bg-brand-gradient text-white text-lg flex items-center justify-center"><Ico as={icon} /></span>
              <div><h3 className="text-base font-extrabold text-gray-900">{title}</h3><p className="text-gray-600 leading-relaxed">{text}</p></div>
            </li>
          ))}
        </ul>
        <Link to="/about" className="group mt-7 inline-flex items-center gap-2 font-bold text-brand-600 hover:text-brand-700">Read our story <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>
      </div>
    </div>
  </section>
);

export default AboutPreview;
