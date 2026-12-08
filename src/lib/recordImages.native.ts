// Photos of her medical papers on Android and iPhone: taken with the camera or picked from the gallery,
// then copied into the app's own folder, so they stay on this phone only. Same functions as recordImages.ts (web).
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import type { PickedImage } from './recordImages';

const folder = () => {
  const d = new Directory(Paths.document, 'records');
  if (!d.exists) d.create({ intermediates: true });
  return d;
};
const fileOf = (id: string) => new File(folder(), `${id}.jpg`);

export const canStoreImages = true;

/** save picked photos (their uris); returns their ids in order */
export async function saveImages(files: PickedImage[]): Promise<string[]> {
  const ids: string[] = [];
  for (const f of files) {
    if (typeof f !== 'string') continue;
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      new File(f).copy(fileOf(id));
      ids.push(id);
    } catch {
      // a photo that can't be copied is skipped
    }
  }
  return ids;
}

export async function imageUrl(id: string): Promise<string | null> {
  const f = fileOf(id);
  return f.exists ? f.uri : null;
}

/** file uris need no letting go (web object urls do) */
export function releaseUrl(_url: string): void {}

export async function deleteImages(ids: string[]): Promise<void> {
  for (const id of ids) {
    try { const f = fileOf(id); if (f.exists) f.delete(); } catch { /* already gone */ }
  }
}

export async function clearImages(): Promise<void> {
  try { const d = new Directory(Paths.document, 'records'); if (d.exists) d.delete(); } catch { /* nothing saved */ }
}

/** open the camera or the photo gallery; resolves with the chosen photos' uris, or [] */
export async function pickImages(camera: boolean): Promise<PickedImage[]> {
  const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return [];
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7, allowsMultipleSelection: !camera, exif: false };
  const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled) return [];
  return res.assets.map(a => a.uri);
}
