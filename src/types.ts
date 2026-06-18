/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Surah {
  id: number;
  name: string;
  englishName: string;
  versesCount: number;
  type: 'Mecca' | 'Medina';
  typeAr: 'مكة' | 'المدينة';
}

export interface Reciter {
  id: string;
  name: string;
  serverUrl: string;
  description: string;
  avatarColor: string; // Dynamic rich gradients for each reciter instead of broken external images
}

export interface PlaylistItem {
  surah: Surah;
  reciter: Reciter;
}

export interface SavedFavorite {
  surahId: number;
  reciterId: string;
}

export interface DailyVerse {
  text: string;
  translation: string;
  reference: string;
}
