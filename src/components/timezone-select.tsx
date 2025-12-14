'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { getTimezoneOptions } from '@/lib/time-utils';

interface TimezoneSelectProps {
  value: string;
  onChange: (timezone: string) => void;
}

export function TimezoneSelect({ value, onChange }: TimezoneSelectProps) {
  const options = getTimezoneOptions();

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">Timezone</label>
      <div className="relative">
        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-12 pl-10 pr-10 rounded-lg border border-input bg-background text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}
