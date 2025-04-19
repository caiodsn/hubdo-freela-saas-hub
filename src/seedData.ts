
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

export const seedData = {
  createExampleClients: async () => {
    try {
      // Define client data with proper typing to match table requirements
      const exampleClients: Database['public']['Tables']['clients']['Insert'][] = [
        {
          type: 'individual',
          first_name: 'João',
          last_name: 'Silva',
          email: 'joao.silva@example.com',
          phone: '(11) 98765-4321',
          address: 'Rua das Flores, 123, São Paulo - SP',
          status: 'active',
          user_id: 'cbe66ea0-bdbb-4110-a971-f25d6d272bbf'
        },
        {
          type: 'individual',
          first_name: 'Maria',
          last_name: 'Santos',
          email: 'maria.santos@example.com',
          phone: '(21) 98765-4321',
          address: 'Av. Atlântica, 456, Rio de Janeiro - RJ',
          status: 'active',
          user_id: 'cbe66ea0-bdbb-4110-a971-f25d6d272bbf'
        },
        {
          type: 'business',
          company_name: 'Tecnologia Inovadora LTDA',
          trading_name: 'TecInova',
          cnpj: '12.345.678/0001-90',
          email: 'contato@tecinova.com',
          phone: '(11) 3456-7890',
          address: 'Av. Paulista, 1000, São Paulo - SP',
          status: 'active',
          user_id: 'cbe66ea0-bdbb-4110-a971-f25d6d272bbf',
          website: 'www.tecinova.com'
        }
      ];

      // Add each client to the database one by one
      for (const client of exampleClients) {
        const { error } = await supabase.from('clients').insert(client);
        
        if (error) {
          console.error("Error creating example client:", error);
          return { success: false, error };
        }
      }

      console.log("Example clients created successfully!");
      return { success: true };
    } catch (error) {
      console.error("Error creating example clients:", error);
      return { success: false, error };
    }
  },

  createExampleAuthUsers: async () => {
    try {
      console.log("Creating test users...");
      
      // First clean up any existing users with these emails
      await supabase.auth.signOut();
      
      // Create admin user
      const { data: adminUserData, error: adminError } = await supabase.auth.signUp({
        email: 'admin@hubdofreela.com',
        password: 'password123',
        options: {
          data: { name: 'Admin User' }
        }
      });
      
      if (adminError) {
        throw new Error(`Error creating admin: ${adminError.message}`);
      }
      
      console.log("Admin user created:", adminUserData);
      
      // Create subscriber user
      const { data: subscriberUserData, error: subscriberError } = await supabase.auth.signUp({
        email: 'subscriber@hubdofreela.com',
        password: 'password123',
        options: {
          data: { name: 'Subscriber User' }
        }
      });
      
      if (subscriberError) {
        throw new Error(`Error creating subscriber: ${subscriberError.message}`);
      }
      
      console.log("Subscriber user created:", subscriberUserData);
      
      // Wait for triggers to complete
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Set admin role for admin user
      const { data: appUser, error: userError } = await supabase
        .from('app_users')
        .select('id')
        .eq('email', 'admin@hubdofreela.com')
        .maybeSingle();
        
      if (userError) {
        console.error("Error fetching admin app user:", userError);
      } else if (appUser) {
        const { error: updateError } = await supabase
          .from('app_users')
          .update({ role: 'admin' })
          .eq('id', appUser.id);
          
        if (updateError) {
          console.error("Error updating admin role:", updateError);
        } else {
          console.log("Admin role updated successfully");
        }
      }
      
      console.log("Test users created successfully!");
      console.log("Admin: admin@hubdofreela.com / password123");
      console.log("Subscriber: subscriber@hubdofreela.com / password123");
      
      return { success: true };
    } catch (error) {
      console.error("Error creating test users:", error);
      return { success: false, error };
    }
  }
};
