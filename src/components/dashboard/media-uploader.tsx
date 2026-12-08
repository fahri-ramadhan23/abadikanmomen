"use client";

import * as React from "react";
import Image from "next/image";
import { Upload, X, Loader2, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface SingleImageUploaderProps {
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  aspectClass?: string;
}

export function SingleImageUploader({
  label,
  value,
  onChange,
  aspectClass = "aspect-[4/5] w-36",
}: SingleImageUploaderProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "image");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error ?? "Gagal mengunggah gambar.");
      }

      onChange(json.url);
      toast({
        title: "Foto berhasil diunggah",
        description: "Otomatis dikompresi ke format WebP.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Unggahan belum berhasil",
        description:
          err instanceof Error ? err.message : "Periksa ukuran dan tipe foto.",
        variant: "error",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-charcoal/90">{label}</p>
      <div className="flex items-center gap-4">
        <div
          className={`relative overflow-hidden rounded-2xl border border-gold/30 bg-sand/50 ${aspectClass}`}
        >
          {value ? (
            <>
              <Image
                src={value}
                alt={label}
                fill
                sizes="160px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(null)}
                aria-label={`Hapus ${label}`}
                className="absolute right-1.5 top-1.5 rounded-full bg-charcoal/75 p-1 text-ivory hover:bg-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-3 text-center text-xs text-charcoal/50">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-gold" />
              ) : (
                <span>Belum ada foto</span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {value ? "Ganti Foto" : "Unggah Foto"}
          </Button>
          <p className="text-xs text-charcoal/55">
            JPG, PNG, atau WebP (maks. 5 MB)
          </p>
        </div>
      </div>
    </div>
  );
}

interface AudioUploaderProps {
  onUploaded: (url: string) => void;
}

export function AudioUploader({ onUploaded }: AudioUploaderProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "audio");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error ?? "Gagal mengunggah audio.");
      }

      onUploaded(json.url);
      toast({
        title: "Musik latar berhasil diunggah",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Gagal mengunggah musik",
        description:
          err instanceof Error ? err.message : "Maksimal berkas MP3 4 MB.",
        variant: "error",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        isLoading={uploading}
        onClick={() => inputRef.current?.click()}
      >
        <Music className="h-3.5 w-3.5" aria-hidden="true" />
        Unggah MP3 Sendiri (Maks. 4 MB)
      </Button>
    </div>
  );
}
