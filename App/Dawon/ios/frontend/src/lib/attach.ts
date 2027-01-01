// 사진·파일 고르기와 올리기, 받은 파일 열기 — 사진 전체를 읽는 권한은 묻지 않고 고른 것만 받습니다.
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { inTurn } from './modalGate';

export type Attach = { uri: string; name: string; mime: string; size: number; image: boolean };
export const MAX_FILES = 10;
export const MAX_MB = 20;
const DOCS = ['image/*', 'application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/x-hwp', 'application/haansofthwp', 'application/vnd.hancom.hwp', 'application/vnd.hancom.hwpx', 'application/octet-stream'];
export const sizeText = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);

/** 아이폰 사진(HEIC)은 고를 때 JPG 로 바뀌어 오므로 이름도 맞춤 */
const fromPhoto = (a: ImagePicker.ImagePickerAsset, i: number): Attach => ({
  uri: a.uri, name: `${(a.fileName ?? `photo_${i + 1}`).replace(/\.[^.]*$/, '')}.${a.mimeType === 'image/png' ? 'png' : 'jpg'}`, mime: a.mimeType ?? 'image/jpeg', size: a.fileSize ?? 0, image: true,
});
export async function pickPhotos(limit: number): Promise<Attach[]> {
  const r = await inTurn(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: limit > 1, selectionLimit: limit, quality: 0.8, preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible }));
  return r.canceled ? [] : r.assets.slice(0, limit).map(fromPhoto);
}
/** 사진 찍기 — 누를 때만 카메라 권한을 물음. 거절하면 null */
export async function takePhoto(): Promise<Attach[] | null> {
  if (!(await ImagePicker.requestCameraPermissionsAsync()).granted) return null;
  const r = await inTurn(() => ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 }));
  return r.canceled ? [] : r.assets.map(fromPhoto);
}
export async function pickDocs(one?: { types: string[] }): Promise<Attach[]> {
  const r = await inTurn(() => DocumentPicker.getDocumentAsync({ type: one?.types ?? DOCS, multiple: !one, copyToCacheDirectory: true }));
  return r.canceled ? [] : r.assets.map((a) => ({ uri: a.uri, name: a.name, mime: a.mimeType ?? 'application/octet-stream', size: a.size ?? 0, image: Boolean(a.mimeType?.startsWith('image/')) }));
}
/** 더할 수 없는 이유 (없으면 null) */
export function attachError(now: Attach[], more: Attach[]): string | null {
  const big = more.find((f) => f.size > MAX_MB * 1024 * 1024);
  if (big) return `'${big.name}' 파일은 ${MAX_MB}MB를 넘습니다`;
  return now.length + more.length > MAX_FILES ? `파일은 한 번에 ${MAX_FILES}개까지 올릴 수 있습니다` : null;
}
export async function toForm(fields: Record<string, string>, files: Attach[], key = 'files'): Promise<FormData> {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  for (const f of files) {
    if (Platform.OS === 'web') form.append(key, await (await fetch(f.uri)).blob(), f.name);
    else form.append(key, { uri: f.uri, name: f.name, type: f.mime } as unknown as Blob);
  }
  return form;
}

/** 문서 열기 — 임시 폴더에 받아 iOS 의 보내기·저장 창으로 넘김 ("파일에 저장"이나 다른 앱으로 열기). 지난번에 받은 것은 먼저 지웁니다 */
export async function openDocument(source: { uri: string; headers: Record<string, string> }, name: string): Promise<void> {
  const dir = new Directory(Paths.cache, 'open');
  if (dir.exists) dir.delete();
  dir.create();
  const file = await File.downloadFileAsync(source.uri, new File(dir, name.replace(/[\\/:*?"<>|]/g, '_')), { headers: source.headers });
  await inTurn(() => Sharing.shareAsync(file.uri, { dialogTitle: name }));
}
