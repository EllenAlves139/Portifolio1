import { trpc } from "@/lib/trpc";

export function useTestimonials() {
  return trpc.testimonials.list.useQuery();
}
