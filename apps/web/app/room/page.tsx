"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { RoomGate } from "@/components/room-gate";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

function RoomFromQuery() {
  const slug = useSearchParams().get("slug") ?? "";
  if (!slug) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-12">
          <h1 className="font-serif text-4xl">Join a room</h1>
          <p className="mt-3 text-muted">Open the room link from the host to join.</p>
        </main>
        <SiteFooter />
      </>
    );
  }
  return <RoomGate slug={slug} />;
}

export default function RoomQueryPage() {
  return (
    <Suspense>
      <RoomFromQuery />
    </Suspense>
  );
}
