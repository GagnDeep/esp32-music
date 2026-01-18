import { HandpanDashboard } from "@/components/handpan/dashboard";
import { HydrateClient } from "@/trpc/server";

export default async function Home() {
  return (
    <HydrateClient>
      <main>
        <HandpanDashboard />
      </main>
    </HydrateClient>
  );
}
