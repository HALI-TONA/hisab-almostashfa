import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

// نسخ نص للذاكرة (ينلصق في Excel أو Word).
export async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}

// مشاركة ملف CSV (Excel) أو DOC (Word) مع تطبيقات التلفون.
// على الويب ينزل الملف مباشرة.
export async function shareFile(
  filename: string,
  content: string,
  mimeType: string,
  dialogTitle: string,
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      const doc = (globalThis as any).document;
      if (!doc) return 'المشاركة غير متاحة هنا';
      const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = filename;
      doc.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return null;
    }
    const uri = `${FileSystem.cacheDirectory ?? ''}${filename}`;
    await FileSystem.writeAsStringAsync(uri, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    if (!(await Sharing.isAvailableAsync())) {
      return 'المشاركة غير متاحة على هذا الجهاز';
    }
    await Sharing.shareAsync(uri, { mimeType, dialogTitle });
    return null;
  } catch {
    return 'ما قدرنا نجهز الملف. جرب مرة ثانية.';
  }
}
