/** Library. <LibraryDesk students/> for admin & staff; <MyLibrary studentId?/> for students and parents. */
import React, { useMemo, useState } from 'react';
import { FiBook, FiPlus, FiEdit2, FiTrash2, FiBell, FiCheck, FiUserPlus } from 'react-icons/fi';
import { useI18n } from '../../i18n/useI18n';
import { toDateInput } from '../common/api';
import Modal from '../common/Modal';
import { Head, Empty, Loading, Field, Pill, Tabs, SearchBox, ConfirmButton, StudentPicker } from './ui';
import { call, useAction, useFormat, useLoad } from './useCampus';

const BLANK = { title: '', author: '', subject: '', shelf: '', copies: 1 };
const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return toDateInput(d); };
const isLate = (i) => !i.returnedAt && i.dueDate < toDateInput(new Date());

const useBookSearch = (books) => {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return (books || []).filter(b => !k || `${b.title} ${b.author || ''} ${b.subject || ''}`.toLowerCase().includes(k));
  }, [books, q]);
  return { q, setQ, list };
};

const BookInfo = ({ book }) => {
  const { t } = useI18n();
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="font-extrabold text-gray-900 dark:text-white break-words min-w-0">{book.title}</p>
        <Pill tone={book.available > 0 ? 'green' : 'red'}>{t('campus.lib.free', { n: book.available, total: book.copies })}</Pill>
      </div>
      <p className="text-xs text-gray-500 mt-1">{[book.author, book.subject, book.shelf && t('campus.lib.onShelf', { shelf: book.shelf })].filter(Boolean).join(' · ')}</p>
    </>
  );
};

