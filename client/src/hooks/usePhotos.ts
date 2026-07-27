import { trpc } from "@/lib/trpc";

export function useCarouselPhotos() {
  return trpc.photos.carousel.useQuery();
}

export function usePhotosByAlbum(albumId: number) {
  return trpc.photos.byAlbum.useQuery(albumId);
}
