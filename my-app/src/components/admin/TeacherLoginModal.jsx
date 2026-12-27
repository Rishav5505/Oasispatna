import React, { useState } from 'react';
import { FiCheck, FiEye, FiEyeOff, FiKey } from 'react-icons/fi';
import { Modal, inputCls, labelCls } from './AdminUI';
import { api, toastError } from './adminApi';
import { notify } from '../../utils/notify';

const MIN_PASSWORD = 6;

// Admin sets a new password (and can correct the login email) for a teacher.
// Saved passwords are hashed, so the old one can never be shown.
const TeacherLoginModal = ({ teacher, onClose, onSaved }) => {
  const [email, setEmail] = useState(teacher.email || '');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(true);
  const [saving, setSaving] = useState(false);

  const newEmail = email.trim().toLowerCase();
  const emailChanged = newEmail !== (teacher.email || '');

  const save = async (e) => {
    e.preventDefault();
    if (!emailChanged && !password) return notify('Enter a new password or change the email');
    if (emailChanged && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return notify('Please enter a valid email, like name@gmail.com');
    if (password && password.length < MIN_PASSWORD) return notify(`Password must be at least ${MIN_PASSWORD} characters`);
    const body = {};
    if (emailChanged) body.email = newEmail;
    if (password) body.password = password;
    setSaving(true);
    try {
      await api.put(`/users/${teacher._id}`, body);
      notify(`Login details updated successfully for ${teacher.name}`);
      onSaved?.();
      onClose();
    } catch (err) {
      toastError(err, 'Failed to update login details');
      setSaving(false);
    }
  };

  return (
    <Modal icon={FiKey} title="Login details" subtitle={teacher.name} onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={save} className="space-y-5" autoComplete="off">
        <div>
          <label className={labelCls} htmlFor="tl-email">Login email</label>
          <input id="tl-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoComplete="off" required />
        </div>
        <div>
          <label className={labelCls} htmlFor="tl-pass">New password</label>
          <div className="relative">
            <input id="tl-pass" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} !pr-12`} placeholder={`At least ${MIN_PASSWORD} characters`} autoComplete="new-password" />
            <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-brand-600" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">The old password cannot be shown. Note the new one before saving and give it to the teacher; no email is sent.</p>
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="ui-btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="ui-btn-primary disabled:opacity-60"><FiCheck /> {saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
};

export default TeacherLoginModal;
