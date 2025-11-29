import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };
  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please enter email and password');
      return;
    }
    if (!validateEmail(form.email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (!validatePassword(form.password)) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    localStorage.setItem('auth', '1');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-200 via-purple-100 to-purple-300">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md border border-purple-100 relative"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 p-4 rounded-full shadow-lg mb-2 animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 1115 0v.75a.75.75 0 01-.75.75H5.25a.75.75 0 01-.75-.75v-.75z" />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-purple-700 mb-1 tracking-tight drop-shadow-lg">Login</h2>
          <p className="text-purple-400 text-sm">Welcome back! Please sign in</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 bg-purple-50 placeholder-purple-400 shadow-sm"
            />
          </motion.div>
          <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 bg-purple-50 placeholder-purple-400 shadow-sm"
            />
          </motion.div>
          {error && <div className="text-red-500 text-sm text-center font-semibold animate-pulse">{error}</div>}
          <motion.button
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500 text-white font-bold rounded-xl shadow-lg tracking-wide text-lg transition-all duration-300 hover:brightness-110 hover:shadow-xl"
          >
            <span className="inline-flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487a2.25 2.25 0 013.182 3.182l-9.193 9.193a2.25 2.25 0 01-1.591.659H4.5v-4.76a2.25 2.25 0 01.659-1.591l9.193-9.193z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 18h.75a2.25 2.25 0 002.25-2.25v-.75" />
              </svg>
              Login
            </span>
          </motion.button>
        </form>
        <div className="mt-8 text-center">
          <span className="text-purple-400">Don't have an account? </span>
          <Link to="/signup" className="text-purple-600 font-semibold hover:underline transition-all duration-200">Sign Up</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
