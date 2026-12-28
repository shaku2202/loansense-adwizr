"use client";

import { useState } from "react";
import { BookmarkCheck, BookmarkPlus } from "lucide-react";
import { api } from "@/lib/api";
import type { Application } from "@/lib/types";
import { Button } from "./ui";

export default function SaveButton({ application }: Readonly<{ application: Application }>) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  const save = async () => {
    setStatus("saving");
    setError("");
    try {
      await api.saveApplication(application);
      setStatus("saved");
    } catch (failure) {
      setStatus("idle");
      setError((failure as Error).message);
    }
  };

  return (
    <div className="text-right">
      <Button variant="secondary" onClick={save} loading={status === "saving"} disabled={status === "saved"}>
        {status === "saved" ? <BookmarkCheck className="size-4" aria-hidden /> : <BookmarkPlus className="size-4" aria-hidden />}
        {status === "saved" ? "Saved" : "Save to history"}
      </Button>
      {error && <p role="alert" className="mt-1 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
