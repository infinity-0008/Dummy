import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Archive, ShieldCheck, Search, Files, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { ErrorNotice, Field } from '../components/UI';
export default function Login() {
  const { user, login } = useAuth(),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <div className="login-intro">
        <div className="brand">
          <span className="brand-mark">
            <Archive />
          </span>
          <span>
            Folio<small>DEPARTMENT ARCHIVE</small>
          </span>
        </div>
        <div>
          <p className="eyebrow">A little order. A lot of clarity.</p>
          <h1>
            Your department.
            <br />
            Beautifully
            <br />
            <em>documented.</em>
          </h1>
          <p>One thoughtful home for the papers, projects, and people that make your department.</p>
          <div className="archive-art" aria-hidden="true">
            <div className="paper back" />
            <div className="paper middle" />
            <div className="paper front">
              <Archive size={36} />
              <span>THE DEPARTMENT ARCHIVE</span>
              <i />
              <i />
              <i />
              <strong>Filed with care.</strong>
            </div>
          </div>
        </div>
        <div className="login-benefits">
          <span>
            <Search size={16} /> Find it in seconds
          </span>
          <span>
            <ShieldCheck size={16} /> Private by design
          </span>
        </div>
      </div>
      <div className="login-form">
        <div className="login-card">
          <p className="eyebrow">Welcome to your workspace</p>
          <h2>Good to see you.</h2>
          <p>Sign in with your department account.</p>
          <ErrorNotice message={error} />
          <form onSubmit={submit}>
            <Field
              label="Email address"
              type="email"
              autoComplete="username"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="password-field">
              <Field
                label="Password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="icon-button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button className="primary" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in to Folio'}
            </button>
          </form>
          <div className="login-help">
            <ShieldCheck size={18} />
            <span>
              Your department controls access to your records.
              <br />
              Need an account? Contact your administrator.
            </span>
          </div>
        </div>
        <small>Made for the work behind the paperwork.</small>
      </div>
    </div>
  );
}
