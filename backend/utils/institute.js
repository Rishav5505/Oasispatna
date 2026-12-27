// Name and address on invoices, PDFs and emails
const institute = () => ({
  name: process.env.INSTITUTE_NAME || 'Oasis JEE Classes',
  address: process.env.INSTITUTE_ADDRESS || 'Union Bank Building, Danapur, Patna - 801503',
  gstin: process.env.INSTITUTE_GSTIN || '',
});

module.exports = { institute };
