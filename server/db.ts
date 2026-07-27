import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2";
import { eq, and } from "drizzle-orm";
import { InsertUser, users, albums, photos, categories, testimonials, newsletter, contacts, settings, services, bookings, clients, InsertClient, favorites, comments } from "../drizzle/schema";
import { ENV } from './_core/env';
import { notifyOwner } from './_core/notification';

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: mysql.Pool | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      if (!_pool) {
        _pool = mysql.createPool(process.env.DATABASE_URL);
      }
      _db = drizzle(_pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      _pool = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Albums queries
export async function getAllAlbums() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(albums).orderBy(albums.createdAt);
}

export async function getAlbumById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(albums).where(eq(albums.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAlbumBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(albums).where(eq(albums.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAlbumByClientSlug(clientSlug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(albums).where(eq(albums.clientSlug, clientSlug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getFeaturedAlbums() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(albums).where(eq(albums.isFeatured, true)).orderBy(albums.createdAt);
}

// Photos queries
export async function getPhotosByAlbumId(albumId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(photos).where(eq(photos.albumId, albumId)).orderBy(photos.orderIndex);
}

export async function getCarouselPhotos() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(photos).where(eq(photos.isCarousel, true)).orderBy(photos.orderIndex);
}

// Categories queries
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories).orderBy(categories.name);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Testimonials queries
export async function getActiveTestimonials() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(testimonials).where(eq(testimonials.isActive, true)).orderBy(testimonials.createdAt);
}

// Newsletter queries
export async function subscribeNewsletter(email: string) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.insert(newsletter).values({ email }).onDuplicateKeyUpdate({ set: { email } });
    return true;
  } catch (error) {
    console.error("[Database] Failed to subscribe newsletter:", error);
    return false;
  }
}

// Settings queries
export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const existing = await getSetting(key);
    if (existing) {
      await db.update(settings).set({ value }).where(eq(settings.key, key));
    } else {
      await db.insert(settings).values({ key, value });
    }
    return await getSetting(key);
  } catch (error) {
    console.error("[Database] Failed to update setting:", error);
    return undefined;
  }
}

// Contacts queries
export async function createContact(name: string, phone: string, message: string) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const result = await db.insert(contacts).values({ name, phone, message });
    
    // Notify owner of new contact
    try {
      await notifyOwner({
        title: `Nova Mensagem de Contato de ${name}`,
        content: `Telefone: ${phone}\n\nMensagem:\n${message}`,
      });
    } catch (notifyError) {
      console.warn("[Database] Failed to notify owner:", notifyError);
      // Don't fail the contact creation if notification fails
    }
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to create contact:", error);
    return undefined;
  }
}

// Contacts queries - List all contacts
export async function getAllContacts() {
  const db = await getDb();
  if (!db) return [];
  try {
    return await db.select().from(contacts).orderBy(contacts.createdAt);
  } catch (error) {
    console.error("[Database] Failed to get contacts:", error);
    return [];
  }
}

// Mark contact as read
export async function markContactAsRead(id: number) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.update(contacts).set({ isRead: true }).where(eq(contacts.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to mark contact as read:", error);
    return false;
  }
}

// Delete contact
export async function deleteContact(id: number) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.delete(contacts).where(eq(contacts.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete contact:", error);
    return false;
  }
}

// Services queries
export async function getAllServices() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(services).where(eq(services.isActive, true)).orderBy(services.createdAt);
}

export async function getServiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(services).where(eq(services.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createService(name: string, description: string | undefined, price: string, duration: number) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const result = await db.insert(services).values({ name, description, price, duration });
    return result;
  } catch (error) {
    console.error("[Database] Failed to create service:", error);
    return undefined;
  }
}

export async function updateService(id: number, name: string, description: string | undefined, price: string, duration: number, isActive: boolean) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    await db.update(services).set({ name, description, price, duration, isActive }).where(eq(services.id, id));
    return await getServiceById(id);
  } catch (error) {
    console.error("[Database] Failed to update service:", error);
    return undefined;
  }
}

export async function deleteService(id: number) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.update(services).set({ isActive: false }).where(eq(services.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete service:", error);
    return false;
  }
}

