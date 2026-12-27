import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import PageHero from './PageHero';
import Atom3D from './three/Atom3D';
import Object3D from './three/Object3D';

// Public page frame: navbar, dark 3D hero, content, footer. `object` picks the 3D shape (default: the atom).
const PublicPage = ({ title, subtitle, action, object, children }) => (
  <div className="home-3d min-h-screen bg-white">
    <Navbar />
    <PageHero
      title={title}
      subtitle={subtitle}
      visual={object ? <Object3D kind={object} className="h-56 lg:h-80 -my-4" /> : <Atom3D className="h-56 lg:h-80 -my-4" />}
    >
      {action && <div className="mt-8 flex flex-wrap gap-3">{action}</div>}
    </PageHero>
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">{children}</main>
    <Footer />
  </div>
);

export default PublicPage;
