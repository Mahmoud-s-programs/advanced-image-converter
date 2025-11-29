import React from "react";
import {
  History,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { cn } from "../lib/utils";

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

export function Sidebar({ isOpen, toggle }: SidebarProps) {
  const { queue, removeFromQueue } = useAppStore();
  const completedJobs = queue.filter((j) => j.status === "done");

  return (
    <motion.div
      initial={{ width: isOpen ? 280 : 0 }}
      animate={{ width: isOpen ? 280 : 0 }}
      className="bg-[#151515] border-r border-gray-800 h-screen flex flex-col relative shrink-0 z-30"
    >
      {/* Toggle Button */}
      <button
        onClick={toggle}
        className="absolute -right-3 top-8 bg-gray-800 text-gray-400 border border-gray-700 rounded-full p-1 hover:text-white hover:bg-blue-600 transition-colors z-50"
      >
        {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      {/* Content Container (Hidden when closed to prevent layout shifts) */}
      <div
        className={cn(
          "flex flex-col h-full overflow-hidden",
          !isOpen && "invisible"
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-2 text-gray-200 font-semibold mb-1">
            <History className="w-5 h-5 text-blue-500" />
            <h2>History</h2>
          </div>
          <p className="text-xs text-gray-500">Recently converted files</p>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {completedJobs.length === 0 ? (
            <div className="text-center py-10 opacity-30">
              <ImageIcon className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">No history yet</p>
            </div>
          ) : (
            completedJobs.map((job) => (
              <div
                key={job.id}
                className="group flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="w-10 h-10 rounded overflow-hidden bg-gray-900 shrink-0">
                  <img
                    src={job.previewUrl}
                    className="w-full h-full object-cover opacity-70"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate">
                    {job.file.name}
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase">
                    {job.targetFormat}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-gray-800 text-[10px] text-gray-600 text-center">
          Files are processed locally.
          <br />
          No data leaves your device.
        </div>
      </div>
    </motion.div>
  );
}
