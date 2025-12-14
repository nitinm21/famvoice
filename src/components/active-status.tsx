'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellOff,
  Calendar,
  ChevronRight,
  Loader2,
  Play,
  Pause,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Schedule } from '@/lib/schedule-storage';
import {
  getNextNotificationTime,
  formatNextNotification,
  formatScheduleSummary,
} from '@/lib/time-utils';

interface ActiveStatusProps {
  schedule: Schedule | null;
  isLoading: boolean;
  onToggle: () => Promise<void>;
  isToggling: boolean;
}

export function ActiveStatus({
  schedule,
  isLoading,
  onToggle,
  isToggling,
}: ActiveStatusProps) {
  const [nextNotificationText, setNextNotificationText] = useState<string>('');

  // Update next notification text periodically
  useEffect(() => {
    if (!schedule || !schedule.enabled) {
      setNextNotificationText('');
      return;
    }

    const updateText = () => {
      const nextTime = getNextNotificationTime(schedule);
      setNextNotificationText(formatNextNotification(nextTime, schedule.timezone));
    };

    updateText();
    const interval = setInterval(updateText, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [schedule]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-6 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // No schedule set yet
  if (!schedule) {
    return (
      <Link href="/schedule">
        <Card className="cursor-pointer hover:bg-secondary/50 transition-colors">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">Set Your Schedule</p>
                <p className="text-sm text-muted-foreground">
                  Choose when to receive reminders
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  const scheduleSummary = formatScheduleSummary(schedule);

  return (
    <Card className={schedule.enabled ? 'border-primary/30' : ''}>
      <CardContent className="py-4">
        {/* Status Header */}
        <div className="flex items-start gap-3 mb-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
              schedule.enabled ? 'bg-green-100' : 'bg-muted'
            }`}
          >
            {schedule.enabled ? (
              <Bell className="w-6 h-6 text-green-600" />
            ) : (
              <BellOff className="w-6 h-6 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-semibold">
                {schedule.enabled ? 'Notifications Active' : 'Notifications Paused'}
              </p>
              {schedule.enabled && (
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">{scheduleSummary}</p>
          </div>
        </div>

        {/* Next notification */}
        {schedule.enabled && nextNotificationText && (
          <div className="bg-primary/5 rounded-lg p-3 mb-4">
            <p className="text-xs text-muted-foreground mb-1">Next reminder</p>
            <p className="text-sm font-medium">{nextNotificationText}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Link href="/schedule" className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              Edit Schedule
            </Button>
          </Link>
          <Button
            variant={schedule.enabled ? 'secondary' : 'default'}
            size="sm"
            onClick={onToggle}
            disabled={isToggling}
            className="flex-1"
          >
            {isToggling ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : schedule.enabled ? (
              <>
                <Pause className="w-4 h-4 mr-1" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-1" />
                Resume
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
