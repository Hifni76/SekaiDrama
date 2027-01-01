"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

const ADDON_BASE = "https://indosub-nuvio-plugin.vercel.app/stremio";

interface StreamItem {
  name: string;
  description: string;
  playUrl: string;
  isHls: boolean;
}

interface DramaPlayerProps {
  type?: "movie" | "series";
  id: string;
  season?: number;
  episode?: number;
}

export default function DramaPlayer({
  type = "movie",
  id,
  season = 1,
  episode = 1,
}: DramaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streams, setStreams] = useState<StreamItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    async function fetchStreams() {
      setLoading(true);
      setError("");
      setStreams([]);
      setSelectedIndex(0);

      try {
        const endpoint =
          type === "movie"
            ? `${ADDON_BASE}/stream/movie/${id}.json`
            : `${ADDON_BASE}/stream/series/${id}:${season}:${episode}.json`;

        const res = await fetch(endpoint);
        const data = await res.json();

        if (!data.streams || data.streams.length === 0) {
          setError("Belum ada sumber video tersedia untuk judul ini.");
          return;
        }

        const formatted: StreamItem[] = data.streams.map((stream: any) => {
          const reqHeaders = stream.behaviorHints?.proxyHeaders?.request || {};
          const params = new URLSearchParams({ url: stream.url });
          if (reqHeaders.Referer) params.set("referer", reqHeaders.Referer);
          if (reqHeaders.Origin) params.set("origin", reqHeaders.Origin);

          return {
            name: stream.name || "Server",
            description: stream.description || "",
            playUrl: `/api/proxy?${params.toString()}`,
            isHls: String(stream.url).includes(".m3u8"),
          };
        });

        setStreams(formatted);
      } catch {
        setError("Gagal mengambil daftar server streaming.");
      } finally {
        setLoading(false);
      }
    }

    fetchStreams();
  }, [type, id, season, episode]);

  useEffect(() => {
    const video = videoRef.current;
    const activeStream = streams[selectedIndex];
    if (!video || !activeStream) return;

    let hls: Hls | undefined;

    if (activeStream.isHls) {
      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(activeStream.playUrl);
        hls.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = activeStream.playUrl;
      }
    } else {
      video.src = activeStream.playUrl;
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [streams, selectedIndex]);

  if (loading) {
    return (
      <div className="w-full aspect-video bg-zinc-900 rounded-xl flex items-center justify-center text-zinc-400">
        Mencari server streaming Sub Indo...
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full aspect-video bg-zinc-900 rounded-xl flex items-center justify-center text-red-400 p-4 text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
        <video
          ref={videoRef}
          controls
          playsInline
          className="w-full h-full object-contain"
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm text-zinc-400 font-medium">Pilih Server:</p>
        <div className="flex flex-wrap gap-2">
          {streams.map((stream, index) => (
            <button
              key={index}
              onClick={() => setSelectedIndex(index)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedIndex === index
                  ? "bg-red-600 text-white"
                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              }`}
            >
              {stream.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
