"use client";

import { useEffect, useTransition } from "react";
import { Button } from "@/components/Button";
import Message from "@/components/Message";

export default function PageDidntLoad({ error, retry }: { error: unknown; retry: () => void }) {
  const [trying, startTrying] = useTransition();
  useEffect(() => console.error("[page] It didn't load:", error), [error]);
  return (
    <Message framed title="This page didn’t load">
      <p className="mt-2 mb-7 text-lg text-ash">Please try again in a moment.</p>
      <Button aria-disabled={trying} onClick={() => startTrying(retry)}>
        {trying ? "Trying…" : "Try again"}
      </Button>
    </Message>
  );
}
