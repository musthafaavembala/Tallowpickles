import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  storage,
  isFirebaseConfigured,
  isFirebaseStorageConfigured,
} from '../lib/firebase';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  if (!file.type.startsWith('image/')) {
    return `"${file.name}" is not a valid image file.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB image limit.`;
  }
  return null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a single image to Firebase Storage (when configured) or reads it
 * in-memory for the Demo Preview session.
 */
export async function uploadProductImage(file, folder = 'products') {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!isFirebaseConfigured) {
    return readFileAsDataUrl(file);
  }
  if (!isFirebaseStorageConfigured || !storage) {
    throw new Error(
      'Firebase Storage is not configured. Set VITE_FIREBASE_STORAGE_BUCKET before uploading product images.'
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const storageRef = ref(storage, storagePath);
  const snapshot = await uploadBytes(storageRef, file, {
    contentType: file.type,
  });
  return getDownloadURL(snapshot.ref);
}

export async function deleteStorageImage(imageUrl) {
  if (!imageUrl) return;
  if (!imageUrl.startsWith('https://firebasestorage.googleapis.com')) return;
  if (!isFirebaseStorageConfigured || !storage) {
    throw new Error(
      'Firebase Storage is not configured. Set VITE_FIREBASE_STORAGE_BUCKET to manage this image.'
    );
  }
  const imageRef = ref(storage, imageUrl);
  await deleteObject(imageRef);
}
