'use client';

import { AudioWaveform } from 'lucide-react';
import { AudioUploader } from './audio-uploader';

interface EmptyStateProps {
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
}

export function EmptyState({ onUpload, isUploading }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <AudioWaveform className="w-10 h-10 text-primary" />
      </div>

      <h1 className="text-2xl font-semibold text-foreground mb-2">
        A voice from home
      </h1>

      <p className="text-muted-foreground mb-8 max-w-[280px]">
        Upload an audio message from someone you love
      </p>

      <AudioUploader onUpload={onUpload} isUploading={isUploading} />

      <p className="text-sm text-muted-foreground mt-4">
        Supports MP3, WAV, M4A
        <br />
        Max 10MB
      </p>
    </div>
  );
}
