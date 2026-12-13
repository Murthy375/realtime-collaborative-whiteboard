import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Collaboard - Sign in";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.status === 401) {
        setError("Invalid email or password.");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to sign in right now. Please try again.");
      }

      setSuccess("You're signed in. Your session is ready.");
      setPassword("");
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-story" aria-label="About Collaboard">
        <a className="brand" href="/register" aria-label="Collaboard home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <rect x="3" y="3" width="26" height="26" rx="7" />
              <path d="M9 11.5h14M9 16h9M9 20.5h6" />
            </svg>
          </span>
          <span>Collaboard</span>
        </a>

        <div className="story-copy">
          <span className="eyebrow">Good to have you back</span>
          <h1>Your ideas are right where you left them.</h1>
          <p>
            Pick up where your team left off. Your shared boards are ready when
            you are.
          </p>
        </div>

        <div className="board-preview" aria-hidden="true">
          <div className="preview-toolbar">
            <span className="tool-dot"></span>
            <span className="tool-dot"></span>
            <span className="tool-dot"></span>
          </div>
          <div className="preview-note preview-note-pink">
            <span>Team sync</span>
            <strong>Ideas today!</strong>
          </div>
          <div className="preview-note preview-note-yellow">
            <strong>Launch plan</strong>
            <span className="note-line"></span>
            <span className="note-line short"></span>
          </div>
          <svg className="preview-arrow" viewBox="0 0 160 90">
            <path d="M8 70C42 22 93 82 145 18" />
            <path d="m134 20 13-3-2 13" />
          </svg>
          <div className="preview-avatar preview-avatar-one">JM</div>
          <div className="preview-avatar preview-avatar-two">AK</div>
        </div>
      </section>

      <section className="register-panel">
        <div className="form-wrap">
          <div className="form-heading">
            <span className="mobile-brand">Collaboard</span>
            <p>Welcome back</p>
            <h2>Sign in to your account</h2>
            <div className="sign-in-line">
              New to Collaboard? <a href="/register">Create an account</a>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a13 13 0 01-2.2 3M6.6 6.6C4.2 8.2 3 12 3 12s3.5 7 9 7c1.1 0 2.1-.3 3-.7" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="form-message form-error" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="form-message form-success" role="status">
                {success}
              </p>
            )}

            <button
              className="create-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Login;
