import { trpc } from "@/lib/trpc";

export function useCategories() {
  return trpc.categories.list.useQuery();
}
