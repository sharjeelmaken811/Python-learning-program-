import { useState, type FormEvent } from 'react';
import { CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react';
import {
  getUsers,
  hashPassword,
  saveUsers,
  setSession,
  type UsersMap,
} from '../utils/storage';

interface AccountPanelProps {
  sessionEmail: string | null;
  users: UsersMap;
  isAdmin: boolean;
  onAuthChange: (newSession: string | null, newUsers: UsersMap) => void;
}

export default function AccountPanel({
  sessionEmail,
  users,
  isAdmin,
  onAuthChange,
}: AccountPanelProps) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentUser = sessionEmail ? users[sessionEmail] : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setStatusMsg({ text: 'Please enter a valid email address.', isError: true });
      return;
    }
    if (password.length < 6) {
      setStatusMsg({ text: 'Password must be at least 6 characters.', isError: true });
      return;
    }

    setIsSubmitting(true);
    try {
      const currentUsers = getUsers();
      const digest = await hashPassword(cleanEmail, password);

      if (mode === 'signup') {
        if (!cleanName) {
          setStatusMsg({ text: 'Please enter your name.', isError: true });
          setIsSubmitting(false);
          return;
        }
        if (currentUsers[cleanEmail]) {
          setStatusMsg({
            text: 'This email is already registered. Please log in instead.',
            isError: true,
          });
          setIsSubmitting(false);
          return;
        }
        const updatedUsers: UsersMap = {
          ...currentUsers,
          [cleanEmail]: {
            name: cleanName,
            h: digest,
            admin: Object.keys(currentUsers).length === 0,
          },
        };
        if (!saveUsers(updatedUsers)) {
          setStatusMsg({
            text: 'Could not save account. Check browser storage permissions.',
            isError: true,
          });
          setIsSubmitting(false);
          return;
        }
        setSession(cleanEmail);
        setStatusMsg(null);
        setPassword('');
        onAuthChange(cleanEmail, updatedUsers);
      } else {
        const record = currentUsers[cleanEmail];
        if (!record || record.h !== digest) {
          setStatusMsg({ text: 'Wrong email or password.', isError: true });
          setIsSubmitting(false);
          return;
        }
        setSession(cleanEmail);
        setStatusMsg(null);
        setPassword('');
        onAuthChange(cleanEmail, currentUsers);
      }
    } catch {
      setStatusMsg({
        text: 'Unable to process credentials in this browser.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async () => {
    const demoEmail = 'student@pythonlearning.com';
    const demoPass = 'python123';
    const currentUsers = getUsers();
    const digest = await hashPassword(demoEmail, demoPass);
    const updatedUsers: UsersMap = currentUsers[demoEmail]
      ? currentUsers
      : {
          ...currentUsers,
          [demoEmail]: {
            name: 'Sharjeel Student',
            h: digest,
            admin: Object.keys(currentUsers).length === 0,
          },
        };
    saveUsers(updatedUsers);
    setSession(demoEmail);
    setStatusMsg(null);
    onAuthChange(demoEmail, updatedUsers);
  };

  const handleLogout = () => {
    setSession(null);
    onAuthChange(null, getUsers());
  };

  return (
    <section id="account" className="border-t border-blue-200/70 py-14">
      <div className="mx-auto max-w-md">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d]">
            {currentUser ? 'Your learning account' : 'Join Python learning'}
          </h2>
          <p className="mt-1.5 text-sm text-[#3f568a]">
            {currentUser
              ? 'All 50 programs, video lessons, and 3 interactive quizzes are unlocked.'
              : 'Create a free account or log in to unlock programs, videos, and quizzes.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#bcd0f5] bg-white p-6">
          {currentUser ? (
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-[#1d4ed8]">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#0b1f4d]">
                Welcome, {currentUser.name}!
              </h3>
              <p className="mt-1 text-sm text-[#3f568a]">
                Signed in as {sessionEmail}
              </p>
              {isAdmin && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin access active · You can add or delete courses and videos
                </p>
              )}

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href="#programs"
                  className="flex-1 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
                >
                  Open programs
                </a>
                <a
                  href="#quiz"
                  className="flex-1 whitespace-nowrap rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#0b1f4d] transition-colors hover:bg-blue-50"
                >
                  Start the quiz
                </a>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 w-full cursor-pointer rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-[#3f568a] transition-colors hover:bg-blue-50 hover:text-[#0b1f4d]"
              >
                Log out
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-blue-50 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setStatusMsg(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md py-2 text-sm font-semibold transition-colors ${
                    mode === 'signup'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[#3f568a] hover:text-[#0b1f4d]'
                  }`}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setStatusMsg(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md py-2 text-sm font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[#3f568a] hover:text-[#0b1f4d]'
                  }`}
                >
                  Log in
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="fname"
                      className="mb-1 block text-sm font-medium text-[#0b1f4d]"
                    >
                      Name
                    </label>
                    <input
                      id="fname"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3.5 py-2.5 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="femail"
                    className="mb-1 block text-sm font-medium text-[#0b1f4d]"
                  >
                    Email
                  </label>
                  <input
                    id="femail"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3.5 py-2.5 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fpass"
                    className="mb-1 block text-sm font-medium text-[#0b1f4d]"
                  >
                    Password (min 6 characters)
                  </label>
                  <input
                    id="fpass"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3.5 py-2.5 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full cursor-pointer rounded-lg bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af] disabled:opacity-60"
                >
                  {mode === 'signup' ? 'Create account' : 'Log in'}
                </button>
              </form>

              {statusMsg && (
                <div
                  role="status"
                  className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                    statusMsg.isError
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              <div className="mt-4 border-t border-blue-100 pt-4 text-center">
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] hover:underline"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Instant Demo Access (unlock all sections in one click)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
