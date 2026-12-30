import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { InputField } from '../components/ui/InputField';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../layouts/AuthLayout';
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../services/authService';

type AuthMode = 'signin' | 'signup' | 'forgot';

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? 'h-4 w-4'} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export function AuthPage() {
  const { configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (mode === 'signup' && !trimmedName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (mode !== 'forgot' && (!password || password.length < 6)) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail({ email: trimmedEmail, password });
        navigate(fromPath, { replace: true });
      } else if (mode === 'signup') {
        const res = await signUpWithEmail({
          fullName: trimmedName,
          email: trimmedEmail,
          password,
        });
        if (res.session) {
          navigate('/', { replace: true });
        } else {
          setInfoMessage(
            'Account created. Please check your email inbox to confirm your address, then sign in.'
          );
          setMode('signin');
          setPassword('');
        }
      } else {
        await sendPasswordResetEmail(trimmedEmail);
        setInfoMessage(
          'Password reset link sent. Please check your email inbox.'
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to start Google sign-in. Please verify Google OAuth is enabled in Supabase.'
      );
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-[440px] space-y-4">
        <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-7 sm:p-8 shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
          <div className="mb-6">
            <h1 className="font-heading text-[24px] font-bold leading-8 tracking-[-0.6px] text-[#0F172A]">
              {mode === 'signin' && 'Access your loan book'}
              {mode === 'signup' && 'Create your loan book'}
              {mode === 'forgot' && 'Reset your password'}
            </h1>
            <p className="mt-1.5 text-[14px] leading-[22.75px] text-[#475569]">
              {mode === 'signin' &&
                'Sign in to view your saved loans and personal repayment records.'}
              {mode === 'signup' &&
                'Set up your private ledger to track your loans and monthly EMIs.'}
              {mode === 'forgot' &&
                'Enter your registered email and we will send you a password reset link.'}
            </p>
          </div>

          {!configured ? (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <div className="space-y-2">
                  <p className="font-semibold">
                    Supabase environment variables required
                  </p>
                  <p className="text-xs leading-relaxed">
                    Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to
                    your <code className="font-mono">.env</code> file and restart
                    the dev server.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-medium text-[#15803D]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {mode === 'signup' && (
                <InputField
                  label="Full name"
                  requiredMark
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Dinesh Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              )}

              <InputField
                label="Email"
                requiredMark
                type="email"
                autoComplete="email"
                placeholder="you@example.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {mode !== 'forgot' && (
                <div>
                  <InputField
                    label="Password"
                    requiredMark
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'signin' ? 'current-password' : 'new-password'
                    }
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    rightAdornment={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="rounded p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />
                  {mode === 'signin' && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-[12px] font-medium text-[#006AFF] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="mt-1 flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#072448] px-5 text-[14px] font-medium text-white shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#0D3262] disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {mode === 'signin' && 'Open loan overview'}
                  {mode === 'signup' && 'Create account'}
                  {mode === 'forgot' && 'Send reset link'}
                </span>
              </button>

              {mode === 'signin' && (
                <div className="pt-1 space-y-4">
                  <div className="flex items-center justify-center gap-1.5 text-center">
                    <span className="text-[12px] font-medium text-[#072448]">
                      First-time user?
                    </span>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-[15px] font-medium text-[#006AFF] hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <div className="h-px flex-1 bg-[#E2E8F0]" />
                    <span className="text-[12px] font-medium text-[#072448]">
                      OR
                    </span>
                    <div className="h-px flex-1 bg-[#E2E8F0]" />
                  </div>

                  <button
                    type="button"
                    disabled={submitting || googleLoading}
                    onClick={() => void handleGoogleSignIn()}
                    className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#072448] bg-white px-5 text-[14px] font-medium text-[#072448] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#F8F9FF] disabled:opacity-60 cursor-pointer"
                  >
                    {googleLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <GoogleIcon className="h-4 w-4 shrink-0" />
                    )}
                    <span>Continue with Google</span>
                  </button>
                </div>
              )}

              {mode === 'signup' && (
                <div className="pt-2 flex items-center justify-center gap-1.5 text-[13px]">
                  <span className="text-[#64748B]">
                    Already have an account?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-medium text-[#006AFF] hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>
              )}

              {mode === 'forgot' && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="text-[13px] font-medium text-[#006AFF] hover:underline cursor-pointer"
                  >
                    Back to Sign in
                  </button>
                </div>
              )}
            </form>
          )}
        </div>

        <div className="rounded-[12px] border border-[#DCE5F2] bg-[#EFF4FA] px-4 py-3.5 text-[12px] leading-[19.5px] text-[#475569]">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#475569]" />
            <p>
              This tool is manual-first. Your loan terms and repayment records
              are entered by you and are not connected to or verified by any
              bank or lender.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
