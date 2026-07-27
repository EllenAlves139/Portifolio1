import { trpc } from "@/lib/trpc";

// Albums
export function useAdminCreateAlbum() {
  return trpc.admin.albums.create.useMutation();
}

export function useAdminDeleteAlbum() {
  return trpc.admin.albums.delete.useMutation();
}

export function useAdminRegeneratePin() {
  return trpc.admin.albums.regeneratePin.useMutation();
}

// Photos
export function useAdminCreatePhoto() {
  return trpc.admin.photos.create.useMutation();
}

export function useAdminUpdatePhoto() {
  return trpc.admin.photos.update.useMutation();
}

export function useAdminDeletePhoto() {
  return trpc.admin.photos.delete.useMutation();
}

// Categories
export function useAdminCreateCategory() {
  return trpc.admin.categories.create.useMutation();
}

export function useAdminDeleteCategory() {
  return trpc.admin.categories.delete.useMutation();
}

// Testimonials
export function useAdminCreateTestimonial() {
  return trpc.admin.testimonials.create.useMutation();
}

export function useAdminDeleteTestimonial() {
  return trpc.admin.testimonials.delete.useMutation();
}
