/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Surah, Reciter } from '../types';

const CACHE_NAME = 'quran-audio-offline';

export interface DownloadedSurah {
  surahId: number;
  reciterId: string;
  downloadedAt: number;
  sizeMB: string;
}

/**
 * Downloads a Surah MP3 file to the browser's Cache API for offline listening.
 */
export async function downloadSurahAudio(
  surah: Surah,
  reciter: Reciter,
  onProgress: (percent: number) => void
): Promise<boolean> {
  const paddedNo = String(surah.id).padStart(3, '0');
  const fileUrl = `${reciter.serverUrl}${paddedNo}.mp3`;

  try {
    const cache = await caches.open(CACHE_NAME);
    
    // Simulate progress feedback since fetch without stream reader can be fast,
    // but reading the response stream gives us exact progress.
    onProgress(10);
    const response = await fetch(fileUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to download audio file: ${response.statusText}`);
    }

    const contentLength = response.headers.get('content-length');
    const totalBytes = contentLength ? parseInt(contentLength, 15) : 0;
    
    // If we have content length, read chunk by chunk to calculate verified progress
    let receivedBytes = 0;
    const reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];

    if (reader && totalBytes > 0) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          receivedBytes += value.length;
          const percent = Math.min(10, Math.floor((receivedBytes / totalBytes) * 90));
          // add 10 to leave 95-100 for storage step
          onProgress(10 + percent);
        }
      }
    } else {
      // Fallback if reader not available
      onProgress(50);
    }

    // Modern browsers cache saves direct responses
    const blob = new Blob(chunks, { type: 'audio/mp3' });
    const sizeInMB = (blob.size / (1024 * 1024)).toFixed(1);
    const cleanResponse = new Response(blob, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'audio/mp3',
        'Content-Length': blob.size.toString(),
      },
    });

    await cache.put(fileUrl, cleanResponse);
    onProgress(100);

    // Update list of offline downloads metadata in LocalStorage
    const list = getDownloadedSurahs();
    const updated = list.filter(
      (item) => !(item.surahId === surah.id && item.reciterId === reciter.id)
    );
    updated.push({
      surahId: surah.id,
      reciterId: reciter.id,
      downloadedAt: Date.now(),
      sizeMB: sizeInMB,
    });
    localStorage.setItem('quran_m_downloads', JSON.stringify(updated));

    return true;
  } catch (err) {
    console.error('Error downloading surah audio:', err);
    return false;
  }
}

/**
 * Checks if a specific Surah MP3 is cached offline.
 */
export async function isSurahOffline(surahId: number, reciterId: string, reciterServerUrl: string): Promise<boolean> {
  const paddedNo = String(surahId).padStart(3, '0');
  const fileUrl = `${reciterServerUrl}${paddedNo}.mp3`;
  
  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(fileUrl);
    return !!match;
  } catch {
    return false;
  }
}

/**
 * Returns list of downloaded surahs metadata.
 */
export function getDownloadedSurahs(): DownloadedSurah[] {
  const saved = localStorage.getItem('quran_m_downloads');
  return saved ? JSON.parse(saved) : [];
}

/**
 * Deletes a downloaded Surah MP3 from browser Cache.
 */
export async function deleteDownloadedSurah(surahId: number, reciter: Reciter): Promise<boolean> {
  const paddedNo = String(surahId).padStart(3, '0');
  const fileUrl = `${reciter.serverUrl}${paddedNo}.mp3`;
  
  try {
    const cache = await caches.open(CACHE_NAME);
    const deleted = await cache.delete(fileUrl);
    
    if (deleted) {
      const list = getDownloadedSurahs();
      const updated = list.filter(
        (item) => !(item.surahId === surahId && item.reciterId === reciter.id)
      );
      localStorage.setItem('quran_m_downloads', JSON.stringify(updated));
    }
    return deleted;
  } catch (err) {
    console.error('Error deleting downloaded surah:', err);
    return false;
  }
}
