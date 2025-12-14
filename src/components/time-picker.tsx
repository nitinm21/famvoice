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

export function TimePicker({ times, onChange, maxTimes = 5 }: TimePickerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTime, setNewTime] = useState('09:00');

  const addTime = () => {
    if (times.length >= maxTimes) return;
    if (times.includes(newTime)) {
      // Already exists, just close
      setIsAdding(false);
      return;
    }

    const newTimes = [...times, newTime].sort();
    onChange(newTimes);
    setIsAdding(false);
    setNewTime('09:00');
  };

  const removeTime = (timeToRemove: string) => {
    onChange(times.filter((t) => t !== timeToRemove));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          Notification Times
        </label>
        <span className="text-xs text-muted-foreground">
          {times.length}/{maxTimes}
        </span>
      </div>

      {/* Existing times */}
      <div className="space-y-2">
        {times.map((time) => (
          <Card
            key={time}
            className="flex items-center justify-between p-3 bg-secondary/50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="w-4 h-4 text-primary" />
              </div>
              <span className="font-medium">{formatTime12h(time)}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeTime(time)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            >
              <X className="w-4 h-4" />
            </Button>
          </Card>
        ))}

        {times.length === 0 && !isAdding && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No times set. Add your first notification time.
          </p>
        )}
      </div>

      {/* Add time form */}
      {isAdding ? (
        <Card className="p-4 border-primary/50">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">
                Select time
              </label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-input bg-background text-lg font-medium focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={addTime} className="flex-1">
                Add Time
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsAdding(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        times.length < maxTimes && (
          <Button
            variant="outline"
            onClick={() => setIsAdding(true)}
            className="w-full h-12 border-dashed"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add a time
          </Button>
        )
      )}

      {times.length >= maxTimes && (
        <p className="text-xs text-muted-foreground text-center">
          Maximum {maxTimes} times reached
        </p>
      )}
    </div>
  );
}
