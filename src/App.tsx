import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { useAppStore } from "./store/useAppStore";
import { FileDropzone } from "./components/FileDropzone";
import { FileList } from "./components/FileList";
import { ImagePreviewModal } from "./components/ImagePreviewModal";
import { BatchToolbar } from "./components/BatchToolbar";
import { Sidebar } from "./components/Sidebar";
import { LiquidBackground } from "./components/LiquidBackground"; // NEW Import

function App() {
  const { queue, updateStatus } = useAppStore();
  const workerRef = useRef<Worker | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    workerRef.current = new Worker(
      new URL("./workers/imageProcessor.ts", import.meta.url),
      { type: "module" }
    );

    workerRef.current.onmessage = (e) => {
      const { id, success, blob, error } = e.data;
      if (success) {
        updateStatus(id, {
          status: "done",
          resultBlob: blob,
          resultUrl: URL.createObjectURL(blob),
        });
        toast.success("Conversion successful!");
      } else {
        updateStatus(id, { status: "error", error: error });
        toast.error(`Conversion failed: ${error}`);
      }
    };
    return () => workerRef.current?.terminate();
  }, [updateStatus]);

  useEffect(() => {
    const pendingJob = queue.find((job) => job.status === "pending");
    if (pendingJob && workerRef.current) {
      updateStatus(pendingJob.id, { status: "processing" });
      workerRef.current.postMessage({
        id: pendingJob.id,
        file: pendingJob.file,
        format: pendingJob.targetFormat,
        quality: pendingJob.quality,
      });
    }
  }, [queue, updateStatus]);

  return (
    // REMOVED bg-[#111] to let LiquidBackground show through
    <div className="flex h-screen text-white font-sans overflow-hidden relative">
      <Toaster position="top-right" theme="dark" />

      {/* NEW: The Background Layer */}
      <LiquidBackground />

      <Sidebar
        isOpen={isSidebarOpen}
        toggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 lg:p-8 pb-32">
          <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-4">
              <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 tracking-tight drop-shadow-sm">
                  Image Converter
                </h1>
                <p className="text-gray-400 text-sm md:text-base font-light">
                  Secure, client-side batch image conversion.
                </p>
              </div>
            </div>

            <FileDropzone />
            <FileList />
          </div>
        </div>

        <BatchToolbar />
      </div>

      <ImagePreviewModal />
    </div>
  );
}

export default App;
