
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState, useEffect } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Globe, Instagram, Facebook, Twitter } from "lucide-react";

const socialFormSchema = z.object({
  website: z.string().url("Formato de URL inválido").optional().or(z.literal('')),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
  twitter: z.string().optional(),
});

type SocialFormValues = z.infer<typeof socialFormSchema>;

export default function SocialAndIdForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const form = useForm<SocialFormValues>({
    resolver: zodResolver(socialFormSchema),
    defaultValues: {
      website: '',
      instagram: '',
      facebook: '',
      twitter: '',
    }
  });

  useEffect(() => {
    loadBusinessProfile();
  }, []);

  const loadBusinessProfile = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('business_profiles')
        .select('website, instagram, facebook, twitter')
        .single();

      if (error) throw error;
      if (profile) {
        form.reset({
          website: profile.website || '',
          instagram: profile.instagram || '',
          facebook: profile.facebook || '',
          twitter: profile.twitter || '',
        });
      }
    } catch (error) {
      console.error('Error loading business profile:', error);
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
          website: data.website,
          instagram: data.instagram,
          facebook: data.facebook,
          twitter: data.twitter,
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
                  <Input placeholder="@usuario" {...field} value={field.value || ''} />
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
                  <Input placeholder="@usuario" {...field} value={field.value || ''} />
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
                  <Input placeholder="@usuario" {...field} value={field.value || ''} />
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
