'use client';

import { useRef } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AudioUploaderProps {
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
  variant?: 'default' | 'secondary';
  label?: string;
}

export function AudioUploader({
  onUpload,
  isUploading,
  variant = 'default',
  label = 'Upload Audio',
}: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUpload(file);
      // Reset input so same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload audio file"
      />
      <Button
        onClick={handleButtonClick}
        disabled={isUploading}
        variant={variant}
        size="lg"
        className="touch-target min-w-[200px]"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="w-5 h-5 mr-2" />
            {label}
          </>
        )}
      </Button>
    </>
  );
}
