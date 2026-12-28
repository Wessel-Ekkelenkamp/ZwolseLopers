"use client";

import React, { useState } from 'react';
import { Edit3 } from 'lucide-react';
import EditPostModal from '../post/EditPost';

export default function AdminActions({ post }: { post: any }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  return (
    <>
      <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
          <span className="text-orange-800 dark:text-orange-200 font-bold text-sm uppercase tracking-wider">Admin Paneel</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-200 rounded-xl text-sm font-bold hover:bg-orange-100 dark:hover:bg-orange-950 transition shadow-sm"
          >
            <Edit3 size={16} />
            Bewerken
          </button>
        </div>
      </div>

      {isEditModalOpen && (
        <EditPostModal
          post={post}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </>
  );
}
