import { useState } from 'react';
import { Bell, BellRing, Check, ArrowRight } from 'lucide-react';
import type { AlertItem, ScholarshipScheme } from '../types';
import { formatINR, formatShortDate } from '../utils/eligibility';

interface AlertsViewProps {
  alerts: AlertItem[];
  schemes: ScholarshipScheme[];
  readAlertIds: string[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenScheme: (scheme: ScholarshipScheme) => void;
}

export function AlertsView({
  alerts,
  schemes,
  readAlertIds,
  onToggleRead,
  onMarkAllRead,
  onOpenScheme,
}: AlertsViewProps) {
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setStatusMessage('This browser does not support desktop notifications.');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        new Notification('Vidya Sahayak AI Alerts Active', {
          body: 'You will be notified when new Indian state scholarships open or deadlines approach.',
        });
        setStatusMessage('Browser notifications enabled and a test alert was sent.');
      } else if (result === 'denied') {
        setStatusMessage('Notifications are blocked in your browser settings. Enable them to receive scheme alerts.');
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to request notification permission.');
    }
  };

  const sendTestNotification = () => {
    if (notifPermission !== 'granted') {
      void requestNotifications();
      return;
    }
    const latest = alerts[0];
    if (latest) {
      new Notification(latest.title, {
        body: `${latest.state} · Up to ${formatINR(latest.amount)}/yr · Due ${formatShortDate(latest.deadline)}`,
      });
      setStatusMessage(`Sent browser notification for "${latest.title}".`);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-parchment-line pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gold-royal">
            New Scheme Bulletins &amp; Browser Notifications
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-emerald-royal">
            Scholarship Alerts
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
            Stay ahead of reopening portals, renewal checks, and approaching application cutoffs
            across Indian states.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={sendTestNotification}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors whitespace-nowrap royal-focus"
          >
            {notifPermission === 'granted' ? (
              <>
                <BellRing className="w-4 h-4 text-gold-bright" />
                Send Test Notification
              </>
            ) : (
              <>
                <Bell className="w-4 h-4" />
                Enable Browser Alerts
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="px-4 py-2.5 text-xs font-medium border border-parchment-line bg-white text-ink rounded-lg hover:bg-parchment-deep transition-colors whitespace-nowrap royal-focus"
          >
            Mark All Read
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="bg-emerald-soft border border-emerald-mid/25 text-emerald-deep rounded-xl px-5 py-3 text-sm">
          {statusMessage}
        </div>
      )}

      <div className="text-xs text-ink-muted">
        Browser Notification Status:{' '}
        <span className="font-medium text-emerald-royal capitalize">
          {notifPermission === 'unsupported' ? 'Not supported in this browser' : notifPermission}
        </span>
      </div>

      <div className="bg-white border border-parchment-line rounded-2xl divide-y divide-parchment-line">
        {alerts.map((alert) => {
          const isRead = readAlertIds.includes(alert.id);
          const linkedScheme = schemes.find((s) => s.id === alert.schemeId);

          return (
            <article
              key={alert.id}
              className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 transition-colors ${
                isRead ? 'bg-parchment/30' : 'bg-white'
              }`}
            >
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs text-ink-muted">
                  <span className="font-semibold text-gold-royal">{alert.kind}</span> ·{' '}
                  {alert.state} · Published {formatShortDate(alert.publishedDate)} · Due{' '}
                  <span className="tabular-nums text-ink">{formatShortDate(alert.deadline)}</span>
                </p>
                <h2
                  className={`font-display text-xl font-semibold ${
                    isRead ? 'text-ink-muted' : 'text-emerald-royal'
                  }`}
                >
                  {alert.title}
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">{alert.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                <span className="font-mono text-base font-semibold text-emerald-royal tabular-nums mr-1">
                  {formatINR(alert.amount)}/yr
                </span>
                {linkedScheme && (
                  <button
                    type="button"
                    onClick={() => onOpenScheme(linkedScheme)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus"
                  >
                    Open Guide
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleRead(alert.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-parchment-line rounded-lg text-ink hover:bg-parchment-deep transition-colors royal-focus"
                >
                  <Check className="w-3.5 h-3.5" />
                  {isRead ? 'Unread' : 'Mark Read'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
