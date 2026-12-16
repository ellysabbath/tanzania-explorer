/**
 * Read a File as base64 data URL.
 * Returns { dataUrl, fileName, fileSize }
 */
export function fileToDataUrl(file: File): Promise<{
  dataUrl: string;
  fileName: string;
  fileSize: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        dataUrl: reader.result as string,
        fileName: file.name,
        fileSize: file.size,
      });
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

/** Format bytes → human readable */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/** Limit size for localStorage safety */
export const MAX_IMAGE_MB = 2;
export const MAX_DOC_MB = 5;

export function validateFileSize(file: File, maxMB: number): string | null {
  const max = maxMB * 1024 * 1024;
  if (file.size > max) {
    return `File too large. Max ${maxMB}MB (yours: ${formatBytes(file.size)})`;
  }
  return null;
}