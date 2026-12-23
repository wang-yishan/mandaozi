"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TestEmailPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          subject: subject || "🧪 Test Email dari Mandaozi",
        }),
      });

      const result = await response.json();

      if (result.ok) {
        setStatus("success");
        setMessage(`Email berhasil dikirim ke ${to} (id: ${result.data?.id ?? "-"})`);
      } else {
        setStatus("error");
        setMessage(result.message || "Gagal mengirim email.");
      }
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Test Email</h1>
          <p className="text-gray-600 mb-6">
            Uji coba pengiriman email melalui Resend. Hanya untuk development.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="to" className="block text-sm font-medium text-gray-700">
                Email Tujuan
              </label>
              <Input
                id="to"
                type="email"
                placeholder="contoh@email.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                Subjek
              </label>
              <Input
                id="subject"
                type="text"
                placeholder="🧪 Test Email dari Mandaozi"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              disabled={status === "sending"}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {status === "sending" ? "Mengirim..." : "Kirim Test Email"}
            </Button>
          </form>

          {status !== "idle" && (
            <div
              className={`mt-6 p-4 rounded-lg border ${
                status === "success"
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              {status === "success" ? "✅ " : "❌ "}{message}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-100 text-sm text-gray-500">
            <p>Endpoint: <code>/api/test-email</code> (POST)</p>
            <p>
              Pastikan <code>RESEND_API_KEY</code> dan <code>EMAIL_FROM</code>
              sudah diisi di file <code>.env</code>.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
