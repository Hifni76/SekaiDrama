"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

const ADDON_BASE = "https://indosub-nuvio-plugin.vercel.app/stremio";
const PROXY_BASE = "https://dramaqu-proxy1.hifnigb11.workers.dev";

interface StreamItem {
  name: string;
  description: string;
  playUrl: string;
  rawUrl: string;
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
  const [copied, setCopied] = useState(false);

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
            playUrl: `${PROXY_BASE}/?${params.toString()}`,
            rawUrl: stream.url,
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
