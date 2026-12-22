import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../layouts/AuthLayout';
import { signInWithEmail, signUpWithEmail } from '../services/authService';

type AuthMode = 'signin' | 'signup';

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
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail({ email: trimmedEmail, password });
        navigate(fromPath, { replace: true });
      } else {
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

  return (
    <AuthLayout>
      <div className="w-full max-w-[440px] space-y-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-xs sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              {mode === 'signin'
                ? 'Access your loan book'
                : 'Create your loan book'}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              {mode === 'signin'
                ? 'Sign in to view your saved loans and personal repayment records.'
                : 'Set up your private ledger to track your loans and monthly EMIs.'}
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
                    your <code className="font-mono">.env</code> file (see{' '}
                    <code className="font-mono">.env.example</code> and{' '}
                    <code className="font-mono">supabase/README.md</code>) and
                    restart the dev server.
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

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                className="w-full mt-2"
              >
                {mode === 'signin' ? 'Open loan overview' : 'Create account'}
              </Button>

              <div className="pt-2 text-center">
                {mode === 'signin' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="text-xs font-medium text-[#072448] hover:underline cursor-pointer"
                  >
                    First-time user? Create a new loan book account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="text-xs font-medium text-[#072448] hover:underline cursor-pointer"
                  >
                    Already have an account? Sign in instead
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="rounded-xl border border-[#DCE5F2] bg-[#EFF4FA] px-4 py-3.5 text-xs leading-relaxed text-[#475569]">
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
