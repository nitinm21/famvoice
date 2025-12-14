'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, Save, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TimePicker } from './time-picker';
import { DayPicker } from './day-picker';
import { TimezoneSelect } from './timezone-select';
import { Schedule } from '@/lib/schedule-storage';
import { getNextNotificationTime, formatNextNotification } from '@/lib/time-utils';

interface ScheduleFormProps {
  subscriptionId: string;
  existingSchedule: Schedule | null;
  onSave: (schedule: {
    times: string[];
    days: number[];
    timezone: string;
    enabled: boolean;
  }) => Promise<void>;
  onBack: () => void;
}

export function ScheduleForm({
  subscriptionId,
  existingSchedule,
  onSave,
  onBack,
}: ScheduleFormProps) {
  const [times, setTimes] = useState<string[]>(existingSchedule?.times || []);
  const [days, setDays] = useState<number[]>(existingSchedule?.days || []);
  const [everyDay, setEveryDay] = useState(
    existingSchedule ? existingSchedule.days.length === 0 : true
  );
  const [timezone, setTimezone] = useState(
    existingSchedule?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [isSaving, setIsSaving] = useState(false);

  // Calculate next notification preview
  const previewSchedule: Schedule = {
    id: 'preview',
    subscriptionId,
    enabled: true,
    timezone,
    times,
    days: everyDay ? [] : days,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const nextNotification = getNextNotificationTime(previewSchedule);
  const nextNotificationText = formatNextNotification(nextNotification, timezone);

  const canSave = times.length > 0 && (everyDay || days.length > 0);

  const handleSave = async () => {
    if (!canSave) return;

    setIsSaving(true);
    try {
      await onSave({
        times,
        days: everyDay ? [] : days,
        timezone,
        enabled: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="h-9 w-9 p-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Set Schedule</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Time Picker Section */}
        <Card>
          <CardContent className="pt-6">
            <TimePicker times={times} onChange={setTimes} maxTimes={5} />
          </CardContent>
        </Card>

        {/* Day Picker Section */}
        <Card>
          <CardContent className="pt-6">
            <DayPicker
              selectedDays={days}
              onChange={setDays}
              everyDay={everyDay}
              onEveryDayChange={setEveryDay}
            />
          </CardContent>
        </Card>

        {/* Timezone Section */}
        <Card>
          <CardContent className="pt-6">
            <TimezoneSelect value={timezone} onChange={setTimezone} />
          </CardContent>
        </Card>

        {/* Preview */}
        {times.length > 0 && (everyDay || days.length > 0) && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Next notification</p>
                  <p className="text-sm text-muted-foreground">
                    {nextNotificationText}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Button */}
        <div className="pt-2">
          <Button
            onClick={handleSave}
            disabled={!canSave || isSaving}
            size="lg"
            className="w-full h-14 text-base font-semibold"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save Schedule
              </>
            )}
          </Button>
        </div>

        {!canSave && (
          <p className="text-sm text-muted-foreground text-center">
            {times.length === 0
              ? 'Add at least one notification time'
              : 'Select at least one day'}
          </p>
        )}
      </div>
    </div>
  );
}
