import React, { useCallback, useEffect, useState } from 'react';
import { FiAward, FiCheckCircle, FiExternalLink, FiMessageCircle, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import config from '../../config';
import { toast } from '../../utils/notify';
import { PageHeader } from './AdminUI';

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });
const message = (err, fallback) => err.response?.data?.message || fallback;

// Public scholarship test attempts
export const ScholarshipResults = () => {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => axios.get(`${config.API_URL}/scholarship/attempts`, { headers: headers() })
    .then((r) => { setRows(r.data); setError(''); })
    .catch((err) => setError(message(err, 'Could not load the attempts'))), []);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <PageHeader icon={FiAward} title="Scholarship test" subtitle="Students who took the public test, best score first. Each one is also saved in Demo Requests." />
      <div className="flex flex-wrap gap-3">
        <a href="/scholarship-test" target="_blank" rel="noopener noreferrer" className="ui-btn-secondary"><FiExternalLink /> Open test page</a>
        <button type="button" onClick={load} className="ui-btn-secondary"><FiRefreshCw /> Refresh</button>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400">To open a test: Teacher Portal, Online Tests, then turn on &ldquo;Scholarship test&rdquo; on an active test.</p>
      <div className="ui-card overflow-x-auto">
        <table className="ui-rtable w-full min-w-[760px] text-left text-sm">
          <thead><tr className="text-xs text-gray-500 border-b border-gray-100 dark:border-white/5">{['Student', 'Mobile', 'Class', 'Test', 'Score', 'Left the page', 'Date'].map((h) => <th key={h} className="px-5 py-3 font-bold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-50 dark:divide-white/5 text-gray-700 dark:text-gray-200">
            {(rows || []).map((r) => (
              <tr key={r._id}>
                <td className="px-5 py-3"><p className="font-bold text-gray-900 dark:text-white">{r.name}</p><p className="text-xs text-gray-500">{r.email}</p></td>
                <td className="px-5 py-3"><a href={`tel:+91${r.phone}`} className="font-semibold text-brand-600">{r.phone}</a></td>
                <td className="px-5 py-3">{r.studentClass}</td>
                <td className="px-5 py-3">{r.testId?.title || 'Deleted test'}</td>
                <td className="px-5 py-3 font-extrabold tabular-nums">{r.submittedAt ? `${r.score}/${r.totalMarks}` : 'Not submitted'}</td>
                <td className="px-5 py-3 tabular-nums">{r.submittedAt ? `${r.tabSwitches} times` : ''}</td>
                <td className="px-5 py-3">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
            {(error || !rows || rows.length === 0) && <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-500">{error || (rows ? 'No attempts yet' : 'Loading…')}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
};

// WhatsApp / SMS alert status + test message
export const AlertSettings = () => {
  const [status, setStatus] = useState(null);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    axios.get(`${config.API_URL}/notifications/alerts/status`, { headers: headers() }).then((r) => setStatus(r.data)).catch(() => {});
  }, []);
  if (!status) return null;
  const channel = status.channel === 'whatsapp' ? 'WhatsApp' : 'SMS';
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await axios.post(`${config.API_URL}/notifications/alerts/test`, { phone }, { headers: headers() });
      toast.success(r.data.message);
    } catch (err) {
      toast.error(message(err, 'The message could not be sent'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="ui-card p-6 max-w-3xl mx-auto mt-6">
      <h3 className="flex items-center gap-2 text-lg font-extrabold text-gray-900 dark:text-white"><FiMessageCircle className="text-brand-600" /> Parent alerts by {channel}</h3>
      {status.configured ? (
        <>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"><FiCheckCircle className="text-emerald-500" /> On. Parents get absence, fee and result alerts.</p>
          {status.channel === 'whatsapp' && !status.template && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">Add an approved WhatsApp template (TWILIO_WA_TEMPLATE_SID); without it most alerts will not be delivered.</p>}
          <form onSubmit={send} className="mt-4 flex flex-wrap gap-2">
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" aria-label="Mobile number for the test message" className="ui-input !w-56" />
            <button type="submit" disabled={busy} className="ui-btn-primary">{busy ? 'Sending…' : 'Send test message'}</button>
          </form>
        </>
      ) : <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Off. Add the Twilio keys on the server to start absence, fee and result alerts. The steps are in the README.</p>}
    </section>
  );
};
