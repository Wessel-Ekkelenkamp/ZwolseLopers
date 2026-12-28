"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { X, Save, Trash2, Calendar, Clock, MapPin, Ruler, ImageIcon, Plus } from 'lucide-react';
import { updatePost, deletePost } from '@/lib/posts';
import { useRouter } from 'next/navigation';
import MediaLibrary from '../admin/MediaLibrary';
import RichTextEditor from '../admin/RTEinputfield';

export default function EditPostModal({ post, onClose }: { post: any; onClose: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content || '');

  // Event-specific state
  const [eventDate, setEventDate] = useState(post.event?.event_date || '');
  const [eventTime, setEventTime] = useState(post.event?.event_time || '');
  const [location, setLocation] = useState(post.event?.location || '');
  const [distance, setDistance] = useState(post.event?.distance || '');

  // Image state
  const [currentImages, setCurrentImages] = useState(post.post_images || []);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [imagesToAdd, setImagesToAdd] = useState<string[]>([]);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Titel en beschrijving zijn verplicht.");
      return;
    }
    if (post.type === 'event' && (!eventDate || !eventTime || !location.trim())) {
      alert("Datum, tijdstip en locatie zijn verplicht voor een event.");
      return;
    }

    setLoading(true);
    try {
      await updatePost(post.id, {
        title,
        content,
        event_info: post.type === 'event' ? {
          event_date: eventDate,
          event_time: eventTime,
          location,
          distance: distance ? parseFloat(distance.toString()) : null,
        } : null,
        imagesToDelete,
        imagesToAdd,
        firstNewImageOrder: Math.max(-1, ...currentImages.map((img: { display_order?: number | null }) => img.display_order ?? -1)) + 1,
      });
      router.refresh();
      onClose();
    } catch {
      alert("Fout bij opslaan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Weet je zeker dat je dit bericht wilt verwijderen?")) return;
    try {
      await deletePost(post.id);
      router.push('/');
    } catch {
      alert("Fout bij verwijderen");
    }
  };

  const toggleImageForDeletion = (imageRecord: any) => {
    setImagesToDelete(prev =>
      prev.includes(imageRecord.id)
        ? prev.filter(id => id !== imageRecord.id)
        : [...prev, imageRecord.id]
    );
  };

  const handleMediaSelect = (url: string) => {
    setImagesToAdd(prev =>
      prev.includes(url) ? prev.filter(u => u !== url) : [...prev, url]
    );
  };

  const labelStyle = "block text-sm font-black text-slate-700 uppercase tracking-wide mb-1.5 ml-1";
  const inputStyle = "w-full p-3 bg-white border-2 border-slate-100 rounded-2xl focus:border-orange-400 focus:ring-0 outline-none transition text-slate-900 font-medium placeholder:text-slate-300";

  return (
    <>
      <div className="scheme-light fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
        <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">

          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Bewerk Bericht</h2>
              <p className="text-slate-500 text-sm font-bold">Wijzig de details van je {post.type === 'event' ? 'event' : 'post'}</p>
            </div>
            <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-2xl transition text-slate-400">
              <X size={24} />
            </button>
          </div>

          <div className="p-8 overflow-y-auto space-y-6">

            <div className="space-y-4">
              <div>
                <label className={labelStyle}>Titel</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="Titel van het bericht" className={inputStyle} />
              </div>
              <div>
                <label className={labelStyle}>Beschrijving</label>
                <RichTextEditor content={content} onChange={setContent} />
              </div>
            </div>

            {/* Image management */}
            <div className="pt-6 border-t border-slate-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-orange-500 uppercase tracking-widest">Afbeeldingen</h3>
                <button onClick={() => setIsMediaLibraryOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-black text-orange-500 hover:bg-orange-50 px-3 py-1.5 rounded-xl transition">
                  <Plus size={14} /> Toevoegen
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {currentImages.map((img: any) => {
                  const isMarked = imagesToDelete.includes(img.id);
                  return (
                    <div key={img.id} className="relative group rounded-2xl overflow-hidden border-2 border-slate-100 aspect-square">
                      <Image src={img.image_url} alt="" fill sizes="(min-width: 640px) 25vw, 33vw" className={`object-cover transition-all ${isMarked ? 'opacity-30' : ''}`} />
                      <button onClick={() => toggleImageForDeletion(img)}
                        className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity ${isMarked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        {isMarked ? <span className="text-white text-xs font-bold">Herstellen</span> : <Trash2 size={24} className="text-red-400" />}
                      </button>
                      {isMarked && <div className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><Trash2 size={12} /></div>}
                    </div>
                  );
                })}
                {imagesToAdd.map((url) => (
                  <div key={url} className="relative group rounded-2xl overflow-hidden border-2 border-green-400 aspect-square">
                    <Image src={url} alt="" fill sizes="(min-width: 640px) 25vw, 33vw" className="object-cover" />
                    <button onClick={() => handleMediaSelect(url)}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={24} className="text-white" />
                    </button>
                    <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full"><Plus size={12} /></div>
                  </div>
                ))}
                {currentImages.length === 0 && imagesToAdd.length === 0 && (
                  <div className="col-span-full text-center py-6 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                    <ImageIcon size={32} className="mx-auto mb-2" />
                    <p className="text-sm font-bold">Geen afbeeldingen</p>
                  </div>
                )}
              </div>
            </div>

            {/* Event details (only if type is event) */}
            {post.type === 'event' && (
              <div className="pt-6 border-t border-slate-50">
                <h3 className="text-xs font-black text-orange-500 uppercase tracking-widest mb-4">Event Informatie</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelStyle}>Datum</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={`${inputStyle} pl-12`} />
                    </div>
                  </div>
                  <div>
                    <label className={labelStyle}>Tijdstip</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} className={`${inputStyle} pl-12`} />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelStyle}>Locatie</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="bijv. Centrum Zwolle" className={`${inputStyle} pl-12`} />
                    </div>
                  </div>
                  <div>
                    <label className={labelStyle}>Afstand (km) <span className="font-normal text-slate-400 normal-case">optioneel</span></label>
                    <div className="relative">
                      <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="number" step="0.1" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder="bijv. 10" className={`${inputStyle} pl-12`} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button onClick={handleDelete}
              className="flex items-center gap-2 text-red-600 font-black text-sm hover:bg-red-50 px-6 py-3 rounded-2xl transition w-full sm:w-auto justify-center">
              <Trash2 size={18} /> Verwijderen
            </button>
            <div className="flex gap-3 w-full sm:w-auto">
              <button onClick={onClose} className="flex-1 sm:flex-none px-6 py-3 font-black text-slate-500 hover:text-slate-700 transition">
                Annuleren
              </button>
              <button onClick={handleSave} disabled={loading}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-10 py-3 rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-slate-800 transition disabled:opacity-50">
                <Save size={18} /> {loading ? "Opslaan..." : "Opslaan"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <MediaLibrary
        isOpen={isMediaLibraryOpen}
        onCloseAction={() => setIsMediaLibraryOpen(false)}
        onSelectAction={handleMediaSelect}
        selectedUrls={imagesToAdd}
      />
    </>
  );
}
