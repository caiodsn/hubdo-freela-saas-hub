
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

export const createExampleUsers = async () => {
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
};

export const createExampleAuthUsers = async () => {
  try {
    const password = 'password123'; // Simple password for examples
    
    console.log("Creating test users...");
    
    // Clear any existing test users first
    try {
      // Find users by email and delete them
      const { data: existingAdminEmail } = await supabase
        .from('app_users')
        .select('email')
        .eq('email', 'admin@hubdofreela.com')
        .single();
        
      const { data: existingSubscriberEmail } = await supabase
        .from('app_users')
        .select('email')
        .eq('email', 'subscriber@hubdofreela.com')
        .single();
        
      if (existingAdminEmail) {
        console.log("Removing existing admin user");
        // Find auth user by email
        const { data: authUsers } = await supabase.auth.admin.listUsers();
        const adminUser = authUsers?.users.find(u => u.email === 'admin@hubdofreela.com');
        
        if (adminUser?.id) {
          await supabase.auth.admin.deleteUser(adminUser.id);
        }
      }
      
      if (existingSubscriberEmail) {
        console.log("Removing existing subscriber user");
        // Find auth user by email
        const { data: authUsers } = await supabase.auth.admin.listUsers();
        const subUser = authUsers?.users.find(u => u.email === 'subscriber@hubdofreela.com');
        
        if (subUser?.id) {
          await supabase.auth.admin.deleteUser(subUser.id);
        }
      }
      
      // Clean up any remaining entries in app_users
      await supabase
        .from('app_users')
        .delete()
        .in('email', ['admin@hubdofreela.com', 'subscriber@hubdofreela.com']);
    } catch (e) {
      console.log("Error while cleaning old users:", e);
      // Continue with user creation even if deletion fails
    }
    
    // Create an admin user
    const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
      email: 'admin@hubdofreela.com',
      password,
      email_confirm: true,
      user_metadata: { 
        name: 'Admin User'
      }
    });
    
    if (adminError) {
      console.error("Admin creation error:", adminError);
      throw adminError;
    }
    
    console.log("Admin user created:", adminData?.user);
    
    // Wait a bit for the trigger to create the user in app_users
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update the role to admin
    if (adminData?.user) {
      // Find the user in app_users
      const { data: userData } = await supabase
        .from('app_users')
        .select('id')
        .eq('auth_id', adminData.user.id)
        .maybeSingle();
        
      if (userData) {
        console.log("Updating admin role for user:", userData.id);
        await supabase
          .from('app_users')
          .update({ role: 'admin' })
          .eq('id', userData.id);
      } else {
        // Create the user manually if not found
        console.log("Creating admin user manually");
        await supabase
          .from('app_users')
          .insert({ 
            auth_id: adminData.user.id,
            name: 'Admin User',
            email: 'admin@hubdofreela.com',
            role: 'admin' 
          });
      }
    }
    
    // Create a subscriber user
    const { data: subscriberData, error: subscriberError } = await supabase.auth.admin.createUser({
      email: 'subscriber@hubdofreela.com',
      password,
      email_confirm: true,
      user_metadata: { 
        name: 'Subscriber User'
      }
    });
    
    if (subscriberError) {
      console.error("Subscriber creation error:", subscriberError);
      throw subscriberError;
    }
    
    console.log("Subscriber user created:", subscriberData?.user);
    
    // Wait a bit for the trigger to create the user
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Make sure subscriber exists in app_users
    if (subscriberData?.user) {
      // Find the user in app_users
      const { data: userData } = await supabase
        .from('app_users')
        .select('id')
        .eq('auth_id', subscriberData.user.id)
        .maybeSingle();
        
      if (!userData) {
        // Create the user manually if not found
        console.log("Creating subscriber user manually");
        await supabase
          .from('app_users')
          .insert({ 
            auth_id: subscriberData.user.id,
            name: 'Subscriber User',
            email: 'subscriber@hubdofreela.com',
            role: 'subscriber' 
          });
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
};
