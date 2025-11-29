import React from "react";
import { Settings2 } from "lucide-react";
// FIXED: Added "type" keyword to the import
import type { OutputFormat } from "../store/useAppStore";

interface Props {
  format: OutputFormat;
  quality: number;
  onFormatChange: (f: OutputFormat) => void;
  onQualityChange: (q: number) => void;
  disabled?: boolean;
}

export function ConversionSettings({
  format,
  quality,
  onFormatChange,
  onQualityChange,
  disabled,
}: Props) {
  return (
    <div className="flex items-center gap-4 bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 text-sm">
      <div className="flex items-center gap-2">
        <Settings2 className="w-4 h-4 text-gray-400" />
        <span className="text-gray-400 hidden sm:inline">Settings:</span>
      </div>

      {/* Format Selector */}
      <div className="flex flex-col">
        <label className="text-[10px] text-gray-500 font-semibold uppercase">
          Format
        </label>
        <select
          value={format}
          onChange={(e) => onFormatChange(e.target.value as OutputFormat)}
          disabled={disabled}
          className="bg-gray-800 text-gray-200 border border-gray-600 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="JPEG">JPEG</option>
          <option value="PNG">PNG</option>
          <option value="WEBP">WEBP</option>
          <option value="GIF">GIF</option>
        </select>
      </div>

      {/* Quality Slider */}
      <div className="flex flex-col w-24 sm:w-32">
        <div className="flex justify-between">
          <label className="text-[10px] text-gray-500 font-semibold uppercase">
            Quality
          </label>
          <span className="text-[10px] text-blue-400">{quality}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={quality}
          onChange={(e) => onQualityChange(Number(e.target.value))}
          disabled={disabled}
          className="h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-1"
        />
      </div>
    </div>
  );
}
