'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  StoredAudio,
  getAudio,
  saveAudio,
  deleteAudio,
  initDB,
  AudioStorageError,
} from '@/lib/audio-storage';

export interface UseAudioState {
  audio: StoredAudio | null;
  isLoading: boolean;
  isUploading: boolean;
  isPlaying: boolean;
  currentTime: number;
  error: string | null;
}

export interface UseAudioActions {
  uploadAudio: (file: File) => Promise<void>;
  replaceAudio: (file: File) => Promise<void>;
  removeAudio: () => Promise<void>;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  clearError: () => void;
}

export function useAudio(): UseAudioState & UseAudioActions {
  const [audio, setAudio] = useState<StoredAudio | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Initialize database and load audio
  useEffect(() => {
    async function init() {
      try {
        await initDB();
        const storedAudio = await getAudio();
        setAudio(storedAudio || null);
      } catch (err) {
        console.error('Failed to initialize audio storage:', err);
        setError('Failed to load audio. Please refresh the page.');
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  // Create audio element when audio changes
  useEffect(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    if (audio) {
      const url = URL.createObjectURL(audio.blob);
      audioUrlRef.current = url;

      const audioElement = new Audio(url);
      audioElementRef.current = audioElement;

      audioElement.addEventListener('timeupdate', () => {
        setCurrentTime(audioElement.currentTime);
      });

      audioElement.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      audioElement.addEventListener('play', () => {
        setIsPlaying(true);
      });

      audioElement.addEventListener('pause', () => {
        setIsPlaying(false);
      });
    } else {
      audioElementRef.current = null;
    }

    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, [audio]);

  const uploadAudio = useCallback(async (file: File) => {
    setIsUploading(true);
    setError(null);

    try {
      const storedAudio = await saveAudio(file);
      setAudio(storedAudio);
    } catch (err) {
      if (err instanceof AudioStorageError) {
        setError(err.message);
      } else {
        setError('Failed to upload audio. Please try again.');
      }
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const replaceAudio = useCallback(async (file: File) => {
    // Pause current audio if playing
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    setCurrentTime(0);
    setIsPlaying(false);

    await uploadAudio(file);
  }, [uploadAudio]);

  const removeAudio = useCallback(async () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }

    try {
      await deleteAudio();
      setAudio(null);
      setCurrentTime(0);
      setIsPlaying(false);
    } catch (err) {
      setError('Failed to remove audio. Please try again.');
      throw err;
    }
  }, []);

  const play = useCallback(() => {
    if (audioElementRef.current) {
      audioElementRef.current.play().catch(() => {
        setError('Failed to play audio. Please try again.');
      });
    }
  }, []);

  const pause = useCallback(() => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (audioElementRef.current) {
      audioElementRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    audio,
    isLoading,
    isUploading,
    isPlaying,
    currentTime,
    error,
    uploadAudio,
    replaceAudio,
    removeAudio,
    play,
    pause,
    seek,
    clearError,
  };
}
