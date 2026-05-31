import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { TrendingUp, Lock, User } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.username.trim()) tempErrors.username = 'Username is required';
    if (!formData.password) tempErrors.password = 'Password is required';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await login(formData.username, formData.password);
      if (response.success) {
        showToast(`Welcome back, ${response.data.username}!`, 'success');
        navigate('/dashboard');
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Invalid username or password.';
      showToast(serverMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 font-sans relative overflow-hidden">
      {/* Dynamic backdrop accent circles */}
      <div className="absolute top-[-10%] left-[-10%] w-80 h-80 rounded-full bg-primary-500/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full bg-secondary-500/10 blur-[120px]" />

      {/* Card container */}
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl flex flex-col items-center">
        {/* Brand logo */}
        <div className="p-3.5 rounded-2xl bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/30 mb-4 animate-bounce">
          <TrendingUp className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none text-center">
          SalesPro SRMS
        </h2>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2 text-center">
          Sales Record Management System
        </p>
        
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4.5 mt-8">
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-4.5 top-11.5 z-10" />
            <Input
              label="Username"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              className="pl-7"
              error={errors.username}
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4.5 top-11.5 z-10" />
            <Input
              label="Password"
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="pl-7"
              error={errors.password}
            />
          </div>

          <Button type="submit" isLoading={loading} className="w-full py-3.5 mt-2 rounded-xl text-sm font-semibold tracking-wide">
            Sign In Account
          </Button>
        </form>

        <p className="text-xs text-slate-500 mt-6 text-center">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-500 hover:text-primary-600 font-bold hover:underline transition-all">
            Register Admin/Manager/Cashier
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
