import React from 'react';
import Ico from './Ico';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiUsers, FiUser, FiBookOpen, FiSettings } from 'react-icons/fi';
import { Reveal } from '../ui/Motion';

const PORTALS = [
  { role: 'student', label: 'Student Portal', desc: 'Tests, notes & live classes', icon: FiUser },
  { role: 'teacher', label: 'Teacher Portal', desc: 'Attendance, marks & content', icon: FiBookOpen },
  { role: 'parent', label: 'Parent Portal', desc: 'Progress, fees & alerts', icon: FiUsers },
  { role: 'admin', label: 'Admin Portal', desc: 'Manage the institute', icon: FiSettings },
];

const StatsStrip = () => {
  return (
    <section id="portal-login" className="relative z-20 bg-white">
      {/* Portal shortcuts */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10 md:pb-12">
        <div className="flex items-center justify-center gap-3 mb-5">
          <span className="h-px w-8 bg-gray-200" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">Already with us? Jump into your portal</span>
          <span className="h-px w-8 bg-gray-200" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {PORTALS.map(({ role, label, desc, icon }, i) => (
            <Reveal key={role} delay={i * 70}>
              <Link
                to={`/login?role=${role}`}
                className="group h-full flex items-center gap-3 p-3 md:p-4 rounded-2xl home-key bg-white border border-gray-100"
              >
                <div className="shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center text-lg group-hover:bg-brand-gradient group-hover:text-white group-hover:-rotate-6 transition-all duration-300">
                  <Ico as={icon} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[13px] sm:text-sm text-gray-900 leading-tight">{label}</p>
                  <p className="hidden sm:block text-xs text-gray-500 truncate">{desc}</p>
                </div>
                <FiArrowRight className="hidden md:block text-gray-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsStrip;
