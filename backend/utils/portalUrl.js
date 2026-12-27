// Address of the website for links in emails. FRONTEND_URL replaces it when the website moves to another address.
const portalUrl = (path = '/dashboard') => {
  const base = (process.env.FRONTEND_URL || 'https://oasispatna-ejbz.vercel.app').trim().replace(/\/+$/, '');
  return base ? base + path : '';
};

module.exports = { portalUrl };
