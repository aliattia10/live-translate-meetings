import { RoomGate } from "@/components/room-gate";

export function generateStaticParams() {
  return [{ slug: "preview" }];
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RoomGate slug={slug} />;
}
