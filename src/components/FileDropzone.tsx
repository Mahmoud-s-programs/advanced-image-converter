import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { cn } from "../lib/utils";

export function FileDropzone() {
  const addToQueue = useAppStore((state) => state.addToQueue);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      addToQueue(acceptedFiles);
    },
    [addToQueue]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [
        ".jpeg",
        ".jpg",
        ".png",
        ".webp",
        ".gif",
        ".bmp",
        ".tiff",
        ".svg",
      ],
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors duration-200 ease-in-out",
        isDragActive
          ? "border-blue-500 bg-blue-500/10"
          : "border-gray-600 hover:border-gray-500 hover:bg-gray-800/50"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4">
        <div className="p-4 bg-gray-800 rounded-full">
          <UploadCloud className="w-8 h-8 text-blue-400" />
        </div>
        <div>
          <p className="text-lg font-medium text-gray-200">
            {isDragActive ? "Drop files here" : "Click or drag images here"}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Supports JPG, PNG, WEBP, GIF, BMP, TIFF
          </p>
        </div>
      </div>
    </div>
  );
}
