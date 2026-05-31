import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { TrendingUp, UserPlus, Lock, User, UserCheck } from 'lucide-react';

export const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'Cashier'
  });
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
    if (!formData.username.trim()) {
      tempErrors.username = 'Username is required';
    } else if (formData.username.trim().length < 3) {
      tempErrors.username = 'Username must be at least 3 characters long';
    }

    if (!formData.password) {
      tempErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters long';
    }

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.role) tempErrors.role = 'Role is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await register(
        formData.username,
        formData.password,
        formData.role
      );
      if (response.success) {
        showToast('Registration successful! Please login.', 'success');
        navigate('/login');
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Registration failed.';
      showToast(serverMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'Cashier', label: 'Cashier' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Admin', label: 'Admin' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 font-sans relative overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-[-10%] left-[-10%] w-80 h-80 rounded-full bg-primary-500/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full bg-secondary-500/10 blur-[120px]" />

      {/* Card container */}
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl flex flex-col items-center">
        {/* Logo badge */}
        <div className="p-3.5 rounded-2xl bg-secondary-500 text-white flex items-center justify-center shadow-lg shadow-secondary-500/30 mb-4 animate-bounce">
          <UserPlus className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none text-center">
          Register SalesPro Account
        </h2>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2 text-center">
          Access local system portals
        </p>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 mt-6">
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-4.5 top-11.5 z-10" />
            <Input
              label="Username"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Pick a username"
              className="pl-7"
              error={errors.username}
            />
          </div>

          <div className="relative">
            <UserCheck className="w-4 h-4 text-slate-400 absolute left-4.5 top-11.5 z-10" />
            <Select
              label="Select Role"
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={roleOptions}
              placeholder="Assign System Role..."
              error={errors.role}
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
              placeholder="Create secure password"
              className="pl-7"
              error={errors.password}
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4.5 top-11.5 z-10" />
            <Input
              label="Confirm Password"
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Verify password choice"
              className="pl-7"
              error={errors.confirmPassword}
            />
          </div>

          <Button type="submit" isLoading={loading} className="w-full py-3.5 mt-2 rounded-xl text-sm font-semibold tracking-wide bg-secondary-500 hover:bg-secondary-600 shadow-secondary-500/20">
            Create Account
          </Button>
        </form>

        <p className="text-xs text-slate-500 mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-secondary-500 hover:text-secondary-600 font-bold hover:underline transition-all">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
