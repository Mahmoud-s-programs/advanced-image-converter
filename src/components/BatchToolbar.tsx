import React, { useState } from "react";
import { Download, Trash2, Settings2, Loader2, Check } from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { useAppStore, type OutputFormat } from "../store/useAppStore";

export function BatchToolbar() {
  const { queue, clearQueue, setAllSettings } = useAppStore();
  const [isZipping, setIsZipping] = useState(false);
  const [bulkFormat, setBulkFormat] = useState<OutputFormat>("PNG");
  const [bulkQuality, setBulkQuality] = useState(80);

  const completedCount = queue.filter((j) => j.status === "done").length;
  const hasItems = queue.length > 0;

  if (!hasItems) return null;

  const handleDownloadZip = async () => {
    setIsZipping(true);
    const zip = new JSZip();

    queue.forEach((job) => {
      if (job.status === "done" && job.resultBlob) {
        const nameWithoutExt =
          job.file.name.substring(0, job.file.name.lastIndexOf(".")) ||
          job.file.name;
        const fileName = `${nameWithoutExt}.${job.targetFormat.toLowerCase()}`;
        zip.file(fileName, job.resultBlob);
      }
    });

    try {
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "converted_images.zip");
    } catch (error) {
      console.error("Zip failed", error);
    } finally {
      setIsZipping(false);
    }
  };

  const applyBulkSettings = () => {
    setAllSettings({ targetFormat: bulkFormat, quality: bulkQuality });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 lg:left-[280px] bg-[#1a1a1a]/95 backdrop-blur-md border-t border-gray-800 p-4 shadow-2xl z-40 animate-in slide-in-from-bottom-10">
      {/* UPDATED: Removed max-w, using w-full with padding */}
      <div className="w-full px-4 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Bulk Settings */}
        <div className="flex items-center gap-4 bg-gray-900/50 px-4 py-2 rounded-lg border border-gray-800">
          <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">Apply to All:</span>
          </div>

          <select
            value={bulkFormat}
            onChange={(e) => setBulkFormat(e.target.value as OutputFormat)}
            className="bg-gray-800 text-white text-sm border border-gray-700 rounded px-2 py-1 outline-none focus:border-blue-500"
          >
            <option value="JPEG">JPEG</option>
            <option value="PNG">PNG</option>
            <option value="WEBP">WEBP</option>
            <option value="GIF">GIF</option>
          </select>

          <div className="flex items-center gap-2">
            <input
              type="range"
              min="1"
              max="100"
              value={bulkQuality}
              onChange={(e) => setBulkQuality(Number(e.target.value))}
              className="w-24 accent-blue-500"
              title={`Quality: ${bulkQuality}%`}
            />
            <span className="text-xs text-gray-500 w-8">{bulkQuality}%</span>
          </div>

          <button
            onClick={applyBulkSettings}
            className="bg-gray-800 hover:bg-gray-700 text-white p-1.5 rounded transition-colors border border-gray-700"
            title="Apply these settings to all images"
          >
            <Check className="w-4 h-4 text-green-400" />
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={clearQueue}
            className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <button
            onClick={handleDownloadZip}
            disabled={completedCount === 0 || isZipping}
            className={`
              flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold shadow-lg transition-all
              ${
                completedCount > 0
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white hover:shadow-blue-500/20"
                  : "bg-gray-800 text-gray-500 cursor-not-allowed"
              }
            `}
          >
            {isZipping ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isZipping ? "Zipping..." : `Download All (${completedCount})`}
          </button>
        </div>
      </div>
    </div>
  );
}
