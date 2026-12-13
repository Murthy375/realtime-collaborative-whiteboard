import { useState } from "react";
import type { FormEvent } from "react";

type FormValues = {
  name: string;
  fname: string;
  lname: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialValues: FormValues = {
  name: "",
  fname: "",
  lname: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const Register = () => {
  const [values, setValues] = useState(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          fname: values.fname,
          lname: values.lname || undefined,
          email: values.email,
          password: values.password,
        }),
      });

      if (!response.ok) {
        // Keep registration failures generic so existing accounts cannot be enumerated.
        throw new Error("Could not create your account.");
      }

      setSuccess("Your account has been created.");
      setValues(initialValues);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create your account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-story" aria-label="About Collaboard">
        <a className="brand" href="/register" aria-label="Collaboard register">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <rect x="3" y="3" width="26" height="26" rx="7" />
              <path d="M9 11.5h14M9 16h9M9 20.5h6" />
            </svg>
          </span>
          <span>Collaboard</span>
        </a>

        <div className="story-copy">
          <span className="eyebrow">Your ideas, together</span>
          <h1>Turn a spark into something great.</h1>
          <p>
            A shared space for sketches, sticky notes, and big ideas. Create,
            connect, and build with your team in real time.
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
            <p>Start for free</p>
            <h2>Create your account</h2>
            <div className="sign-in-line">
              Already have an account? <a href="/login">Sign in</a>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Username</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="username"
                placeholder="Choose a username"
                value={values.name}
                onChange={(event) => updateValue("name", event.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="fname">First name</label>
                <input
                  id="fname"
                  name="fname"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={values.fname}
                  onChange={(event) => updateValue("fname", event.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="lname">
                  Last name <span>(optional)</span>
                </label>
                <input
                  id="lname"
                  name="lname"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={values.lname}
                  onChange={(event) => updateValue("lname", event.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateValue("email", event.target.value)}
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
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  minLength={6}
                  value={values.password}
                  onChange={(event) =>
                    updateValue("password", event.target.value)
                  }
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

            <div className="field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat your password"
                minLength={6}
                value={values.confirmPassword}
                onChange={(event) =>
                  updateValue("confirmPassword", event.target.value)
                }
                required
              />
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

            <button className="create-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </button>

            <p className="terms">
              By creating an account, you agree to our{" "}
              <a href="/terms">Terms of Service</a> and{" "}
              <a href="/privacy">Privacy Policy</a>.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Register;
