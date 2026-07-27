export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Photo {
  id: number;
  albumId: number;
  url: string;
  name?: string | null;
  alt?: string | null;
  orderIndex: number;
  isCarousel: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Album {
  id: number;
  title: string;
  slug: string;
  clientSlug: string;
  subtitle?: string | null;
  description?: string | null;
  coverUrl: string;
  categoryId: number;
  pin: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Testimonial {
  id: number;
  clientName: string;
  content: string;
  rating: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  subscribedAt: Date;
}
