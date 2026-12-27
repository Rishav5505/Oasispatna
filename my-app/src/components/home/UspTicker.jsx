import React from 'react';
import { Ticker } from './fx';

const USPS = [
  'Small batches of 25-30',
  'IIT-JEE focused faculty',
  'Regular topic tests',
  'Smart ERP parent portal',
  '100% doubt clearing',
  'Up to 100% scholarship',
  'AC smart classrooms',
  'Bio-metric attendance',
  'Free demo class',
];

const UspTicker = () => (
  <div className="bg-brand-gradient py-3 md:py-3.5 overflow-hidden" aria-label="Why students choose Oasis">
    <Ticker items={USPS} duration={38} separator="•" itemClassName="text-white text-sm md:text-base font-bold" />
  </div>
);

export default UspTicker;
