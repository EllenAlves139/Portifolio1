'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Upload, Eye } from 'lucide-react';

interface BrandingData {
  siteName: string;
  logoUrl: string;
}

export function AdminBrandingTab() {
  const [branding, setBranding] = useState<BrandingData>({
    siteName: 'Ellen Alves Studio',
    logoUrl: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const updateMutation = trpc.admin.settings.updateBranding.useMutation();
  const uploadMutation = trpc.admin.settings.uploadBrandingLogo.useMutation();
  const getBranding = trpc.settings.getBranding.useQuery();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (getBranding.data) {
      setBranding(getBranding.data as BrandingData);
      setLogoPreview(getBranding.data.logoUrl || '');
      setIsLoading(false);
    }
  }, [getBranding.data]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!branding.siteName) {
      toast.error('Nome do site é obrigatório');
      return;
    }

    try {
      let logoUrl = branding.logoUrl;

      // Upload logo if changed
      if (logoFile) {
        const reader = new FileReader();
        const fileData = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(logoFile);
        });
        
        const uploadResult = await uploadMutation.mutateAsync({
          fileName: logoFile.name,
          fileData: fileData,
          mimeType: logoFile.type,
        });
        logoUrl = uploadResult.url;
      }

      await updateMutation.mutateAsync({
        siteName: branding.siteName,
        logoUrl: logoUrl,
      });

      toast.success('Branding atualizado com sucesso');
      setBranding({ ...branding, logoUrl });
      setLogoFile(null);
      await utils.settings.getBranding.invalidate();
    } catch (error) {
      console.error('Save branding error:', error);
      toast.error('Erro ao atualizar branding');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">
          Gerenciar Branding
        </h2>
        <p className="text-muted-foreground">
          Atualize o nome do site e a logo que aparecem em todo o site
        </p>
      </div>

      <Card className="p-6 space-y-6">
        {/* Site Name */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Nome do Site</label>
          <Input
            value={branding.siteName}
            onChange={(e) => setBranding({ ...branding, siteName: e.target.value })}
            placeholder="Ellen Alves Studio"
            className="bg-background"
          />
          <p className="text-xs text-muted-foreground">
            Este nome aparecerá no header e footer do site
          </p>
        </div>

        {/* Logo Upload */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Logo do Site</label>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                  id="logo-input"
                />
                <label
                  htmlFor="logo-input"
                  className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-accent/5 transition-colors"
                >
                  <Upload size={20} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Clique para selecionar uma imagem
                  </span>
                </label>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Formatos: PNG, JPG, GIF (máx. 5MB)
              </p>
            </div>

            {/* Logo Preview */}
            {logoPreview && (
              <div className="flex-1">
                <div className="flex items-center justify-center p-4 bg-background border border-border rounded-lg">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-24 w-auto object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Current Logo */}
        {branding.logoUrl && !logoFile && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Eye size={16} />
              Logo Atual
            </label>
            <div className="flex items-center justify-center p-4 bg-background border border-border rounded-lg">
              <img
                src={branding.logoUrl}
                alt="Current logo"
                className="h-24 w-auto object-contain"
              />
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending || uploadMutation.isPending}
            className="bg-accent hover:bg-accent/90"
          >
            {updateMutation.isPending || uploadMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
