'use client';

import { useState } from 'react';
import { Plus, X, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatTime12h } from '@/lib/time-utils';

interface TimePickerProps {
  times: string[];
  onChange: (times: string[]) => void;
  maxTimes?: number;
}

export function TimePicker({ times, onChange }: TimePickerProps) {
  // We only care about the first time, default to 09:00 if empty
  const currentTime = times[0] || '09:00';

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    onChange([newTime]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          Notification Time
        </label>
      </div>

      <Card className="p-4 border-primary/20 bg-secondary/30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-1 block">
              Daily at
            </label>
            <input
              type="time"
              value={currentTime}
              onChange={handleTimeChange}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-lg font-medium focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
