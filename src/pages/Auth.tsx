import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RefreshCw, Eye, EyeOff, User, Building2, Heart, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Input, Select } from '../components/ui';
import { approximateCoordinates } from '../lib/location';
import type { UserRole } from '../types';

export function AuthPage() {
  const [params] = useSearchParams();
  const mode = params.get('mode') === 'register' ? 'register' : 'login';
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const { login, loginDemo, register, users } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Individual' as UserRole,
    organization: '',
    location: 'Pune, Maharashtra',
  });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  function validateLogin() {
    const e: Record<string, string> = {};
    if (!form.email) e.email = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    return e;
  }

  function validateRegister() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email || !form.email.includes('@')) e.email = 'Valid email is required';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!form.location.trim()) e.location = 'Location is required';
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError('');
    const errs = isLogin ? validateLogin() : validateRegister();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      if (isLogin) {
        const found = users.find(u => u.email === form.email);
        if (!found) {
          setServerError('No account found with that email.');
          setLoading(false);
          return;
        }
        login(found);
        navigate('/');
      } else {
        const exists = users.find(u => u.email === form.email);
        if (exists) {
          setServerError('An account with this email already exists.');
          setLoading(false);
          return;
        }
        const coords = approximateCoordinates(form.location);
        register({
          name: form.name,
          email: form.email,
          role: form.role,
          organization: form.role !== 'Individual' ? form.organization : undefined,
          location: form.location,
          coordinates: coords,
        });
        navigate('/');
      }
      setLoading(false);
    }, 600);
  }

  function handleDemoLogin(role: 'donor' | 'recipient' | 'individual') {
    loginDemo(role);
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-green-primary rounded-xl flex items-center justify-center">
              <RefreshCw className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-charcoal-800">
              Re<span className="text-green-primary">Loop</span>
            </span>
          </div>
          <p className="text-sm text-charcoal-400">Stop useful things from becoming waste.</p>
        </div>

        {/* Demo login cards */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-3 text-center">
            Quick Demo Access (for judges)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: 'donor' as const, label: 'Donor', icon: <Building2 className="h-4 w-4" />, desc: 'Institution listing items' },
              { role: 'recipient' as const, label: 'Recipient', icon: <Heart className="h-4 w-4" />, desc: 'NGO requesting resources' },
              { role: 'individual' as const, label: 'Individual', icon: <User className="h-4 w-4" />, desc: 'Individual donor' },
            ].map(d => (
              <button
                key={d.role}
                onClick={() => handleDemoLogin(d.role)}
                id={`demo-${d.role}-btn`}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                  {d.icon}
                </div>
                <span className="text-xs font-semibold text-blue-700">{d.label}</span>
                <span className="text-xs text-blue-500 text-center leading-tight">{d.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 border-t border-charcoal-200" />
          <span className="text-xs text-charcoal-400">or continue with email</span>
          <div className="flex-1 border-t border-charcoal-200" />
        </div>

        {/* Auth card */}
        <div className="card p-6">
          {/* Tab switcher */}
          <div className="flex bg-charcoal-50 rounded-lg p-1 mb-6">
            <button
              onClick={() => { setIsLogin(true); setErrors({}); setServerError(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${isLogin ? 'bg-white text-charcoal-800 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-700'}`}
              id="login-tab"
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setErrors({}); setServerError(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${!isLogin ? 'bg-white text-charcoal-800 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-700'}`}
              id="register-tab"
            >
              Get Started
            </button>
          </div>

          {serverError && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Input
                label="Full Name"
                id="auth-name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                error={errors.name}
                placeholder="Rajesh Kumar"
              />
            )}

            <Input
              label="Email Address"
              id="auth-email"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              error={errors.email}
              placeholder="you@example.com"
            />

            <div className="relative">
              <Input
                label="Password"
                id="auth-password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                error={errors.password}
                placeholder={isLogin ? '••••••••' : 'Min. 6 characters'}
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-[34px] text-charcoal-400 hover:text-charcoal-600"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {!isLogin && (
              <>
                <Select
                  label="I am a..."
                  id="auth-role"
                  value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value as UserRole }))}
                  options={[
                    { value: 'Individual', label: 'Individual' },
                    { value: 'Institution', label: 'Institution / Business' },
                    { value: 'Recipient', label: 'Recipient (NGO, School, etc.)' },
                  ]}
                />

                {form.role !== 'Individual' && (
                  <Input
                    label="Organization Name"
                    id="auth-org"
                    value={form.organization}
                    onChange={e => setForm(f => ({ ...f, organization: e.target.value }))}
                    placeholder="ABC Municipal School"
                  />
                )}

                <Input
                  label="Location"
                  id="auth-location"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  error={errors.location}
                  placeholder="Pune, Maharashtra"
                />
              </>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full mt-2"
              id="auth-submit-btn"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
