"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { beautifyImage } from "@/lib/api";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff";

export default function ImageUploader() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useMemo(() => {
    if (!selectedFile) {
      return null;
    }

    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
      }
    };
  }, [resultUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setResultUrl((previous) => {
      if (previous) {
        URL.revokeObjectURL(previous);
      }
      return null;
    });
    setSelectedFile(file);
  }

  function handleReset() {
    setSelectedFile(null);
    setError(null);
    setResultUrl((previous) => {
      if (previous) {
        URL.revokeObjectURL(previous);
      }
      return null;
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedFile) {
      setError("Choose an image before submitting.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const blob = await beautifyImage(selectedFile);
      const nextResultUrl = URL.createObjectURL(blob);

      setResultUrl((previous) => {
        if (previous) {
          URL.revokeObjectURL(previous);
        }
        return nextResultUrl;
      });
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while uploading the image.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Upload image</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Select a handwritten image to preview and send to the backend.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700">
            Choose file
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TYPES}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {selectedFile && (
          <p className="mt-4 text-sm text-zinc-700">
            Selected: <span className="font-medium">{selectedFile.name}</span>
          </p>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <PreviewPanel
          title="Preview"
          description="Local preview before upload."
          imageUrl={previewUrl}
          emptyMessage="No image selected yet."
        />
        <PreviewPanel
          title="Result"
          description="Image returned from POST /beautify."
          imageUrl={resultUrl}
          emptyMessage="Submit an image to see the response."
        />
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={!selectedFile || isSubmitting}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {isSubmitting ? "Uploading..." : "Send to backend"}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center rounded-xl border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Reset
        </button>
      </div>
    </form>
  );
}

type PreviewPanelProps = {
  title: string;
  description: string;
  imageUrl: string | null;
  emptyMessage: string;
};

function PreviewPanel({
  title,
  description,
  imageUrl,
  emptyMessage,
}: PreviewPanelProps) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        <p className="mt-1 text-sm text-zinc-600">{description}</p>
      </div>

      <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-4">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`${title} image`}
            className="max-h-80 w-full object-contain"
          />
        ) : (
          <p className="text-sm text-zinc-500">{emptyMessage}</p>
        )}
      </div>
    </section>
  );
}