export function LibraryDesk({ students = [] }) {
  const { t } = useI18n();
  const fmt = useFormat();
  const [tab, setTab] = useState('out');
  const books = useLoad('/library/books');
  const issues = useLoad('/library/issues');
  const { busy, run } = useAction();
  const { q, setQ, list } = useBookSearch(books.data);
  const [form, setForm] = useState(null); // add / edit a book
  const [issue, setIssue] = useState(null); // { book, studentId, dueDate }
  const refresh = () => { books.reload(); issues.reload(); };
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const saveBook = async (e) => {
    e.preventDefault();
    const ok = await run(() => call(form._id ? 'put' : 'post', `/library/books${form._id ? `/${form._id}` : ''}`, form), t('campus.saved'));
    if (ok) { setForm(null); books.reload(); }
  };
  const giveBook = async (e) => {
    e.preventDefault();
    const ok = await run(() => call('post', '/library/issues', { bookId: issue.book._id, studentId: issue.studentId, dueDate: issue.dueDate }), t('campus.lib.issued'));
    if (ok) { setIssue(null); refresh(); }
  };
  const act = async (fn, text) => { if (await run(fn, text)) refresh(); };

  return (
    <div className="space-y-6">
      <Head
        icon={FiBook} title={t('campus.nav.library')} subtitle={t('campus.lib.subDesk')}
        action={<button type="button" onClick={() => setForm(BLANK)} className="ui-btn-primary"><FiPlus /> {t('campus.lib.add')}</button>}
      />
      <Tabs value={tab} onChange={setTab} options={[{ id: 'out', label: t('campus.lib.out'), count: issues.data?.length }, { id: 'books', label: t('campus.lib.books') }]} />

      {tab === 'out' && (issues.data === null ? <Loading /> : issues.data.length === 0 ? <Empty text={t('campus.lib.noneOut')} icon={FiBook} /> : (
        <ul className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {issues.data.map(i => (
            <li key={i._id} className="ui-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-extrabold text-gray-900 dark:text-white break-words">{i.bookTitle}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{i.studentId?.name || t('campus.removed')} <span className="text-gray-400">{i.studentId?.classId?.name}</span></p>
                </div>
                <Pill tone={isLate(i) ? 'red' : 'gray'}>{t(isLate(i) ? 'campus.lib.late' : 'campus.lib.due', { date: fmt.day(i.dueDate) })}</Pill>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => act(() => call('patch', `/library/issues/${i._id}/return`), t('campus.lib.returned'))} className="ui-btn-primary !py-2 !text-sm"><FiCheck /> {t('campus.lib.takeBack')}</button>
                {i.studentId && <button type="button" disabled={busy} onClick={() => run(() => call('post', `/library/issues/${i._id}/remind`), t('campus.lib.reminded'))} className="ui-btn-secondary !py-2 !text-sm"><FiBell /> {t('campus.lib.remind')}</button>}
              </div>
            </li>
          ))}
        </ul>
      ))}

      {tab === 'books' && (
        <div className="space-y-4">
          <SearchBox value={q} onChange={setQ} placeholder={t('campus.lib.search')} />
          {books.data === null ? <Loading /> : list.length === 0 ? <Empty text={t('campus.lib.noBooks')} icon={FiBook} /> : (
            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {list.map(b => (
                <li key={b._id} className="ui-card p-4 sm:p-5 flex flex-col">
                  <BookInfo book={b} />
                  <div className="mt-auto pt-3 flex flex-wrap items-center gap-1">
                    <button type="button" disabled={b.available < 1} onClick={() => setIssue({ book: b, studentId: '', dueDate: inDays(14) })} className="ui-btn-secondary !py-2 !text-sm mr-auto"><FiUserPlus /> {t('campus.lib.give')}</button>
                    <button type="button" onClick={() => setForm(b)} aria-label={t('campus.lib.edit')} className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-white/5"><FiEdit2 /></button>
                    <ConfirmButton disabled={busy} onConfirm={() => act(() => call('delete', `/library/books/${b._id}`), t('campus.deleted'))}><FiTrash2 /> <span className="sr-only">{t('common.delete')}</span></ConfirmButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={t(form?._id ? 'campus.lib.edit' : 'campus.lib.add')}>
        {form && (
          <form onSubmit={saveBook} className="space-y-4">
            <Field label={t('campus.lib.title')}><input className="ui-input" required maxLength={200} value={form.title} onChange={set('title')} /></Field>
            <Field label={t('campus.lib.author')}><input className="ui-input" maxLength={150} value={form.author || ''} onChange={set('author')} /></Field>
            <Field label={t('campus.lib.subject')}><input className="ui-input" maxLength={80} value={form.subject || ''} onChange={set('subject')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('campus.lib.shelf')}><input className="ui-input" maxLength={40} value={form.shelf || ''} onChange={set('shelf')} /></Field>
              <Field label={t('campus.lib.copies')}><input className="ui-input" type="number" min={1} max={1000} required value={form.copies} onChange={set('copies')} /></Field>
            </div>
            <button type="submit" disabled={busy} className="ui-btn-primary w-full justify-center">{t('common.save')}</button>
          </form>
        )}
      </Modal>
      <Modal open={!!issue} onClose={() => setIssue(null)} title={issue ? t('campus.lib.giveTitle', { title: issue.book.title }) : ''}>
        {issue && (
          <form onSubmit={giveBook} className="space-y-4">
            <Field label={t('campus.student')}><StudentPicker students={students} value={issue.studentId} onChange={id => setIssue(x => ({ ...x, studentId: id }))} /></Field>
            <Field label={t('campus.lib.returnBy')}><input className="ui-input" type="date" required min={inDays(0)} value={issue.dueDate} onChange={e => setIssue({ ...issue, dueDate: e.target.value })} /></Field>
            <button type="submit" disabled={busy || !issue.studentId} className="ui-btn-primary w-full justify-center">{t('campus.lib.give')}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

export const MyBooks = ({ studentId }) => {
  const { t } = useI18n();
  const fmt = useFormat();
  const { data } = useLoad(`/library/mine${studentId ? `?studentId=${studentId}` : ''}`);
  if (data === null) return <Loading />;
  if (!data.length) return <Empty text={t('campus.lib.noneMine')} icon={FiBook} />;
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {data.map(i => (
        <li key={i._id} className="ui-card p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-extrabold text-gray-900 dark:text-white break-words">{i.bookTitle}</p>
            {i.bookId?.author && <p className="text-xs text-gray-500 mt-0.5">{i.bookId.author}</p>}
          </div>
          {i.returnedAt ? <Pill tone="green">{t('campus.lib.returned')}</Pill> : <Pill tone={isLate(i) ? 'red' : 'amber'}>{t(isLate(i) ? 'campus.lib.late' : 'campus.lib.due', { date: fmt.day(i.dueDate) })}</Pill>}
        </li>
      ))}
    </ul>
  );
};

export function MyLibrary() {
  const { t } = useI18n();
  const [tab, setTab] = useState('mine');
  const { data } = useLoad(tab === 'books' ? '/library/books' : null);
  const { q, setQ, list } = useBookSearch(data);
  return (
    <div className="space-y-6">
      <Head icon={FiBook} title={t('campus.nav.library')} subtitle={t('campus.lib.sub')} />
      <Tabs value={tab} onChange={setTab} options={[{ id: 'mine', label: t('campus.lib.mine') }, { id: 'books', label: t('campus.lib.books') }]} />
      {tab === 'mine' ? <MyBooks /> : (
        <div className="space-y-4">
          <SearchBox value={q} onChange={setQ} placeholder={t('campus.lib.search')} />
          {data === null ? <Loading /> : list.length === 0 ? <Empty text={t('campus.lib.noBooks')} icon={FiBook} /> : (
            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">{list.map(b => <li key={b._id} className="ui-card p-4 sm:p-5"><BookInfo book={b} /></li>)}</ul>
          )}
        </div>
      )}
    </div>
  );
}
