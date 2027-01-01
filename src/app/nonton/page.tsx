import DramaPlayer from "@/components/DramaPlayer";

export default function NontonPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Tes Player IndoSub Nuvio</h1>
          <p className="text-sm text-zinc-400">
            Streaming Sub Indo langsung dari API indosub-nuvio-plugin
          </p>
        </div>

        {/* Contoh film Interstellar (IMDb ID: tt0816692) */}
        <DramaPlayer type="movie" id="tt0816692" />
      </div>
    </main>
  );
}
