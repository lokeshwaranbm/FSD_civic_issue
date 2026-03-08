import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User, Users } from 'lucide-react';
import { AppUser, UserRole } from '../types';
import {
  forgotPassword,
  getApiErrorMessage,
  login,
  registerCitizen,
  resetPassword,
  storeSession,
} from '../utils/auth';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

interface LoginScreenProps {
  onAuthenticated: (user: AppUser) => void;
}

interface FormErrors {
  identifier?: string;
  password?: string;
  role?: string;
  email?: string;
  name?: string;
  token?: string;
  newPassword?: string;
}

const roleOptions: Array<{ value: UserRole; label: string; icon: React.ReactNode }> = [
  { value: 'citizen', label: 'Citizen', icon: <User size={16} /> },
  { value: 'staff', label: 'Staff', icon: <Users size={16} /> },
  { value: 'admin', label: 'Admin', icon: <ShieldCheck size={16} /> },
];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen({ onAuthenticated }: LoginScreenProps): React.JSX.Element {
  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const [showPassword, setShowPassword] = useState(false);

  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devResetToken, setDevResetToken] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  const loginButtonText = useMemo(() => (loading ? 'Signing in...' : 'Login'), [loading]);

  const setFeedback = (type: 'success' | 'error' | 'info', text: string): void => {
    setMessageType(type);
    setMessage(text);
  };

  const validateLogin = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!emailRegex.test(identifier.trim())) {
      nextErrors.identifier = 'Please enter a valid email';
    }

    if (!password.trim()) {
      nextErrors.password = 'Password is required';
    }

    if (!selectedRole) {
      nextErrors.role = 'Select your role';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');

    if (!validateLogin()) return;

    setLoading(true);
    try {
      const result = await login({
        identifier: identifier.trim(),
        password,
        role: selectedRole as UserRole,
      });

      storeSession(result.token, result.user);
      setFeedback('success', 'Login successful');
      onAuthenticated(result.user);
    } catch (error) {
      setFeedback('error', getApiErrorMessage(error) || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');

    const nextErrors: FormErrors = {};
    if (registerName.trim().length < 2) nextErrors.name = 'Name is required';
    if (!emailRegex.test(registerEmail.trim())) nextErrors.email = 'Please enter a valid email';
    if (!registerPassword.trim()) nextErrors.password = 'Password is required';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await registerCitizen({
        name: registerName.trim(),
        email: registerEmail.trim(),
        password: registerPassword,
      });

      storeSession(result.token, result.user);
      setFeedback('success', 'Login successful');
      onAuthenticated(result.user);
    } catch (error) {
      setFeedback('error', getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');

    const nextErrors: FormErrors = {};
    if (!emailRegex.test(forgotEmail.trim())) nextErrors.email = 'Please enter a valid email';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await forgotPassword(forgotEmail.trim());
      setFeedback('info', result.message);
      if (result.resetToken) {
        setDevResetToken(result.resetToken);
      }
      setMode('reset');
    } catch (error) {
      setFeedback('error', getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');

    const nextErrors: FormErrors = {};
    if (!resetToken.trim()) nextErrors.token = 'Reset token is required';
    if (!newPassword.trim()) nextErrors.newPassword = 'Password is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await resetPassword({ token: resetToken.trim(), newPassword: newPassword.trim() });
      setFeedback('success', result.message);
      setMode('login');
    } catch (error) {
      setFeedback('error', getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <h1>Civic Connect</h1>
          <p>Report and manage civic issues efficiently</p>
        </div>

        {message && <p className={`auth-message ${messageType}`}>{message}</p>}

        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLogin}>
            <label className="label" htmlFor="identifier">Email or Username</label>
            <div className="auth-input-wrap">
              <Mail size={16} />
              <input
                id="identifier"
                className="auth-input"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Enter your email"
                autoComplete="username"
              />
            </div>
            {errors.identifier && <p className="error-text auth-error">{errors.identifier}</p>}

            <label className="label" htmlFor="password">Password</label>
            <div className="auth-input-wrap">
              <Lock size={16} />
              <input
                id="password"
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="error-text auth-error">{errors.password}</p>}

            <label className="label">Select Role</label>
            <div className="role-selector">
              {roleOptions.map((roleOption) => (
                <button
                  key={roleOption.value}
                  type="button"
                  className={`role-chip ${selectedRole === roleOption.value ? 'active' : ''}`}
                  onClick={() => setSelectedRole(roleOption.value)}
                >
                  {roleOption.icon}
                  <span>{roleOption.label}</span>
                </button>
              ))}
            </div>
            {errors.role && <p className="error-text auth-error">{errors.role}</p>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loginButtonText}
            </button>

            <div className="auth-links">
              <button type="button" className="link-btn" onClick={() => { setMode('forgot'); setErrors({}); }}>
                Forgot password?
              </button>
              {selectedRole === 'citizen' && (
                <button type="button" className="link-btn" onClick={() => { setMode('register'); setErrors({}); }}>
                  Register as citizen
                </button>
              )}
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form className="auth-form" onSubmit={handleRegister}>
            <label className="label" htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              className="input"
              value={registerName}
              onChange={(event) => setRegisterName(event.target.value)}
              placeholder="Your full name"
            />
            {errors.name && <p className="error-text auth-error">{errors.name}</p>}

            <label className="label" htmlFor="register-email">Email</label>
            <input
              id="register-email"
              className="input"
              value={registerEmail}
              onChange={(event) => setRegisterEmail(event.target.value)}
              placeholder="yourname@example.com"
            />
            {errors.email && <p className="error-text auth-error">{errors.email}</p>}

            <label className="label" htmlFor="register-password">Password</label>
            <input
              id="register-password"
              className="input"
              type="password"
              value={registerPassword}
              onChange={(event) => setRegisterPassword(event.target.value)}
              placeholder="Create a password"
            />
            {errors.password && <p className="error-text auth-error">{errors.password}</p>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Register & Login'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => { setMode('login'); setErrors({}); }}>
              Back to login
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handleForgotPassword}>
            <label className="label" htmlFor="forgot-email">Registered Email</label>
            <input
              id="forgot-email"
              className="input"
              value={forgotEmail}
              onChange={(event) => setForgotEmail(event.target.value)}
              placeholder="yourname@example.com"
            />
            {errors.email && <p className="error-text auth-error">{errors.email}</p>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Send Reset Link'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => { setMode('login'); setErrors({}); }}>
              Back to login
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="auth-form" onSubmit={handleResetPassword}>
            {devResetToken && (
              <p className="auth-message info">
                Dev reset token: <strong>{devResetToken}</strong>
              </p>
            )}

            <label className="label" htmlFor="reset-token">Reset Token</label>
            <input
              id="reset-token"
              className="input"
              value={resetToken}
              onChange={(event) => setResetToken(event.target.value)}
              placeholder="Paste reset token"
            />
            {errors.token && <p className="error-text auth-error">{errors.token}</p>}

            <label className="label" htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              className="input"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Enter new password"
            />
            {errors.newPassword && <p className="error-text auth-error">{errors.newPassword}</p>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Set New Password'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => { setMode('login'); setErrors({}); }}>
              Back to login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
