import React from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';
import SectionHeading from './SectionHeading';
import { TiltCard } from './fx';
import demoPhoto from '../../assets/550553801_1326566848853849_2844293333794010026_n.jpg';
import batchPhoto from '../../assets/476640718_1290058428715783_719137760532989198_n.jpg';
import practicePhoto from '../../assets/475970746_1284020299319596_786940650357844988_n.jpg';
import rankPhoto from '../../assets/best 2.jpg';

// Copy only repeats what the courses, FAQ and form already promise
const STEPS = [
  { title: 'Sit in a free demo', text: 'Meet the faculty and see a real Oasis class before you pay anything.', img: demoPhoto },
  { title: 'Join the right batch', text: 'Class 7 to 12, only 25-30 students, so every teacher knows you by name.', img: batchPhoto },
  { title: 'Practise and test', text: 'Daily practice papers, topic tests and doubt clearing. Parents see it all.', img: practicePhoto },
  { title: 'Crack the exam', text: 'JEE, NEET, Olympiads or boards, with a full test series behind you.', img: rankPhoto },
];

// A staircase of real photos: every step stands one block higher than the last
const JourneySection = () => (
  <section className="w-full bg-[#fffaf5] py-12 md:py-16 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading align="left" className="!mb-7 lg:!mb-0" eyebrow="How it works" title="Four steps to your" highlight={'best\u00a0rank'} />
      <ol className="stairs">
        {STEPS.map((s, i) => (
          <li key={s.title} style={{ '--n': i }}>
            <Reveal delay={i * 130} className="stairs-col">
              <TiltCard max={10} className="stairs-card">
                <img src={s.img} alt="" loading="lazy" />
                <div className="stairs-copy">
                  <h3 className="text-lg font-extrabold tracking-tight text-ink-950"><span className="lg:hidden text-brand-600">{i + 1}. </span>{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{s.text}</p>
                </div>
              </TiltCard>
              <div className="stairs-block" aria-hidden="true"><span>{i + 1}</span></div>
            </Reveal>
          </li>
        ))}
      </ol>
      <a href="#demo-form" className="home-shine ui-btn-primary mt-7 px-7 py-3.5 rounded-2xl w-full sm:w-auto">Start with a free demo <FiArrowRight /></a>
    </div>
  </section>
);

export default JourneySection;
