import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import SectionHeading from './SectionHeading';
import { TiltCard } from './fx';
import { Reveal } from '../ui/Motion';
import { POSTS } from '../../data/blog';
import p1 from '../../assets/475970746_1284020299319596_786940650357844988_n.jpg';
import p2 from '../../assets/best.jpg';
import p3 from '../../assets/476640718_1290058428715783_719137760532989198_n.jpg';

const PHOTOS = [p1, p2, p3];

const BlogPreview = () => (
  <section className="bg-white py-12 md:py-16 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeading
        align="left" className="!mb-7" eyebrow="Blog" title="Study advice" highlight={'that\u00a0works'}
        action={<Link to="/blog" className="self-start md:self-auto group inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700">All articles <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>}
      />
      <div className="grid md:grid-cols-3 gap-4 md:gap-5">
        {POSTS.slice(0, 3).map((post, i) => (
          <Reveal key={post.slug} delay={i * 100}>
            <TiltCard max={8} className="h-full rounded-3xl">
              <Link to={`/blog/${post.slug}`} className="group h-full flex md:block rounded-3xl bg-white border border-brand-100 shadow-card overflow-hidden">
                <img src={PHOTOS[i]} alt="" loading="lazy" className="w-28 sm:w-44 md:w-full md:h-40 object-cover shrink-0" />
                <span className="block p-4 md:p-5">
                  <span className="block text-lg font-extrabold leading-snug text-gray-900 group-hover:text-brand-600 transition-colors">{post.title}</span>
                  <span className="block mt-2 text-sm text-gray-600 leading-relaxed">{post.description}</span>
                </span>
              </Link>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default BlogPreview;
