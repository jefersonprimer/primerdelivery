"use client";

import { useRef, useState } from "react";
import { ImageIcon, Link2, Loader2, Upload, X } from "lucide-react";
import { uploadImageAction } from "@/app/actions/upload";

type ImageUploaderProps = {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  folder?: string;
  label?: string;
};

export function ImageUploader({
  value,
  onChange,
  disabled = false,
  folder = "primerdelivery/products",
  label = "Imagem",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const uploadFile = async (file: File) => {
    setError("");
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const result = await uploadImageAction(formData);

    if (result.success && result.url) {
      onChange(result.url);
    } else {
      setError(result.error || "Erro ao enviar imagem");
    }

    setIsUploading(false);
  };

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-bold text-zinc-500 uppercase">
        {label}
      </label>

      {value ? (
        <div className="relative h-32 w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
          <img
            src={value}
            alt="Preview"
            className="h-full w-full object-cover"
          />
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && !isUploading && inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-3 py-4 transition-colors ${
            isDragging
              ? "border-red-500 bg-red-50 dark:bg-red-900/10"
              : "border-zinc-300 hover:border-red-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50"
          } ${disabled || isUploading ? "pointer-events-none opacity-50" : ""}`}
        >
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-red-600" />
          ) : (
            <Upload className="h-6 w-6 text-zinc-400" />
          )}
          <p className="mt-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 text-center">
            {isUploading ? "Enviando..." : "Clique para selecionar ou arraste"}
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={disabled || isUploading}
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
          <Link2 className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setError("");
            onChange(e.target.value);
          }}
          disabled={disabled || isUploading}
          placeholder="Ou cole a URL da imagem"
          className="w-full rounded-lg border border-zinc-300 py-1.5 pl-9 pr-3 text-[11px] focus:outline-none focus:ring-2 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
        />
      </div>

      {!value && (
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Uploads são salvos automaticamente no Cloudinary.</span>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
