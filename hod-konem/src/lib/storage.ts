import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";
import { v4 as uuidv4 } from "uuid";

export type UploadProgress = (progress: number) => void;

export async function uploadFile(
  file: File,
  folder: string = "uploads",
  onProgress?: UploadProgress
): Promise<string> {
  const ext = file.name.split(".").pop();
  const fileName = `${folder}/${uuidv4()}.${ext}`;
  const storageRef = ref(storage, fileName);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        onProgress?.(progress);
      },
      (error) => {
        console.error("Upload error:", error);
        reject(error);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
}

export async function uploadImage(
  file: File,
  onProgress?: UploadProgress
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Файл должен быть изображением");
  }
  return uploadFile(file, "images", onProgress);
}

export async function uploadVideo(
  file: File,
  onProgress?: UploadProgress
): Promise<string> {
  if (!file.type.startsWith("video/")) {
    throw new Error("Файл должен быть видео");
  }
  return uploadFile(file, "videos", onProgress);
}

export async function uploadPGN(
  file: File
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
