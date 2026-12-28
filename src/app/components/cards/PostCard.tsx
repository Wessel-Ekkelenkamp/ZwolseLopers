"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import ImageCarousel from "./ImageCarousel";
import { PostCardProps } from "../../types/PostCardProps";
import { Calendar, Clock, MapPin, Ruler } from "lucide-react";

// Fixed time zone, so the server and every visitor render the same date.
const TIME_ZONE = "Europe/Amsterdam";

function formatEventDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  });
}

export default function PostCard({ post, clickable = false }: PostCardProps) {
  const firstImage = post.images?.[0]?.image_url ?? null;
  const displayDate = new Date(post.created_at).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  });

  const cardContent = (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 border-l-4 border-l-orange-400 dark:border-l-orange-400 overflow-hidden mb-5 hover:shadow-md transition-shadow">
      <div className="flex min-h-[160px]">

        {/* Left: image thumbnail (only on clickable/list view when image exists) */}
        {clickable && firstImage && (
          <div className="w-28 sm:w-44 md:w-56 flex-shrink-0 bg-gray-100 dark:bg-slate-800 relative overflow-hidden">
            <Image
              src={firstImage}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 224px, (min-width: 640px) 176px, 112px"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {/* Right: content */}
        <div className="flex-1 p-4 sm:p-6 flex flex-col gap-3 min-w-0">
          {/* Title + date */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
            <h2 className={`text-lg font-bold text-gray-900 dark:text-slate-100 leading-snug min-w-0 max-w-full break-words ${clickable ? "group-hover:text-[#2454a3] dark:group-hover:text-blue-300 transition-colors" : ""}`}>
              {post.title}
            </h2>
            <span className="text-xs font-bold text-orange-500 whitespace-nowrap flex-shrink-0 pt-0.5">
              {displayDate}
            </span>
          </div>

          {/* HTML content preview (pages pass it through sanitizePostPreview first) */}
          {post.content && (
            <div className="relative overflow-hidden" style={{ maxHeight: '9rem' }}>
              <div
                className="prose prose-sm max-w-none text-gray-500 dark:text-slate-400 [&_*]:text-gray-500 dark:[&_*]:text-slate-400"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-slate-900 to-transparent pointer-events-none" />
            </div>
          )}

          {/* Event detail row */}
          {post.event && (
            <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-slate-400 mt-auto pt-2 border-t border-gray-50 dark:border-slate-800">
              <span className="flex items-center gap-1">
                <Calendar size={12} className="text-orange-400" />
                {formatEventDate(post.event.event_date)}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-orange-400" />
                {post.event.event_time?.slice(0, 5)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={12} className="text-orange-400" />
                {post.event.location}
              </span>
              {post.event.distance && (
                <span className="flex items-center gap-1">
                  <Ruler size={12} className="text-orange-400" />
                  {post.event.distance} km
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full carousel below — detail page only */}
      {!clickable && post.images && post.images.length > 0 && (
        <div className="px-5 pb-5">
          <ImageCarousel images={post.images.map((i) => i.image_url)} />
        </div>
      )}
    </div>
  );

  if (clickable) {
    return (
      <Link href={`/post/${post.id}`} className="group block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
