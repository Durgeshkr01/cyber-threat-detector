import React, { useState } from 'react';
import './Login.css';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Demo credentials - simple login
    if (email === 'admin@security.com' && password === 'admin123') {
      setTimeout(() => {
        setIsLoading(false);
        onLogin({
          email,
          name: 'Security User'
        });
      }, 1000);
    } else {
      setTimeout(() => {
        setIsLoading(false);
        setError('Invalid credentials. Use: admin@security.com / admin123');
      }, 1000);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="security-grid"></div>
        <div className="animated-circles">
          <div className="circle circle-1"></div>
          <div className="circle circle-2"></div>
          <div className="circle circle-3"></div>
        </div>
      </div>

      <div className="login-box">
        <div className="login-header">
          <div className="logo-container">
            <div className="shield-icon">🛡️</div>
            <h1>CyberShield</h1>
          </div>
          <p className="tagline">Threat Detection & Response Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              <span>⚠️</span> {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">
              <span className="icon">📧</span> Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <span className="icon">🔒</span> Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <a href="#forgot" className="forgot-password">Forgot password?</a>
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span> Authenticating...
              </>
            ) : (
              <>
                <span>🔐</span> Sign In
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <div className="security-badge">
            <span>🔒</span> Secured with 256-bit Encryption
          </div>
          <div className="credentials-info">
            <p><strong>Demo Credentials:</strong></p>
            <p>Email: admin@security.com</p>
            <p>Password: admin123</p>
          </div>
        </div>
      </div>

      <div className="login-stats">
        <div className="stat-item">
          <div className="stat-value">99.9%</div>
          <div className="stat-label">Uptime</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">10M+</div>
          <div className="stat-label">Threats Blocked</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">24/7</div>
          <div className="stat-label">Monitoring</div>
        </div>
      </div>
    </div>
  );
}

export default Login;
