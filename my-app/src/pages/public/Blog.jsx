import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import PublicPage from '../../components/PublicPage';
import { Tilt3D } from '../../components/ui/Tilt3D';
import { Reveal } from '../../components/ui/Motion';
import { POSTS } from '../../data/blog';

const formatDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

const Blog = () => {
  const { slug } = useParams();
  if (!slug) {
    return (
      <PublicPage object="books" title="Study advice for JEE and NEET" subtitle="Short, practical reads for students and parents.">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {POSTS.map((p, i) => (
            <Reveal key={p.slug} delay={i * 90}>
            <Tilt3D max={8} className="h-full rounded-3xl border border-gray-100 shadow-card bg-white">
              <Link to={`/blog/${p.slug}`} className="block h-full p-6 rounded-3xl">
                <p className="text-sm text-gray-500">{formatDate(p.date)}</p>
                <h2 className="!text-xl font-extrabold text-gray-900 mt-2 leading-snug">{p.title}</h2>
                <p className="mt-2 text-gray-600 leading-relaxed">{p.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-bold text-brand-600">Read <FiArrowRight /></span>
              </Link>
            </Tilt3D>
            </Reveal>
          ))}
        </div>
      </PublicPage>
    );
  }
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) return <Navigate to="/blog" replace />;
  return (
    <PublicPage object="books" title={post.title} subtitle={post.description}>
      <article className="max-w-2xl mx-auto">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-brand-600"><FiArrowLeft /> All posts</Link>
        <p className="mt-6 text-sm text-gray-500">{formatDate(post.date)}</p>
        {post.body.map(([type, text]) => (type === 'h'
          ? <h2 key={text} className="!text-2xl font-extrabold text-gray-900 tracking-tight mt-10">{text}</h2>
          : <p key={text} className="mt-4 text-lg text-gray-700 leading-relaxed">{text}</p>))}
        <a href="/#demo-form" className="ui-btn-primary mt-12 px-6 py-3.5 rounded-2xl text-base">Book a free demo class <FiArrowRight /></a>
      </article>
    </PublicPage>
  );
};

export default Blog;
