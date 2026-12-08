import { addDoc, collection } from "firebase/firestore";
import { db, isPlaceholderFirebase } from "./firebase";

export type MediaKind = "images" | "videos";

/**
 * Photos are compressed in the browser and stored inside Firestore documents,
 * then served back through /api/media/<id>. This keeps uploads working without
 * Firebase Storage (which requires the paid Blaze plan) and without Cloudinary.
 *
 * Firestore caps a document at 1 MiB, so the JPEG is squeezed well below that.
 */
const MAX_STORED_BYTES = 320 * 1024;
const MAX_DIMENSION = 1600;

function cloudinary() {
  return {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
  };
}

function newError(message: string) {
  return new Error(message);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(newError("That file could not be read as an image. Try a JPG or PNG."));
    };
    image.src = url;
  });
}

function readAsBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(newError("Could not read that image. Please try again."));
    reader.readAsDataURL(blob);
  });
}

/** Resizes and re-encodes the photo until it is small enough to store. */
async function compressToJpeg(file: File): Promise<string> {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw newError("This browser cannot resize images.");

  let maxDimension = MAX_DIMENSION;
  let quality = 0.72;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    canvas.width = width;
    canvas.height = height;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/jpeg", quality)
    );
    if (!blob) throw newError("Could not prepare that image. Please try another one.");
    if (blob.size <= MAX_STORED_BYTES) return readAsBase64(blob);

    if (quality > 0.45) {
      quality -= 0.1;
    } else {
      maxDimension = Math.round(maxDimension * 0.8);
      quality = 0.6;
    }
  }

  throw newError("That photo is too large to store. Try a smaller one.");
}

async function storeInFirestore(file: File, onProgress?: (percent: number) => void): Promise<string> {
  if (isPlaceholderFirebase) throw newError("Local preview cannot store photos here.");
  const data = await compressToJpeg(file);
  if (onProgress) onProgress(60);
  const ref = await addDoc(collection(db, "media"), {
    data,
    type: "image/jpeg",
    createdAt: Date.now(),
  });
  if (onProgress) onProgress(100);
  return "/api/media/" + ref.id;
}

function uploadToCloudinary(
  kind: MediaKind,
  file: File,
  folder: string,
  cloudName: string,
  uploadPreset: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const resourceType = kind === "videos" ? "video" : "image";

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "djerba-stays/" + folder + "/" + kind);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "https://api.cloudinary.com/v1_1/" + cloudName + "/" + resourceType + "/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress((event.loaded / event.total) * 100);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText).secure_url as string);
        } catch {
          reject(newError("Upload failed. Please try again."));
        }
      } else {
        reject(newError("Upload failed with status " + xhr.status));
      }
    };

    xhr.onerror = () => reject(newError("Upload failed. Check your connection and try again."));
    xhr.send(formData);
  });
}

function uploadToLocalPreview(file: File, onProgress?: (percent: number) => void): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  return fetch("/api/uploads", { method: "POST", body: form }).then(async (response) => {
    const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw newError(data.error || "Upload failed. Please try again.");
    if (onProgress) onProgress(100);
    return data.url;
  });
}

export async function uploadPropertyMedia(
  propertyId: string,
  kind: MediaKind,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const { cloudName, uploadPreset } = cloudinary();

  if (cloudName && uploadPreset) {
    return uploadToCloudinary(kind, file, propertyId, cloudName, uploadPreset, onProgress);
  }

  if (kind === "videos") {
    throw newError(
      "Video uploads need Cloudinary. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local."
    );
  }

  if (isPlaceholderFirebase) {
    return uploadToLocalPreview(file, onProgress);
  }

  return storeInFirestore(file, onProgress);
}

export async function deletePropertyMediaByUrl(url: string): Promise<void> {
  // Removing the URL from the document (already done by the caller) hides the
  // photo from the site. The stored image is left in place so old links and
  // cached pages keep rendering instead of breaking.
  void url;
}
