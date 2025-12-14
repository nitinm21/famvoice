'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAudio } from '@/hooks/use-audio';
import { useNotifications } from '@/hooks/use-notifications';
import { useSchedule } from '@/hooks/use-schedule';
import { EmptyState } from '@/components/empty-state';
import { AudioPlayer } from '@/components/audio-player';
import { NotificationStatus } from '@/components/notification-status';
import { ActiveStatus } from '@/components/active-status';

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoPlayHandled = useRef(false);
  const [isToggling, setIsToggling] = useState(false);

  const {
    audio,
    isLoading: audioLoading,
    isUploading,
    isPlaying,
    currentTime,
    error: audioError,
    uploadAudio,
    replaceAudio,
    play,
    pause,
    seek,
    clearError: clearAudioError,
  } = useAudio();

  const {
    state: notificationState,
    isLoading: notificationLoading,
    error: notificationError,
    enableNotifications,
    disableNotifications,
    sendTest,
    clearError: clearNotificationError,
  } = useNotifications();

  const {
    schedule,
    isLoading: scheduleLoading,
    error: scheduleError,
    toggleEnabled,
    refreshSchedule,
  } = useSchedule();

  // Handle auto-play from ?play=true query param (from notification click)
  useEffect(() => {
    const shouldAutoPlay = searchParams.get('play') === 'true';

    if (shouldAutoPlay && audio && !audioLoading && !autoPlayHandled.current) {
      autoPlayHandled.current = true;

      // Small delay to ensure audio element is ready
      const timer = setTimeout(() => {
        play();
        // Clear the query param after playing
        router.replace('/', { scroll: false });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [searchParams, audio, audioLoading, play, router]);

  // Reset auto-play flag when audio changes
  useEffect(() => {
    if (!audio) {
      autoPlayHandled.current = false;
    }
  }, [audio]);

  // Show audio error toast
  useEffect(() => {
    if (audioError) {
      toast.error(audioError);
      clearAudioError();
    }
  }, [audioError, clearAudioError]);

  // Show notification error toast
  useEffect(() => {
    if (notificationError) {
      toast.error(notificationError);
      clearNotificationError();
    }
  }, [notificationError, clearNotificationError]);

  // Show schedule error toast
  useEffect(() => {
    if (scheduleError) {
      toast.error(scheduleError);
    }
  }, [scheduleError]);

  // Refresh schedule when notification state changes to subscribed
  useEffect(() => {
    if (notificationState === 'subscribed') {
      refreshSchedule();
    }
  }, [notificationState, refreshSchedule]);

  // Handle upload with success toast
  const handleUpload = async (file: File) => {
    try {
      await uploadAudio(file);
      toast.success('Audio uploaded successfully!');
    } catch {
      // Error is handled by useEffect above
    }
  };

  // Handle replace with success toast
  const handleReplace = async (file: File) => {
    try {
      await replaceAudio(file);
      toast.success('Audio replaced successfully!');
    } catch {
      // Error is handled by useEffect above
    }
  };

  // Handle notification enable with success toast
  const handleEnableNotifications = async () => {
    try {
      await enableNotifications();
      toast.success('Notifications enabled!');
    } catch {
      // Error is handled by useEffect above
    }
  };

  // Handle notification disable with success toast
  const handleDisableNotifications = async () => {
    try {
      await disableNotifications();
      toast.success('Notifications disabled');
    } catch {
      // Error is handled by useEffect above
    }
  };

  // Handle test notification with success toast
  const handleSendTest = async () => {
    try {
      await sendTest();
      toast.success('Test notification sent! Check your notifications.');
    } catch {
      // Error is handled by useEffect above
    }
  };

  // Handle schedule toggle
  const handleToggleSchedule = async () => {
    setIsToggling(true);
    try {
      await toggleEnabled();
      toast.success(schedule?.enabled ? 'Schedule paused' : 'Schedule resumed');
    } catch {
      toast.error('Failed to update schedule');
    } finally {
      setIsToggling(false);
    }
  };

  // Loading state
  if (audioLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen py-8">
      {audio ? (
        <div className="w-full max-w-md mx-auto px-4 space-y-4">
          <AudioPlayer
            audio={audio}
            isPlaying={isPlaying}
            currentTime={currentTime}
            isUploading={isUploading}
            onPlay={play}
            onPause={pause}
            onSeek={seek}
            onReplace={handleReplace}
          />

          {/* Show notification status if not subscribed */}
          {notificationState !== 'subscribed' && (
            <NotificationStatus
              state={notificationState}
              isLoading={notificationLoading}
              onEnable={handleEnableNotifications}
              onDisable={handleDisableNotifications}
              onSendTest={handleSendTest}
            />
          )}

          {/* Show schedule status if subscribed */}
          {notificationState === 'subscribed' && (
            <ActiveStatus
              schedule={schedule}
              isLoading={scheduleLoading}
              onToggle={handleToggleSchedule}
              isToggling={isToggling}
            />
          )}
        </div>
      ) : (
        <EmptyState onUpload={handleUpload} isUploading={isUploading} />
      )}
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
