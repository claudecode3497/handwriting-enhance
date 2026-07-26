import ImageUploader from "@/components/ImageUploader";

export default function Home() {
  return (
    <div className="min-h-full bg-zinc-100">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
            Handwriting Beautifier
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Upload a handwritten image
          </h1>
          <p className="max-w-2xl text-base text-zinc-600">
            Preview your image locally, then send it to the FastAPI backend as
            multipart/form-data.
          </p>
        </header>

        <ImageUploader />
      </main>
    </div>
  );
}
