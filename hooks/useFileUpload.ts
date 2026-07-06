'use client';

import { useState, useCallback } from 'react';
import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
import { storage } from '@/lib/firebase';

interface UseFileUploadReturn {
  uploadFile: (file: File, uid: string) => Promise<string>;
  isUploading: boolean;
  progress: number;
  error: string | null;
}

export function useFileUpload(): UseFileUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File, uid: string): Promise<string> => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      const timestamp = Date.now();
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `uploads/${uid}/${timestamp}_${sanitizedName}`;
      const fileRef = storageRef(storage, filePath);

      return new Promise<string>((resolve, reject) => {
        const uploadTask = uploadBytesResumable(fileRef, file, {
          contentType: file.type,
          customMetadata: {
            originalName: file.name,
            uploadedBy: uid,
            uploadedAt: new Date().toISOString(),
          },
        });

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(Math.round(pct));
          },
          (uploadError) => {
            console.error('Upload error:', uploadError);
            const message = getUploadErrorMessage(uploadError.code);
            setError(message);
            setIsUploading(false);
            setProgress(0);
            reject(new Error(message));
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              setIsUploading(false);
              setProgress(100);
              resolve(downloadURL);
            } catch (urlError) {
              const message = 'Failed to get download URL after upload.';
              setError(message);
              setIsUploading(false);
              reject(new Error(message));
            }
          }
        );
      });
    },
    []
  );

  return { uploadFile, isUploading, progress, error };
}

function getUploadErrorMessage(code: string): string {
  switch (code) {
    case 'storage/unauthorized':
      return 'You do not have permission to upload files. Please sign in.';
    case 'storage/canceled':
      return 'Upload was cancelled.';
    case 'storage/quota-exceeded':
      return 'Storage quota exceeded. Please contact support.';
    case 'storage/invalid-checksum':
      return 'File integrity check failed. Please try uploading again.';
    case 'storage/retry-limit-exceeded':
      return 'Upload failed after multiple retries. Please check your connection.';
    case 'storage/unknown':
    default:
      return 'An unexpected error occurred during upload. Please try again.';
  }
}
