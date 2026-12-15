import React, { useState, useRef, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Loader2,
  LogIn,
  Users,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { AUTHORIZED_STUDENTS, resolveStudentByEmail } from '../../data/studentProfiles';
import craffixLogo from '../../assets/craffixweb-logo.png';
import './LoginPage.css';

export const DEMO_EMAIL = 'firstyear@srit.edu';
export const DEMO_PASSWORD = 'Demo@123';

const YEAR_QUICK_ACCOUNTS = [
  { email: 'firstyear@srit.edu', label: '1st Year' },
  { email: 'secondyear@srit.edu', label: '2nd Year' },
  { email: 'demo.student@srit.edu', label: '3rd Year' },
  { email: 'fourthyear@srit.edu', label: '4th Year' },
];

export default function LoginPage({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('demo');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedYearEmail, setSelectedYearEmail] = useState('secondyear@srit.edu');
  const [isAutoLoggingIn, setIsAutoLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const autoLoginTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (autoLoginTimerRef.current) clearTimeout(autoLoginTimerRef.current);
    };
  }, []);

  function authenticateAndSignIn(emailInput, passwordInput) {
    const trimmedEmail = (emailInput || '').trim().toLowerCase();
    if (!trimmedEmail || !passwordInput) {
      setErrorMessage('Please select an academic year to continue.');
      return false;
    }

    const authorizedStudent = resolveStudentByEmail(trimmedEmail);
    if (authorizedStudent && passwordInput === authorizedStudent.password) {
      onLoginSuccess({
        email: authorizedStudent.email,
        student: authorizedStudent,
        role: 'student',
        mode: 'demo',
      });
      return true;
    }

    setErrorMessage('Demo authentication failed for the selected account.');
    return false;
  }

  function handleManualSubmit(e) {
    // Manual Sign In is disabled in demo mode; do not trigger authentication
    e.preventDefault();
  }

  function handleForgotPassword() {
    setErrorMessage('');
    setInfoMessage('Manual sign in is currently unavailable. Please use Auto Demo.');
  }

  function handleSelectYear(yearEmail) {
    if (isAutoLoggingIn) return;
    setSelectedYearEmail(yearEmail);
    setErrorMessage('');
    setInfoMessage('');
  }

  function handleSwitchTab(tab) {
    setActiveTab(tab);
    setErrorMessage('');
    setInfoMessage('');
  }

  function handleEnterPortal() {
    if (!selectedYearEmail) {
      setErrorMessage('Please select an academic year first.');
      setInfoMessage('');
      return;
    }

    const account = AUTHORIZED_STUDENTS[selectedYearEmail];
    if (!account) {
      setErrorMessage('Demo account for the selected academic year is unavailable.');
      setInfoMessage('');
      return;
    }

    setErrorMessage('');
    setInfoMessage(`Authenticating ${account.yearLabel} student portal...`);
    setIsAutoLoggingIn(true);

    if (autoLoginTimerRef.current) clearTimeout(autoLoginTimerRef.current);
    autoLoginTimerRef.current = setTimeout(() => {
      setIsAutoLoggingIn(false);
      const ok = authenticateAndSignIn(account.email, account.password);
      if (!ok) {
        setErrorMessage(`Auto demo login failed for ${account.yearLabel}. Please try again.`);
      }
    }, 350);
  }

  return (
    <div className="login-viewport">
      <div className="login-card">
        {/* Left Panel: Corporate Dark Navy & Purple Branding */}
        <div className="login-left-panel">
          <div className="login-brand-content">
            <div className="login-brand-mark">
              <img src={craffixLogo} alt="Craffixweb" className="craffix-logo-img" />
              <span className="login-brand-mark-text">CraffixLMS</span>
            </div>

            <h1 className="login-brand-title">
              <span className="login-brand-title-primary">Craffix</span>
              <span className="login-brand-title-accent">LMS</span>
            </h1>

            <p className="login-brand-subtitle">Learning Management System</p>

            <div className="login-brand-divider" aria-hidden="true" />

            <p className="login-brand-tagline">
              Learn. Practice. Build. Track. Upskill. Grow.
            </p>
          </div>
        </div>

        {/* Right Panel: Welcome Back + Tabs + Form / Auto Demo */}
        <div className="login-right-panel">
          <div className="login-form-container">
            <div className="login-heading-group">
              <h2 className="login-heading">Welcome Back</h2>
              <p className="login-subtitle">Sign in to access CraffixLMS</p>
            </div>

            {/* Segmented Mode Tabs */}
            <div className="login-tabs" role="tablist" aria-label="Authentication Mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'signin'}
                className={`login-tab-btn ${activeTab === 'signin' ? 'active' : ''}`}
                onClick={() => handleSwitchTab('signin')}
              >
                <LogIn size={16} strokeWidth={1.9} />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'demo'}
                className={`login-tab-btn ${activeTab === 'demo' ? 'active' : ''}`}
                onClick={() => handleSwitchTab('demo')}
              >
                <Users size={16} strokeWidth={1.9} />
                <span>Auto Demo</span>
              </button>
            </div>

            {errorMessage && (
              <div className="login-feedback error" role="alert">
                {errorMessage}
              </div>
            )}

            {infoMessage && (
              <div className="login-feedback info" role="status">
                {infoMessage}
              </div>
            )}

            {activeTab === 'demo' ? (
              <div className="login-demo-panel" role="tabpanel" aria-label="Auto Demo Login">
                <div className="login-year-section">
                  <span className="login-year-heading">Select Academic Year</span>
                  <div className="login-year-grid" role="radiogroup" aria-label="Academic Year">
                    {YEAR_QUICK_ACCOUNTS.map((acc) => {
                      const isSelected = selectedYearEmail === acc.email;
                      return (
                        <button
                          key={acc.email}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={isAutoLoggingIn}
                          className={`login-year-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectYear(acc.email)}
                        >
                          <Calendar
                            size={20}
                            strokeWidth={1.75}
                            className="login-year-icon"
                            aria-hidden="true"
                          />
                          <span className="login-year-label">{acc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  className="login-portal-btn"
                  disabled={isAutoLoggingIn}
                  onClick={handleEnterPortal}
                >
                  {isAutoLoggingIn ? (
                    <>
                      <Loader2 size={17} className="login-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Enter Student Portal</span>
                      <ArrowRight size={17} strokeWidth={2} />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <form
                className="login-form"
                onSubmit={handleManualSubmit}
                noValidate
                role="tabpanel"
                aria-label="Sign In Form"
              >
                <div className="login-field-group">
                  <label htmlFor="login-email" className="login-field-label">
                    Email
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Mail size={16} strokeWidth={1.9} />
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      className="login-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="login-field-group">
                  <label htmlFor="login-password" className="login-field-label">
                    Password
                  </label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon" aria-hidden="true">
                      <Lock size={16} strokeWidth={1.9} />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="login-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="login-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="login-options-row">
                  <label className="login-checkbox-label">
                    <input
                      type="checkbox"
                      className="login-checkbox-native"
                      checked={showPassword}
                      onChange={(e) => setShowPassword(e.target.checked)}
                    />
                    <span
                      className={`login-checkbox-box ${showPassword ? 'checked' : ''}`}
                      aria-hidden="true"
                    >
                      {showPassword && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span>Show Password</span>
                  </label>

                  <button
                    type="button"
                    className="login-forgot-link"
                    onClick={handleForgotPassword}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="login-submit-btn login-submit-disabled"
                  disabled
                  aria-disabled="true"
                  title="Manual sign in is currently unavailable in demo mode"
                >
                  Login
                </button>
                <span className="login-manual-unavailable">
                  Manual sign in is currently unavailable — use Auto Demo.
                </span>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
