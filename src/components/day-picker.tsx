'use client';

import { cn } from '@/lib/utils';

interface DayPickerProps {
  selectedDays: number[];
  onChange: (days: number[]) => void;
  everyDay: boolean;
  onEveryDayChange: (everyDay: boolean) => void;
}

const DAYS = [
  { value: 0, short: 'S', full: 'Sun' },
  { value: 1, short: 'M', full: 'Mon' },
  { value: 2, short: 'T', full: 'Tue' },
  { value: 3, short: 'W', full: 'Wed' },
  { value: 4, short: 'T', full: 'Thu' },
  { value: 5, short: 'F', full: 'Fri' },
  { value: 6, short: 'S', full: 'Sat' },
];

export function DayPicker({
  selectedDays,
  onChange,
  everyDay,
  onEveryDayChange,
}: DayPickerProps) {
  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      onChange(selectedDays.filter((d) => d !== day));
    } else {
      onChange([...selectedDays, day].sort());
    }
  };

  const selectWeekdays = () => {
    onChange([1, 2, 3, 4, 5]);
    onEveryDayChange(false);
  };

  const selectWeekends = () => {
    onChange([0, 6]);
    onEveryDayChange(false);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium text-foreground">
        Which days?
      </label>

      {/* Every day toggle */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onEveryDayChange(true)}
          className={cn(
            'flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all',
            everyDay
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          )}
        >
          Every day
        </button>
        <button
          type="button"
          onClick={() => onEveryDayChange(false)}
          className={cn(
            'flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all',
            !everyDay
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          )}
        >
          Specific days
        </button>
      </div>

      {/* Day selector - only shown when not every day */}
      {!everyDay && (
        <div className="space-y-3">
          {/* Quick select buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={selectWeekdays}
              className="flex-1 py-2 px-3 rounded-md text-xs font-medium bg-secondary/50 hover:bg-secondary transition-colors"
            >
              Weekdays
            </button>
            <button
              type="button"
              onClick={selectWeekends}
              className="flex-1 py-2 px-3 rounded-md text-xs font-medium bg-secondary/50 hover:bg-secondary transition-colors"
            >
              Weekends
            </button>
          </div>

          {/* Day buttons */}
          <div className="flex justify-between gap-1">
            {DAYS.map((day) => {
              const isSelected = selectedDays.includes(day.value);
              const isWeekend = day.value === 0 || day.value === 6;

              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  className={cn(
                    'flex-1 aspect-square max-w-12 rounded-full flex flex-col items-center justify-center transition-all text-sm font-medium',
                    isSelected
                      ? 'bg-primary text-primary-foreground shadow-md scale-105'
                      : isWeekend
                        ? 'bg-secondary/30 text-muted-foreground hover:bg-secondary'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  )}
                  title={day.full}
                >
                  <span className="text-xs sm:text-sm">{day.short}</span>
                </button>
              );
            })}
          </div>

          {/* Selected days summary */}
          {selectedDays.length > 0 && (
            <p className="text-xs text-muted-foreground text-center">
              {selectedDays.length === 7
                ? 'Every day selected'
                : selectedDays.length === 5 &&
                    selectedDays.every((d) => d >= 1 && d <= 5)
                  ? 'Weekdays only'
                  : selectedDays.length === 2 &&
                      selectedDays.includes(0) &&
                      selectedDays.includes(6)
                    ? 'Weekends only'
                    : `${selectedDays.length} day${selectedDays.length !== 1 ? 's' : ''} selected`}
            </p>
          )}

          {selectedDays.length === 0 && (
            <p className="text-xs text-destructive text-center">
              Please select at least one day
            </p>
          )}
        </div>
      )}
    </div>
  );
}
