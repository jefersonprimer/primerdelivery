"use server";

import { cloudinary } from "@/lib/cloudinary";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function uploadImageAction(formData: FormData) {
  const file = formData.get("file") as File | null;
  const folder = (formData.get("folder") as string) || "primerdelivery/products";

  if (!file || file.size === 0) {
    return { error: "Nenhum arquivo enviado" };
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return { error: "Formato não suportado. Use JPG, PNG, WEBP ou GIF." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { error: "A imagem deve ter no máximo 5MB." };
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return { error: "Cloudinary não configurado no servidor." };
  }

  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder },
        (error, uploadResult) => {
          if (error || !uploadResult?.secure_url) {
            reject(error ?? new Error("Upload failed"));
            return;
          }
          resolve({ secure_url: uploadResult.secure_url });
        }
      );
      stream.end(buffer);
    });

    return { success: true, url: result.secure_url };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return { error: "Erro ao enviar imagem para o Cloudinary" };
  }
}
