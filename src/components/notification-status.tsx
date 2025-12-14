'use client';

import { Bell, BellOff, CheckCircle, Send, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { NotificationState } from '@/hooks/use-notifications';

interface NotificationStatusProps {
  state: NotificationState;
  isLoading: boolean;
  onSendTest: () => Promise<void>;
  onDisable: () => Promise<void>;
  onEnable: () => Promise<void>;
}

export function NotificationStatus({
  state,
  isLoading,
  onSendTest,
  onDisable,
  onEnable,
}: NotificationStatusProps) {
  if (state === 'unsupported') {
    return (
      <Card className="w-full">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
              <BellOff className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">Notifications Not Supported</p>
              <p className="text-xs text-muted-foreground">
                Your browser doesn&apos;t support push notifications
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (state === 'denied') {
    return (
      <Card className="w-full">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">Notifications Blocked</p>
              <p className="text-xs text-muted-foreground">
                Enable notifications in your browser settings to receive reminders
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (state === 'subscribed') {
    return (
      <Card className="w-full">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">Notifications Enabled</p>
              <p className="text-xs text-muted-foreground">
                You&apos;ll receive reminders at your scheduled times
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onSendTest}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4 mr-1" />
                  Test
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDisable}
              disabled={isLoading}
              className="text-muted-foreground"
            >
              <BellOff className="w-4 h-4 mr-1" />
              Disable
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (state === 'prompt' || state === 'error') {
    return (
      <Card className="w-full">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">Notifications</p>
              <p className="text-xs text-muted-foreground">
                Get reminded when it&apos;s time to listen
              </p>
            </div>
          </div>
          <Button
            onClick={onEnable}
            disabled={isLoading}
            size="sm"
            className="w-full"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Bell className="w-4 h-4 mr-2" />
                Enable Notifications
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Loading state
  return (
    <Card className="w-full">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}
