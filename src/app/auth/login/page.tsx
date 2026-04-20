'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { SITE_NAME } from '@/lib/site';

type UserRole = 'student' | 'counselor' | 'admin';

export default function LoginPage() {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    role: 'student' as UserRole,
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));

        switch (credentials.role) {
          case 'student':
            router.push('/dashboard/student');
            break;
          case 'counselor':
            router.push('/dashboard/counselor');
            break;
          case 'admin':
            router.push('/dashboard/admin');
            break;
          default:
            router.push('/');
        }
      } else {
        setErrorMessage(data.error || 'Login failed');
      }
    } catch {
      setErrorMessage('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setCredentials((previous) => ({
      ...previous,
      [name]: name === 'role' ? (value as UserRole) : value,
    }));
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/50 px-4 py-8">
      <div className="absolute right-4 top-4 sm:right-8 sm:top-8">
        <ThemeToggle />
      </div>

      <main id="main-content" className="mx-auto flex max-w-md flex-col justify-center pt-12">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-lg">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <LogIn className="h-6 w-6" aria-hidden />
            </div>
            <h1 className="text-2xl font-bold text-card-foreground">{SITE_NAME}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in with your school credentials</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-foreground">
                Sign in as
              </label>
              <select
                id="role"
                name="role"
                value={credentials.role}
                onChange={handleFieldChange}
                className="mt-2 w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-foreground shadow-sm focus:ring-2 focus:ring-ring"
                required
              >
                <option value="student">Student</option>
                <option value="counselor">Counselor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={credentials.email}
                onChange={handleFieldChange}
                autoComplete="email"
                className="mt-2 w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-foreground shadow-sm focus:ring-2 focus:ring-ring"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleFieldChange}
                autoComplete="current-password"
                className="mt-2 w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-foreground shadow-sm focus:ring-2 focus:ring-ring"
                required
              />
            </div>

            {errorMessage ? (
              <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-200">
                {errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Need an account?{' '}
            <Link href="/auth/register" className="font-medium text-primary underline-offset-4 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
