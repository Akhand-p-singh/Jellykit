"use client";
import { useEffect, useRef, useState } from "react";
import { useObjectUrl } from "@/components/Result";
import { Button, Panel } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/image";

export default function VoiceRecorder() {
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const url = useObjectUrl(clip);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
  }, []);

  async function start() {
    setError(null);
    setClip(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      chunks.current = [];
      r.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setClip(new Blob(chunks.current, { type: r.mimeType || "audio/webm" }));
      };
      r.start();
      rec.current = r;
      setSeconds(0);
      setRecording(true);
      timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Couldn't use the microphone. Allow microphone access in your browser and try again.");
    }
  }

  function stop() {
    rec.current?.stop();
    if (timer.current) clearInterval(timer.current);
    setRecording(false);
  }

  function download() {
    if (!clip) return;
    const type = clip.type;
    const e = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
    downloadBlob(clip, `recording.${e}`);
  }

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <Panel className="mx-auto max-w-xl space-y-5 text-center">
      <div className="text-6xl">{recording ? "🔴" : "🎙️"}</div>
      <p className="font-mono text-3xl font-semibold">{clock}</p>
      {recording
        ? <Button className="w-full" onClick={stop}>⏹ Stop recording</Button>
        : <Button className="w-full" onClick={start}>{clip ? "Record again" : "⏺ Start recording"}</Button>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {clip && url && (
        <div className="space-y-3 rounded-xl bg-violet-50 p-4 dark:bg-violet-950/40">
          <audio src={url} controls className="w-full" />
          <p className="text-sm text-zinc-500">{formatBytes(clip.size)}</p>
          <Button className="w-full" onClick={download}>⬇ Download</Button>
          <p className="text-xs text-zinc-500">Need an MP3? Open the downloaded file in Audio Converter.</p>
        </div>
      )}
      <p className="text-xs text-zinc-500">The recording stays on your device. Nothing is uploaded.</p>
    </Panel>
  );
}
