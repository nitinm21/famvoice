'use client';

import { useState } from 'react';
import { Play, Pause, RefreshCw, AudioWaveform } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { StoredAudio, formatDuration, formatDate } from '@/lib/audio-storage';
import { AudioUploader } from './audio-uploader';

interface AudioPlayerProps {
  audio: StoredAudio;
  isPlaying: boolean;
  currentTime: number;
  isUploading: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (time: number) => void;
  onReplace: (file: File) => Promise<void>;
}

export function AudioPlayer({
  audio,
  isPlaying,
  currentTime,
  isUploading,
  onPlay,
  onPause,
  onSeek,
  onReplace,
}: AudioPlayerProps) {
  const [showReplaceDialog, setShowReplaceDialog] = useState(false);
  const progress = audio.duration > 0 ? (currentTime / audio.duration) * 100 : 0;

  const handleSliderChange = (value: number[]) => {
    const newTime = (value[0] / 100) * audio.duration;
    onSeek(newTime);
  };

  const handleReplace = async (file: File) => {
    await onReplace(file);
    setShowReplaceDialog(false);
  };

  return (
    <div className="w-full max-w-md mx-auto px-4">
      <Card className="shadow-sm">
        <CardContent className="pt-6">
          {/* Waveform visual placeholder */}
          <div className="w-full h-24 bg-secondary rounded-lg flex items-center justify-center mb-4">
            <AudioWaveform className="w-12 h-12 text-primary/40" />
          </div>

          {/* File info */}
          <div className="text-center mb-4">
            <p className="font-medium text-foreground truncate">{audio.filename}</p>
            <p className="text-sm text-muted-foreground">
              Uploaded {formatDate(audio.uploadedAt)}
            </p>
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <Slider
              value={[progress]}
              onValueChange={handleSliderChange}
              max={100}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground mt-1">
              <span>{formatDuration(currentTime)}</span>
              <span>{formatDuration(audio.duration)}</span>
            </div>
          </div>

          {/* Play/Pause button */}
          <div className="flex justify-center mb-6">
            <Button
              onClick={isPlaying ? onPause : onPlay}
              size="lg"
              className="touch-target w-16 h-16 rounded-full"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-1" />
              )}
            </Button>
          </div>

          {/* Replace audio */}
          <AlertDialog open={showReplaceDialog} onOpenChange={setShowReplaceDialog}>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Replace Audio
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-[90vw] sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>Replace Audio?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will replace your current audio message. This action cannot be
                  undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
                <AlertDialogCancel className="touch-target">Cancel</AlertDialogCancel>
                <div className="contents">
                  <AudioUploader
                    onUpload={handleReplace}
                    isUploading={isUploading}
                    variant="default"
                    label="Choose New File"
                  />
                </div>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
