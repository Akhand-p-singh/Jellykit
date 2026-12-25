"use client";
import { useEffect, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, inputCls } from "@/components/ui";
import type { Loaded } from "@/lib/image";

export default function Base64() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [data, setData] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const r = new FileReader();
    r.onload = () => setData(String(r.result));
    r.readAsDataURL(img.file);
    return () => r.abort();
  }, [img]);

  function copy(text: string, which: string) {
    navigator.clipboard.writeText(text).then(() => setCopied(which)).catch(() => {});
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <textarea readOnly rows={8} className={`${inputCls} font-mono text-xs`}
        value={data.length > 3000 ? `${data.slice(0, 3000)}…` : data} />
      <p className="text-xs text-zinc-500">{data.length.toLocaleString()} characters. The box shows only the beginning, but Copy takes all of it.</p>
      <Button className="w-full" disabled={!data} onClick={() => copy(data, "url")}>
        {copied === "url" ? "Copied" : "Copy data URL"}
      </Button>
      <Button variant="ghost" className="w-full" disabled={!data} onClick={() => copy(data.slice(data.indexOf(",") + 1), "raw")}>
        {copied === "raw" ? "Copied" : "Copy Base64 only"}
      </Button>
    </Workspace>
  );
}
