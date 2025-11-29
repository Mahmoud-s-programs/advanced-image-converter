import React from "react";
import {
  Loader2,
  AlertCircle,
  Download,
  X,
  RefreshCw,
  Eye,
} from "lucide-react";
import { saveAs } from "file-saver";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { formatBytes } from "../lib/utils";
import { ConversionSettings } from "./ConversionSettings";

export function FileList() {
  const { queue, removeFromQueue, updateSettings, updateStatus, setPreview } =
    useAppStore();

  const handleDownload = (
    blob: Blob | undefined,
    filename: string,
    format: string
  ) => {
    if (blob) {
      const nameWithoutExt =
        filename.substring(0, filename.lastIndexOf(".")) || filename;
      saveAs(blob, `${nameWithoutExt}_converted.${format.toLowerCase()}`);
    }
  };

  const handleRetry = (id: string) => {
    updateStatus(id, { status: "pending", error: undefined });
  };

  if (queue.length === 0) return null;

  return (
    <div className="w-full mt-8 pb-24 ">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-300">
          Queue ({queue.length})
        </h3>
      </div>

      {/* UPDATED: CSS Grid Layout */}
      <motion.div
        layout
        className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4 md:gap-6"
      >
        <AnimatePresence mode="popLayout">
          {queue.map((job) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              key={job.id}
              className="flex flex-col gap-4 bg-gray-800/40 hover:bg-gray-800/80 p-5 rounded-xl border border-gray-700/50 shadow-sm transition-all group relative overflow-hidden"
            >
              {/* Top Row: Thumbnail + Info */}
              <div className="flex items-start gap-4">
                <div
                  className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-gray-900 border border-gray-700 cursor-pointer shadow-inner"
                  onClick={() => setPreview(job.id)}
                >
                  <img
                    src={job.previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="w-6 h-6 text-white drop-shadow-lg" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between h-20 py-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <p
                        className="font-medium text-gray-200 truncate pr-6"
                        title={job.file.name}
                      >
                        {job.file.name}
                      </p>

                      {/* Close Button moved here for better grid layout */}
                      <button
                        onClick={() => removeFromQueue(job.id)}
                        className="text-gray-500 hover:text-red-400 transition-colors -mt-1 -mr-1"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      {job.status === "processing" && (
                        <span className="text-blue-400 text-xs flex items-center gap-1 bg-blue-500/10 px-2 py-0.5 rounded">
                          <Loader2 className="w-3 h-3 animate-spin" />{" "}
                          Converting
                        </span>
                      )}
                      {job.status === "error" && (
                        <span className="text-red-400 text-xs flex items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded">
                          <AlertCircle className="w-3 h-3" /> Failed
                        </span>
                      )}
                      {job.status === "done" && (
                        <span className="text-green-400 text-xs bg-green-500/10 px-2 py-0.5 rounded">
                          Done
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{formatBytes(job.originalSize)}</span>
                    {job.resultBlob && (
                      <div className="flex items-center gap-2 animate-in fade-in">
                        <span>→</span>
                        <span className="text-gray-300 font-mono font-medium">
                          {formatBytes(job.resultBlob.size)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-700/50 mt-auto">
                <div className="flex-1">
                  <ConversionSettings
                    format={job.targetFormat}
                    quality={job.quality}
                    disabled={job.status === "processing"}
                    onFormatChange={(f) =>
                      updateSettings(job.id, { targetFormat: f })
                    }
                    onQualityChange={(q) =>
                      updateSettings(job.id, { quality: q })
                    }
                  />
                </div>

                <div className="flex items-center gap-2 sm:ml-auto justify-end">
                  {(job.status === "done" || job.status === "error") && (
                    <button
                      onClick={() => handleRetry(job.id)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                      title="Retry"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  )}

                  {job.status === "done" && (
                    <button
                      onClick={() =>
                        handleDownload(
                          job.resultBlob,
                          job.file.name,
                          job.targetFormat
                        )
                      }
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-blue-900/20 transition-all hover:scale-105 active:scale-95"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
