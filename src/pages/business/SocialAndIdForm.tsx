
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { BusinessProfile } from "@/types/business";
import { Loader2, Upload, Globe, Instagram, Facebook, Twitter } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const socialFormSchema = z.object({
  logo_url: z.string().optional(),
  website: z.string().url("Formato de URL inválido").optional().or(z.literal('')),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  twitter: z.string().optional(),
});

type SocialFormValues = z.infer<typeof socialFormSchema>;

export default function SocialAndIdForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const form = useForm<SocialFormValues>({
    resolver: zodResolver(socialFormSchema),
  });

  useEffect(() => {
    loadBusinessProfile();
  }, []);

  const loadBusinessProfile = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('business_profiles')
        .select('*')
        .single();

      if (error) throw error;
      if (profile) {
        setLogoUrl(profile.logo_url);
        form.reset({
          logo_url: profile.logo_url,
          website: profile.website || '',
        });
      }
    } catch (error) {
      console.error('Error loading business profile:', error);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `business-logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('business-logos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage
        .from('business-logos')
        .getPublicUrl(filePath);

      if (publicUrl) {
        setLogoUrl(publicUrl.publicUrl);
        form.setValue('logo_url', publicUrl.publicUrl);
      }

      toast({
        title: "Sucesso",
        description: "Logo atualizada com sucesso",
      });
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Erro",
        description: "Erro ao fazer upload da logo",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (data: SocialFormValues) => {
    setIsLoading(true);
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from('business_profiles')
        .update({
          logo_url: data.logo_url,
          website: data.website,
        })
        .eq('user_id', user.data.user.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Informações atualizadas com sucesso",
      });
    } catch (error) {
      console.error('Error saving social info:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar as informações",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center space-x-4">
          <Avatar className="h-24 w-24">
            <AvatarImage src={logoUrl || ''} alt="Business Logo" />
            <AvatarFallback>Logo</AvatarFallback>
          </Avatar>
          <FormItem>
            <FormLabel htmlFor="logo" className="cursor-pointer">
              <div className="flex items-center space-x-2 text-sm">
                <Upload className="h-4 w-4" />
                <span>Upload Logo</span>
              </div>
            </FormLabel>
            <Input
              id="logo"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleLogoUpload}
            />
          </FormItem>
        </div>

        <FormField
          control={form.control}
          name="website"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center space-x-2">
                <Globe className="h-4 w-4" />
                <span>Website</span>
              </FormLabel>
              <FormControl>
                <Input {...field} type="url" placeholder="https://..." value={field.value || ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="instagram"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Instagram className="h-4 w-4" />
                  <span>Instagram</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="@usuario" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="facebook"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Facebook className="h-4 w-4" />
                  <span>Facebook</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="@usuario" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="twitter"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Twitter className="h-4 w-4" />
                  <span>Twitter</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="@usuario" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar
        </Button>
      </form>
    </Form>
  );
}
