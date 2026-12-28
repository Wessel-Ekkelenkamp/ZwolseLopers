import { supabase } from './supabase';
import { DB } from './db';

export async function updatePost(postId: string, updates: {
  title: string;
  content: string;
  event_info?: any;
  imagesToDelete?: string[];
  imagesToAdd?: string[];
  firstNewImageOrder?: number;
}) {
  const coreUpdates = [
    supabase.from(DB.TABLES.POSTS).update({ title: updates.title, content: updates.content }).eq('id', postId).select('id'),
    ...(updates.event_info ? [
      supabase.from(DB.TABLES.EVENTS).update({
        event_date: updates.event_info.event_date,
        event_time: updates.event_info.event_time,
        location: updates.event_info.location,
        distance: updates.event_info.distance || null,
      }).eq('id', postId).select('id'),
    ] : []),
  ];

  for (const { data, error } of await Promise.all(coreUpdates)) {
    if (error) throw error;
    // Row level security blocks writes without an error, only zero changed rows.
    if (!data?.length) throw new Error('Post not updated');
  }

  const imageOps = [
    ...(updates.imagesToDelete?.length
      ? [supabase.from(DB.TABLES.POST_IMAGES).delete().in('id', updates.imagesToDelete)]
      : []),
    ...(updates.imagesToAdd?.length
      ? [supabase.from(DB.TABLES.POST_IMAGES).insert(updates.imagesToAdd.map((url, index) => ({
          post_id: postId,
          image_url: url,
          display_order: (updates.firstNewImageOrder ?? 0) + index,
        })))]
      : []),
  ];

  if (imageOps.length) {
    for (const { error } of await Promise.all(imageOps)) {
      if (error) throw error;
    }
  }

  return { success: true };
}

export async function deletePost(postId: string) {
  const { data, error } = await supabase
    .from(DB.TABLES.POSTS)
    .delete()
    .eq('id', postId)
    .select('id');

  if (error) throw error;
  if (!data?.length) throw new Error('Post not deleted');
  return { success: true };
}

// Best-effort cleanup of a post whose event or images could not be saved.
export async function discardPost(postId: string) {
  await supabase.from(DB.TABLES.POST_IMAGES).delete().eq('post_id', postId);
  await supabase.from(DB.TABLES.EVENTS).delete().eq('id', postId);
  const { error } = await supabase.from(DB.TABLES.POSTS).delete().eq('id', postId);
  if (error) console.error('Could not remove incomplete post:', error);
}
