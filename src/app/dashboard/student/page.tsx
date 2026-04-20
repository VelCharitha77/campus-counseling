'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { SITE_NAME } from '@/lib/site';

interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AppointmentRow {
  appointment_id: number;
  appointment_date: string;
  appointment_time: string;
  mode: string;
  status: string;
  counselor_name: string;
  specialization?: string;
}

interface NotificationRow {
  notification_id: number;
  message: string;
  sent_at: string;
  read_status: boolean;
}

function appointmentStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case 'confirmed':
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100';
    case 'pending':
      return 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100';
    case 'completed':
      return 'bg-blue-100 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100';
    case 'cancelled':
    case 'rejected':
      return 'bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-100';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

const quickLinks = [
  {
    href: '/student/book-appointment',
    label: 'Book appointment',
    description: 'Pick a time that fits your schedule',
    icon: CalendarDays,
    className: 'bg-primary text-primary-foreground hover:opacity-95',
  },
  {
    href: '/student/appointments',
    label: 'My appointments',
    description: 'Review status and details',
    icon: ClipboardList,
    className: 'bg-card text-foreground ring-1 ring-border hover:bg-muted',
  },
  {
    href: '/student/sessions',
    label: 'Session notes',
    description: 'Summaries from past visits',
    icon: LayoutGrid,
    className: 'bg-card text-foreground ring-1 ring-border hover:bg-muted',
  },
  {
    href: '/student/resources',
    label: 'Resources',
    description: 'Articles and coping tools',
    icon: BookOpen,
    className: 'bg-card text-foreground ring-1 ring-border hover:bg-muted',
  },
] as const;

export default function StudentDashboard() {
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) {
      router.push('/auth/login');
      return;
    }

    const parsed: SessionUser = JSON.parse(raw);
    if (parsed.role !== 'student') {
      router.push('/auth/login');
      return;
    }

    setSessionUser(parsed);
    void loadAppointments(parsed.id);
    void loadNotifications(parsed.id);
  }, [router]);

  const loadAppointments = async (studentId: number) => {
    try {
      const response = await fetch(`/api/appointments?userId=${studentId}&role=student`);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const loadNotifications = async (studentId: number) => {
    try {
      const response = await fetch(`/api/notifications?userId=${studentId}&role=student`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div
          className="h-12 w-12 animate-spin rounded-full border-2 border-muted border-t-primary"
          role="status"
          aria-label="Loading"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-base font-semibold text-foreground">{SITE_NAME}</p>
              <p className="text-sm text-muted-foreground">Student portal</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Signed in as <span className="font-medium text-foreground">{sessionUser?.name}</span>
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map(({ href, label, description, icon: Icon, className }) => (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[7rem] flex-col justify-center rounded-2xl p-5 text-left shadow-sm transition focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring ${className}`}
            >
              <Icon className="mb-3 h-6 w-6 opacity-90" aria-hidden />
              <span className="font-semibold">{label}</span>
              <span className={`mt-1 text-sm ${className.includes('bg-primary') ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>
                {description}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="recent-appts">
            <h2 id="recent-appts" className="text-lg font-semibold text-card-foreground">
              Recent appointments
            </h2>
            {appointments.length === 0 ? (
              <p className="mt-4 text-center text-sm text-muted-foreground">No appointments yet.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {appointments.slice(0, 3).map((appointment) => (
                  <li
                    key={appointment.appointment_id}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-foreground">Dr. {appointment.counselor_name}</p>
                        {appointment.specialization ? (
                          <p className="text-sm text-muted-foreground">{appointment.specialization}</p>
                        ) : null}
                      </div>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${appointmentStatusClass(appointment.status)}`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <time dateTime={appointment.appointment_date}>
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </time>
                      <span>{appointment.appointment_time}</span>
                      <span className="capitalize">{appointment.mode}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {appointments.length > 3 ? (
              <Link
                href="/student/appointments"
                className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                View all appointments
              </Link>
            ) : null}
          </section>

          <section
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            aria-labelledby="notifications-heading"
          >
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-muted-foreground" aria-hidden />
              <h2 id="notifications-heading" className="text-lg font-semibold text-card-foreground">
                Notifications
              </h2>
            </div>
            {notifications.length === 0 ? (
              <p className="mt-4 text-center text-sm text-muted-foreground">You are all caught up.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notifications.slice(0, 5).map((notification) => (
                  <li
                    key={notification.notification_id}
                    className={`rounded-xl border p-3 text-sm ${
                      notification.read_status
                        ? 'border-transparent bg-muted/50 text-muted-foreground'
                        : 'border-primary/30 bg-accent text-accent-foreground'
                    }`}
                  >
                    <p>{notification.message}</p>
                    <time className="mt-1 block text-xs opacity-80" dateTime={notification.sent_at}>
                      {new Date(notification.sent_at).toLocaleString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="wellbeing-tips">
          <h2 id="wellbeing-tips" className="text-lg font-semibold text-card-foreground">
            Quick wellbeing ideas
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-muted/60 p-4">
              <h3 className="font-medium text-foreground">Short mindfulness</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Try five minutes of slow breathing before dense study blocks.
              </p>
            </div>
            <div className="rounded-xl bg-muted/60 p-4">
              <h3 className="font-medium text-foreground">Move regularly</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                A brief walk between classes can lift mood and focus.
              </p>
            </div>
            <div className="rounded-xl bg-muted/60 p-4">
              <h3 className="font-medium text-foreground">Stay connected</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Reach out to someone you trust when stress builds up.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
