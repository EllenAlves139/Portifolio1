import { createClient } from "@supabase/supabase-js";
import { storagePut } from "./storage";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn("[Supabase] Credentials not configured, using Manus storage fallback");
}

let supabase: ReturnType<typeof createClient> | null = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (error) {
    console.warn("[Supabase] Failed to initialize client:", error);
  }
}

const BUCKET_NAME = "avelar-photos";

/**
 * Sanitize filename to contain only ASCII characters
 * Removes accents, special characters, and replaces spaces with underscores
 */
function sanitizeFileName(fileName: string): string {
  return fileName
    .normalize('NFD') // Decompose accented characters
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace non-ASCII with underscore
    .replace(/_{2,}/g, '_') // Replace multiple underscores with single
    .toLowerCase();
}

/**
 * Upload a photo to Supabase Storage
 * Falls back to Manus storage if Supabase is not configured or bucket doesn't exist
 * @param fileName - The name of the file to upload
 * @param fileBuffer - The file buffer/bytes
 * @param albumId - The album ID for organizing files
 * @param folderPrefix - Optional custom folder prefix (e.g., 'settings/about' for settings pages)
 * @returns The public URL of the uploaded file
 */
export async function uploadPhotoToSupabase(
  fileName: string,
  fileBuffer: Buffer,
  albumId: number,
  folderPrefix?: string,
  mimeType: string = 'image/jpeg'
): Promise<string> {
  // If Supabase is not configured, use Manus storage
  if (!supabase) {
    console.warn("[Supabase] Not configured, using Manus storage");
    try {
      const sanitizedFolder = folderPrefix ? folderPrefix.split('/').map(part => sanitizeFileName(part)).join('/') : `carousel/${albumId}`;
      const sanitizedFileName = sanitizeFileName(fileName);
      const { url } = await storagePut(
        `${sanitizedFolder}/${Date.now()}-${sanitizedFileName}`,
        fileBuffer,
        mimeType
      );
      return url;
    } catch (error) {
      console.error("[Manus Storage] Upload failed:", error);
      throw error;
    }
  }

  try {
    // Create a unique file path
    const timestamp = Date.now();
    // Sanitize folder prefix if provided (e.g., album-covers/album-cover-name)
    const sanitizedFolder = folderPrefix ? folderPrefix.split('/').map(part => sanitizeFileName(part)).join('/') : `albums/${albumId}`;
    const sanitizedFileName = sanitizeFileName(fileName);
    const filePath = `${sanitizedFolder}/${timestamp}-${sanitizedFileName}`;

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileBuffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      console.warn(`[Supabase] Upload failed (${error.message}), falling back to Manus storage`);
      try {
        const sanitizedFolder = folderPrefix ? folderPrefix.split('/').map(part => sanitizeFileName(part)).join('/') : `carousel/${albumId}`;
        const sanitizedFileName = sanitizeFileName(fileName);
        const { url } = await storagePut(
          `${sanitizedFolder}/${timestamp}-${sanitizedFileName}`,
          fileBuffer,
          mimeType
        );
        return url;
      } catch (fallbackError) {
        console.error("[Manus Storage] Fallback upload failed:", fallbackError);
        throw fallbackError;
      }
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (error) {
    console.warn("[Supabase] Upload error, falling back to Manus storage:", error);
    try {
      const timestamp = Date.now();
      const sanitizedFolder = folderPrefix ? folderPrefix.split('/').map(part => sanitizeFileName(part)).join('/') : `carousel/${albumId}`;
      const sanitizedFileName = sanitizeFileName(fileName);
      const { url } = await storagePut(
        `${sanitizedFolder}/${timestamp}-${sanitizedFileName}`,
        fileBuffer,
        mimeType
      );
      return url;
    } catch (fallbackError) {
      console.error("[Manus Storage] Fallback upload failed:", fallbackError);
      throw fallbackError;
    }
  }
}



/**
 * Delete a photo from Supabase Storage or Manus Storage
 * @param fileUrl - The public URL of the file to delete
 */
export async function deletePhotoFromSupabase(fileUrl: string): Promise<void> {
  // If URL is from Manus storage, skip deletion (handled by Manus)
  if (fileUrl.includes("/manus-storage/")) {
    console.warn("[Storage] Manus storage URL, skipping deletion");
    return;
  }

  if (!supabase) {
    console.warn("[Supabase] Not configured, skipping deletion");
    return;
  }

  try {
    // Extract file path from URL
    const urlParts = fileUrl.split("/storage/v1/object/public/avelar-photos/");
    if (urlParts.length < 2) {
      throw new Error("Invalid file URL");
    }

    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.warn(`[Supabase] Delete failed: ${error.message}`);
    }
  } catch (error) {
    console.warn("[Supabase] Delete error:", error);
  }
}
