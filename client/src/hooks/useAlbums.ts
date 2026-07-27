import { trpc } from "@/lib/trpc";

export function useAlbums() {
  return trpc.albums.list.useQuery();
}

export function useFeaturedAlbums() {
  return trpc.albums.featured.useQuery();
}

export function useAlbumBySlug(slug: string) {
  return trpc.albums.bySlug.useQuery(slug, {
    retry: false,
  });
}

export function useAlbumByClientSlug(clientSlug: string) {
  return trpc.albums.byClientSlug.useQuery(clientSlug);
}
