"use client";

import { useEffect, useState } from "react";

export default function ApiShortPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_APISHORT_API_KEY;
    if (!apiKey) {
      setError("API Key NEXT_PUBLIC_APISHORT_API_KEY belum terbaca.");
      setLoading(false);
      return;
    }

    fetch("https://apishort.com/v1/shortmax/api/v1/category/1", {
      headers: {
        "X-API-Key": apiKey,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">APIShort — ShortMax</h1>
      <p className="text-sm text-gray-400 mb-6">
        Halaman uji koneksi API dari apishort.com
      </p>

      {loading && <p className="text-sm text-gray-300">Memuat data...</p>}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4">
          Gagal mengambil data: <strong>{error}</strong>
        </div>
      )}

      {data && (
        <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[70vh]">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}
