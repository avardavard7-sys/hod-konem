"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { Upload, Image as ImageIcon, X, Check, Loader } from "lucide-react";
import { uploadImage } from "@/lib/storage";
import toast from "react-hot-toast";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  folder?: string;
}

export default function ImageUpload({ value, onChange, label = "Загрузить изображение", folder = "images" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      const url = await uploadImage(file, (p) => setProgress(p));
      onChange(url);
      toast.success("Изображение загружено!");
    } catch (err) {
      toast.error("Ошибка загрузки");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [onChange, folder]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp"] },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{label}</label>
      )}

      {value ? (
        <div className="relative rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
          <img src={value} alt="Preview" className="w-full h-40 object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button onClick={() => onChange("")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-red-500">
              <X size={14} /> Удалить
            </button>
          </div>
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
            <Check size={12} className="text-white" />
          </div>
        </div>
      ) : (
        <motion.div {...getRootProps()} whileHover={{ scale: 1.01 }}
          className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragActive ? "border-gold-500 bg-gold-50 dark:bg-gold-900/10" : ""}`}
          style={{ borderColor: isDragActive ? "#f59e0b" : "var(--border)", background: isDragActive ? undefined : "var(--bg-secondary)" }}>
          <input {...getInputProps()} />

          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader size={32} className="text-gold-500 animate-spin" />
              <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>Загрузка... {progress}%</p>
              <div className="w-full h-2 rounded-full" style={{ background: "var(--border)" }}>
                <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "rgba(245,158,11,0.1)" }}>
                <Upload size={22} className="text-gold-500" />
              </div>
              <div>
                <p className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>
                  {isDragActive ? "Отпустите файл здесь" : "Перетащите или нажмите"}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>PNG, JPG, WEBP до 10MB</p>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* URL input fallback */}
      <div className="mt-3">
        <input type="url" value={value || ""} onChange={(e) => onChange(e.target.value)}
          placeholder="Или вставьте URL изображения..."
          className="w-full px-4 py-2.5 rounded-xl outline-none text-sm"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
      </div>
    </div>
  );
}
