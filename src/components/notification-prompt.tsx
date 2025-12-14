'use client';

import { Bell, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface NotificationPromptProps {
  onEnable: () => Promise<void>;
  isLoading: boolean;
}

export function NotificationPrompt({ onEnable, isLoading }: NotificationPromptProps) {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="pt-6 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Bell className="w-8 h-8 text-primary animate-pulse" />
        </div>

        <h2 className="text-xl font-semibold mb-2">Enable Notifications</h2>

        <p className="text-muted-foreground mb-6 text-sm">
          We&apos;ll send you a gentle reminder when it&apos;s time to hear from home
        </p>

        <Button
          onClick={onEnable}
          disabled={isLoading}
          size="lg"
          className="w-full touch-target mb-3"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Enabling...
            </>
          ) : (
            <>
              <Bell className="w-5 h-5 mr-2" />
              Enable Notifications
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground">
          You can disable anytime in your browser settings
        </p>
      </CardContent>
    </Card>
  );
}
