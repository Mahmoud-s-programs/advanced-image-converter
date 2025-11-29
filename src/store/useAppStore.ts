import { create } from "zustand";

export type OutputFormat = "JPEG" | "PNG" | "WEBP" | "GIF";

export interface ImageJob {
  id: string;
  file: File;
  status: "pending" | "processing" | "done" | "error";
  originalSize: number;
  previewUrl: string;
  resultUrl?: string;
  resultBlob?: Blob;
  error?: string;
  targetFormat: OutputFormat;
  quality: number;
}

interface AppState {
  queue: ImageJob[];
  previewId: string | null;

  addToQueue: (files: File[]) => void;
  updateStatus: (id: string, updates: Partial<ImageJob>) => void;
  removeFromQueue: (id: string) => void;
  updateSettings: (
    id: string,
    settings: { targetFormat?: OutputFormat; quality?: number }
  ) => void;
  setPreview: (id: string | null) => void;

  // Phase 4 Actions
  setAllSettings: (settings: {
    targetFormat?: OutputFormat;
    quality?: number;
  }) => void;
  clearQueue: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  queue: [],
  previewId: null,

  addToQueue: (files) =>
    set((state) => {
      const newJobs: ImageJob[] = files.map((f) => ({
        id: crypto.randomUUID(),
        file: f,
        status: "pending",
        originalSize: f.size,
        previewUrl: URL.createObjectURL(f),
        targetFormat: "PNG",
        quality: 80,
      }));
      return { queue: [...state.queue, ...newJobs] };
    }),

  updateStatus: (id, updates) =>
    set((state) => ({
      queue: state.queue.map((job) =>
        job.id === id ? { ...job, ...updates } : job
      ),
    })),

  removeFromQueue: (id) =>
    set((state) => ({
      queue: state.queue.filter((job) => job.id !== id),
    })),

  updateSettings: (id, settings) =>
    set((state) => ({
      queue: state.queue.map((job) =>
        job.id === id ? { ...job, ...settings } : job
      ),
    })),

  setPreview: (id) => set({ previewId: id }),

  // Phase 4 Implementation
  setAllSettings: (settings) =>
    set((state) => ({
      // Only update pending or done jobs, don't interrupt processing ones
      queue: state.queue.map((job) =>
        job.status === "processing"
          ? job
          : {
              ...job,
              ...settings,
              status: job.status === "done" ? "pending" : job.status,
            }
      ),
    })),

  clearQueue: () => set({ queue: [] }),
}));
