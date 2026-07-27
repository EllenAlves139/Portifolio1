import { trpc } from "@/lib/trpc";

export function useNewsletterSubscribe() {
  return trpc.newsletter.subscribe.useMutation();
}

export function useContactCreate() {
  return trpc.contacts.create.useMutation();
}
