
import { useState, useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Palette, Upload } from "lucide-react";

const visualIdentitySchema = z.object({
  logo_url: z.string().optional(),
  primary_color: z.string().min(4, "Cor primária é obrigatória"),
  secondary_color: z.string().min(4, "Cor secundária é obrigatória"),
});

type VisualIdentityFormValues = z.infer<typeof visualIdentitySchema>;

export default function VisualIdentityForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const form = useForm<VisualIdentityFormValues>({
    resolver: zodResolver(visualIdentitySchema),
    defaultValues: {
      primary_color: "#4767ED",
      secondary_color: "#7E69AB",
    }
  });

  useEffect(() => {
    loadBusinessProfile();
  }, []);

  const loadBusinessProfile = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('business_profiles')
        .select('logo_url, primary_color, secondary_color')
        .single();

      if (error) throw error;
      if (profile) {
        setLogoUrl(profile.logo_url);
        form.reset({
          logo_url: profile.logo_url,
          primary_color: profile.primary_color || "#4767ED",
          secondary_color: profile.secondary_color || "#7E69AB",
        });
      }
    } catch (error) {
      console.error('Error loading business profile:', error);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) return;
      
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

  const onSubmit = async (data: VisualIdentityFormValues) => {
    setIsLoading(true);
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from('business_profiles')
        .update({
          logo_url: data.logo_url,
          primary_color: data.primary_color,
          secondary_color: data.secondary_color,
        })
        .eq('user_id', user.data.user.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Identidade visual atualizada com sucesso",
      });
    } catch (error) {
      console.error('Error saving visual identity:', error);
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="primary_color"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Palette className="h-4 w-4" />
                  <span>Cor Primária</span>
                </FormLabel>
                <FormControl>
                  <div className="flex items-center space-x-2">
                    <Input type="color" {...field} className="w-12 h-8 p-1" />
                    <Input {...field} placeholder="#000000" className="flex-1" />
                  </div>
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="secondary_color"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center space-x-2">
                  <Palette className="h-4 w-4" />
                  <span>Cor Secundária</span>
                </FormLabel>
                <FormControl>
                  <div className="flex items-center space-x-2">
                    <Input type="color" {...field} className="w-12 h-8 p-1" />
                    <Input {...field} placeholder="#000000" className="flex-1" />
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          Salvar Identidade Visual
        </Button>
      </form>
    </Form>
  );
}
