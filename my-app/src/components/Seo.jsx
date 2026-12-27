import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoFor } from '../data/seo';

// Keeps title, description, canonical and share tags in step with the current page
const Seo = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const { title, description, url } = seoFor(pathname);
    document.title = title;
    const set = (selector, attr, value) => document.head.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', url);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [pathname]);
  return null;
};

export default Seo;
