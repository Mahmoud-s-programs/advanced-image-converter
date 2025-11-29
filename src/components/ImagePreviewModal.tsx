import React, { useEffect } from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import { X, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { formatBytes } from "../lib/utils";

export function ImagePreviewModal() {
  const { queue, previewId, setPreview } = useAppStore();
  const job = queue.find((j) => j.id === previewId);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [setPreview]);

  if (!job || !previewId) return null;

  // Calculate savings
  const originalSize = job.originalSize;
  const newSize = job.resultBlob?.size || 0;
  const savings = originalSize - newSize;
  const percentSaved = Math.round((savings / originalSize) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Modal Container */}
      <div className="bg-[#1a1a1a] w-full max-w-6xl h-[85vh] rounded-2xl flex flex-col border border-gray-800 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-[#111]">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {job.file.name}
            </h2>
            <div className="flex items-center gap-3 text-sm mt-1">
              <span className="text-gray-400">
                Original:{" "}
                <span className="text-gray-200">
                  {formatBytes(originalSize)}
                </span>
              </span>
              <span className="text-gray-600">→</span>
              <span className="text-gray-400">
                New:{" "}
                <span className="text-green-400">
                  {newSize > 0 ? formatBytes(newSize) : "Processing..."}
                </span>
              </span>
              {newSize > 0 && (
                <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs font-medium">
                  -{percentSaved}%
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setPreview(null)}
            className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 relative bg-[url('https://transparenttextures.com/patterns/dark-matter.png')] bg-gray-900 flex items-center justify-center overflow-hidden">
          {/* If conversion is not done, just show original */}
          {!job.resultUrl ? (
            <div className="flex flex-col items-center gap-4">
              <img src={job.previewUrl} className="max-h-[60vh] opacity-50" />
              <p className="text-gray-400">Processing conversion...</p>
            </div>
          ) : (
            /* Comparison Slider */
            <ReactCompareSlider
              className="h-full w-full object-contain"
              itemOne={
                <ReactCompareSliderImage src={job.previewUrl} alt="Original" />
              }
              itemTwo={
                <ReactCompareSliderImage src={job.resultUrl} alt="Converted" />
              }
              style={{ height: "100%", width: "100%" }} // Force full size
            />
          )}

          {/* Labels Overlay */}
          {job.resultUrl && (
            <>
              <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded-md text-sm font-medium backdrop-blur-md pointer-events-none">
                Original ({job.file.type.split("/")[1]})
              </div>
              <div className="absolute top-4 right-4 bg-blue-600/80 text-white px-3 py-1 rounded-md text-sm font-medium backdrop-blur-md pointer-events-none">
                Converted ({job.targetFormat})
              </div>
            </>
          )}
        </div>

        {/* Footer / Instructions */}
        <div className="p-3 bg-[#111] border-t border-gray-800 text-center text-xs text-gray-500">
          Drag the slider to compare details. Press ESC to close.
        </div>
      </div>
    </div>
  );
}
