'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ScheduleForm } from '@/components/schedule-form';
import { useSchedule } from '@/hooks/use-schedule';
import { getStoredSubscriptionId } from '@/lib/push-subscription';

export default function SchedulePage() {
  const router = useRouter();
  const subscriptionId = getStoredSubscriptionId();
  const { schedule, isLoading, error, saveSchedule } = useSchedule();

  // Redirect if not subscribed
  useEffect(() => {
    if (!subscriptionId) {
      toast.error('Please enable notifications first');
      router.replace('/');
    }
  }, [subscriptionId, router]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleSave = async (data: {
    times: string[];
    days: number[];
    timezone: string;
    enabled: boolean;
  }) => {
    try {
      await saveSchedule(data);
      toast.success('Schedule saved!');
      router.push('/');
    } catch {
      // Error handled by useEffect
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  if (!subscriptionId) {
    return null;
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </main>
    );
  }

  return (
    <ScheduleForm
      subscriptionId={subscriptionId}
      existingSchedule={schedule}
      onSave={handleSave}
      onBack={handleBack}
    />
  );
}
