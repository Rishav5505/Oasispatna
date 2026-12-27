import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiMail } from 'react-icons/fi';
import AuthField, { AuthShell } from '../components/ui/AuthField';
import oasisLogo from '../assets/oasis_logo.png';
import config from '../config';
import { notify } from '../utils/notify';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${config.API_URL}/auth/forgot-password`, { email });
      notify('Reset email sent! Check your inbox.');
    } catch {
      notify('Failed to send reset email');
    }
  };

  return (
    <AuthShell>
      <div className="bg-white rounded-3xl shadow-[0_0_60px_rgba(243,112,33,0.25)] p-7 sm:p-8 border border-brand-500/10">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg p-1.5 border border-brand-100">
            <img src={oasisLogo} alt="Oasis Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Reset password</h2>
          <p className="text-sm text-gray-500 mt-1">Enter your email to receive a reset link</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthField icon={FiMail} type="email" placeholder="Email address" aria-label="Email address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button type="submit" className="ui-btn-primary w-full py-4 rounded-2xl">Send reset link</button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-500">
          Remember your password?
          <Link to="/login" className="text-brand-500 hover:text-brand-700 font-bold ml-1">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default ForgotPassword;
