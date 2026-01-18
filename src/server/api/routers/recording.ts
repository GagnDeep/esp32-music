import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

// Mock database in memory
interface Recording {
  id: string;
  name: string;
  events: Array<{ note: number; velocity: number; timestamp: number }>;
  createdAt: Date;
}

const recordings: Recording[] = [];

export const recordingRouter = createTRPCRouter({
  save: publicProcedure
    .input(
      z.object({
        name: z.string(),
        events: z.array(
          z.object({
            note: z.number(),
            velocity: z.number(),
            timestamp: z.number(),
          }),
        ),
      }),
    )
    .mutation(async ({ input }) => {
      const newRecording: Recording = {
        id: Math.random().toString(36).substring(7),
        name: input.name,
        events: input.events,
        createdAt: new Date(),
      };
      recordings.push(newRecording);
      return newRecording;
    }),

  getAll: publicProcedure.query(async () => {
    return recordings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }),
});
