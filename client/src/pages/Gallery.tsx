import { Layout } from '@/components/Layout';
import { useAlbums } from '@/hooks/useAlbums';
import { useCategories } from '@/hooks/useCategories';
import { useState } from 'react';
import { Link } from 'wouter';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

export default function Gallery() {
  const { data: albums, isLoading: isLoadingAlbums } = useAlbums();
  const { data: categories, isLoading: isLoadingCategories } = useCategories();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const filteredAlbums = selectedCategory
    ? albums?.filter((album) => album.categoryId === selectedCategory)
    : albums;

  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-serif font-bold mb-4 text-foreground">
              Galeria
            </h1>
            <p className="text-lg text-muted-foreground">
              Explore meus trabalhos e encontre o álbum perfeito para você.
            </p>
          </div>

          {/* Category Filter */}
          {isLoadingCategories ? (
            <div className="flex justify-center mb-8">
              <Spinner />
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="mb-12 flex flex-wrap gap-3">
              <Button
                variant={selectedCategory === null ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(null)}
              >
                Todos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          ) : null}

          {/* Albums Grid */}
          {isLoadingAlbums ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : filteredAlbums && filteredAlbums.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredAlbums.map((album) => (
                <Link key={album.id} href={`/album/${album.slug}`} className="group cursor-pointer block">
                  <div className="relative overflow-hidden rounded-lg mb-4 aspect-square shadow-lg">
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    {album.isFeatured && (
                      <div className="absolute top-4 right-4 bg-accent text-accent-foreground p-2 rounded-full">
                        <Star size={20} className="fill-current" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-foreground group-hover:text-accent transition-colors">
                    {album.title}
                  </h3>
                  {album.subtitle && (
                    <p className="text-muted-foreground">{album.subtitle}</p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                Nenhum álbum disponível nesta categoria.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
