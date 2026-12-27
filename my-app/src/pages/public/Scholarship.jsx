import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiClock, FiSend } from 'react-icons/fi';
import PublicPage from '../../components/PublicPage';
import { toast } from '../../utils/notify';
import config from '../../config';

const API = `${config.API_URL}/scholarship`;
const CLASSES = ['Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', '12th passed'];
const errorText = (err, fallback) => err.response?.data?.message || fallback;
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const Exam = ({ session, onDone }) => {
  const { questions, token, title } = session;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [left, setLeft] = useState(session.secondsLeft);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const switches = useRef(0);
  const sending = useRef(false);

  const submit = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      const list = questions.filter((q) => answers[q._id] !== undefined && answers[q._id] !== '')
        .map((q) => (q.type === 'numerical' ? { questionId: q._id, numericAnswer: Number(answers[q._id]) } : { questionId: q._id, selectedOption: answers[q._id] }));
      const res = await axios.post(`${API}/submit`, { token, answers: list, tabSwitches: switches.current });
      onDone(res.data);
    } catch (err) {
      toast.error(errorText(err, 'Could not submit. Check your internet and try again.'));
      sending.current = false;
      setBusy(false);
    }
  }, [answers, questions, token, onDone]);

  const submitRef = useRef(submit);
  useEffect(() => { submitRef.current = submit; }, [submit]);
  useEffect(() => {
    const end = Date.now() + session.secondsLeft * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(id); submitRef.current(); }
    }, 1000);
    const onHide = () => { if (document.hidden) { switches.current += 1; toast.error('Please stay on this page. Leaving it is recorded.'); } };
    document.addEventListener('visibilitychange', onHide);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onHide); };
  }, [session.secondsLeft]);

  const q = questions[index];
  const answered = questions.filter((x) => answers[x._id] !== undefined && answers[x._id] !== '').length;
  const set = (v) => setAnswers((a) => ({ ...a, [q._id]: v }));

  return (
    <div className="fixed inset-0 z-[10000] bg-gray-50 overflow-y-auto">
      <header className="sticky top-0 bg-white border-b border-gray-100 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <p className="font-extrabold text-gray-900 truncate">{title}</p>
          <p className={`flex items-center gap-2 px-3 py-2 rounded-xl font-extrabold tabular-nums text-white ${left < 120 ? 'bg-red-600' : 'bg-ink-900'}`} role="timer"><FiClock /> {clock(left)}</p>
        </div>
      </header>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-1.5 mb-5">
          {questions.map((x, i) => {
            const on = answers[x._id] !== undefined && answers[x._id] !== '';
            return <button key={x._id} type="button" aria-label={`Question ${i + 1}`} onClick={() => setIndex(i)} className={`w-9 h-9 rounded-lg text-xs font-bold border ${i === index ? 'ring-2 ring-ink-900 ring-offset-1' : ''} ${on ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white border-gray-200 text-gray-600'}`}>{i + 1}</button>;
          })}
        </div>
        <section className="ui-card p-5 md:p-8">
          <p className="text-sm font-bold text-gray-500">Question {index + 1} of {questions.length} · +{q.marks || 1}{Number(q.negativeMarks) > 0 ? ` / −${q.negativeMarks}` : ''}</p>
          <p className="mt-3 text-lg md:text-xl font-semibold text-gray-900 whitespace-pre-wrap leading-relaxed">{q.questionText}</p>
          {q.type === 'numerical' ? (
            <input type="number" step="any" inputMode="decimal" aria-label="Your answer" value={answers[q._id] ?? ''} onChange={(e) => set(e.target.value)} placeholder="Type a number" className="ui-input mt-6 max-w-xs !text-xl font-bold" />
          ) : (
            <div className="mt-6 space-y-3">
              {q.options.map((o, i) => (
                <button key={i} type="button" onClick={() => set(i)} aria-pressed={answers[q._id] === i} className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left font-semibold transition-colors ${answers[q._id] === i ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-gray-100 bg-white text-gray-800 hover:border-brand-200'}`}>
                  <span className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-sm font-extrabold ${answers[q._id] === i ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}>{String.fromCharCode(65 + i)}</span>{o}
                </button>
              ))}
            </div>
          )}
        </section>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pb-10">
          <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className="ui-btn-secondary disabled:opacity-40"><FiArrowLeft /> Previous</button>
          {confirming ? (
            <div className="flex items-center gap-2"><span className="text-sm font-bold text-gray-700">{answered} of {questions.length} answered</span>
              <button type="button" onClick={() => setConfirming(false)} className="ui-btn-secondary">Go back</button>
              <button type="button" onClick={submit} disabled={busy} className="ui-btn-primary">{busy ? 'Submitting…' : 'Submit now'}</button></div>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirming(true)} className="ui-btn-dark"><FiSend /> Submit test</button>
              {index < questions.length - 1 && <button type="button" onClick={() => setIndex(index + 1)} className="ui-btn-primary">Next <FiArrowRight /></button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Scholarship = () => {
  const [info, setInfo] = useState(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', studentClass: CLASSES[4] });
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    axios.get(API).then((r) => setInfo(r.data)).catch(() => setFailed(true));
  }, []);

  const start = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await axios.post(`${API}/start`, form);
      setSession(res.data);
    } catch (err) {
      toast.error(errorText(err, 'Could not start the test. Please try again.'));
    } finally {
      setBusy(false);
    }
  };
  const field = (name, label, props) => (
    <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">{label}</span>
      <input required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className="ui-input" {...props} /></label>
  );

  if (session && !result) return <Exam session={session} onDone={setResult} />;

  return (
    <PublicPage object="trophy" title="Free scholarship test" subtitle="Take a short online test from home. You see your score the moment you submit.">
      {result ? (
        <div className="max-w-xl mx-auto text-center">
          <FiCheckCircle className="mx-auto text-5xl text-brand-500" />
          <h2 className="!text-3xl font-extrabold text-gray-900 mt-4">Your score</h2>
          <p className="mt-2 text-6xl font-extrabold ui-gradient-text tabular-nums">{result.score}<span className="text-2xl text-gray-400"> / {result.totalMarks}</span></p>
          <p className="mt-4 font-semibold text-gray-600">{result.correct} correct · {result.wrong} wrong · {result.unattempted} skipped</p>
          <p className="mt-6 text-gray-600">Our team will contact you on your mobile number about the scholarship.</p>
          <Link to="/courses" className="ui-btn-primary mt-8 px-6 py-3.5 rounded-2xl text-base">See our courses <FiArrowRight /></Link>
        </div>
      ) : failed ? (
        <p className="text-center text-gray-600">We could not load the test. Please refresh the page or call us on <a href="tel:+918825198919" className="font-bold text-brand-600">8825198919</a>.</p>
      ) : !info ? (
        <div className="ui-skeleton h-72 max-w-3xl mx-auto" aria-busy="true" />
      ) : !info.available ? (
        <div className="max-w-xl mx-auto text-center">
          <h2 className="!text-3xl font-extrabold text-gray-900">No test is open right now</h2>
          <p className="mt-3 text-gray-600">Book a free demo class and we will tell you when the next scholarship test opens.</p>
          <a href="/#demo-form" className="ui-btn-primary mt-7 px-6 py-3.5 rounded-2xl text-base">Book a free demo <FiArrowRight /></a>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            <h2 className="!text-3xl font-extrabold text-gray-900 tracking-tight">{info.title}</h2>
            {info.description && <p className="mt-3 text-gray-600 leading-relaxed whitespace-pre-wrap">{info.description}</p>}
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {[['Questions', info.questions], ['Minutes', info.duration], ['Marks', info.totalMarks]].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-[#fffaf5] border border-brand-100 p-4 text-center"><dd className="text-3xl font-extrabold text-brand-600 tabular-nums">{v}</dd><dt className="text-sm font-semibold text-gray-600">{l}</dt></div>
              ))}
            </dl>
            <ul className="mt-6 space-y-2 text-gray-600 list-disc pl-5">
              <li>One attempt per mobile number. The timer starts at once and does not pause.</li>
              {info.negativeMarks > 0 && <li>Wrong answers lose {info.negativeMarks} mark{info.negativeMarks === 1 ? '' : 's'}.</li>}
              <li>Stay on the test page; leaving it is recorded.</li>
            </ul>
          </div>
          <form onSubmit={start} className="ui-card p-6 md:p-8 space-y-4">
            {field('name', 'Student name', { autoComplete: 'name', maxLength: 120 })}
            {field('phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', pattern: '[6-9][0-9]{9}', title: '10-digit mobile number', autoComplete: 'tel-national' })}
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Class</span>
              <select value={form.studentClass} onChange={(e) => setForm({ ...form, studentClass: e.target.value })} className="ui-input">{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></label>
            <button type="submit" disabled={busy} className="ui-btn-primary w-full !py-4 text-base">{busy ? 'Starting…' : 'Start the test'}</button>
            <p className="text-xs text-gray-500">Oasis will use these details to contact you about this test and admission.</p>
          </form>
        </div>
      )}
    </PublicPage>
  );
};

export default Scholarship;