// Bookings queries
export async function createBooking(serviceId: number, clientName: string, clientEmail: string, clientPhone: string | undefined, scheduledDate: Date, notes: string | undefined) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const result = await db.insert(bookings).values({ serviceId, clientName, clientEmail, clientPhone, scheduledDate, notes });
    return result;
  } catch (error) {
    console.error("[Database] Failed to create booking:", error);
    return undefined;
  }
}

export async function getBookingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllBookings() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(bookings).orderBy(bookings.scheduledDate);
}

export async function updateBookingStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    await db.update(bookings).set({ status: status as any }).where(eq(bookings.id, id));
    return await getBookingById(id);
  } catch (error) {
    console.error("[Database] Failed to update booking status:", error);
    return undefined;
  }
}


// Client authentication functions
export async function createClient(data: InsertClient): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(clients).values(data);
    return { id: (result[0] as any).insertId || 0 };
  } catch (error) {
    console.error("Create client error:", error);
    throw error;
  }
}

export async function getClientByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(clients).where(eq(clients.email, email)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Get client by email error:", error);
    throw error;
  }
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Get client by id error:", error);
    throw error;
  }
}


// Photo authorization functions
export async function getPhotosByClientId(clientId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(photos).where(eq(photos.clientId, clientId));
    return result;
  } catch (error) {
    console.error("Get photos by client id error:", error);
    throw error;
  }
}

export async function updatePhotoAuthorization(photoId: number, isAuthorized: boolean) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(photos).set({ isAuthorized }).where(eq(photos.id, photoId));
    return true;
  } catch (error) {
    console.error("Update photo authorization error:", error);
    throw error;
  }
}

export async function getAuthorizedPhotos() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(photos).where(eq(photos.isAuthorized, true));
    return result;
  } catch (error) {
    console.error("Get authorized photos error:", error);
    throw error;
  }
}

export async function getPhotosByAlbumIdAndAuthorization(albumId: number, onlyAuthorized: boolean = false) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    if (onlyAuthorized) {
      const result = await db.select().from(photos).where(and(eq(photos.albumId, albumId), eq(photos.isAuthorized, true)));
      return result;
    } else {
      const result = await db.select().from(photos).where(eq(photos.albumId, albumId));
      return result;
    }
  } catch (error) {
    console.error("Get photos by album id error:", error);
    throw error;
  }
}


export async function getPhotoById(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(photos).where(eq(photos.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Get photo by id error:", error);
    throw error;
  }
}

export async function getAllClients() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.select().from(clients);
    return result;
  } catch (error) {
    console.error("Get all clients error:", error);
    throw error;
  }
}


// Favorites
export async function addFavorite(clientId: number, photoId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(favorites).values({ clientId, photoId });
    return true;
  } catch (error) {
    console.error("Add favorite error:", error);
    throw error;
  }
}

export async function removeFavorite(clientId: number, photoId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.delete(favorites).where(
      and(eq(favorites.clientId, clientId), eq(favorites.photoId, photoId))
    );
    return true;
  } catch (error) {
    console.error("Remove favorite error:", error);
    throw error;
  }
}

export async function getFavorites(clientId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db
      .select()
      .from(favorites)
      .where(eq(favorites.clientId, clientId));
    return result;
  } catch (error) {
    console.error("Get favorites error:", error);
    throw error;
  }
}


// Comments
export async function createComment(clientId: number, photoId: number, content: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(comments).values({ clientId, photoId, content, isApproved: false });
    return true;
  } catch (error) {
    console.error("Create comment error:", error);
    throw error;
  }
}

export async function getApprovedComments(photoId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db
      .select()
      .from(comments)
      .where(and(eq(comments.photoId, photoId), eq(comments.isApproved, true)));
    return result;
  } catch (error) {
    console.error("Get approved comments error:", error);
    throw error;
  }
}

export async function deleteComment(commentId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.delete(comments).where(eq(comments.id, commentId));
    return true;
  } catch (error) {
    console.error("Delete comment error:", error);
    throw error;
  }
}
