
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

    // Verificar se já existem usuários com esses e-mails
    const { data: existingUsers, error: fetchError } = await supabase
      .from('app_users')
      .select('email')
      .in('email', ['admin@hubdofreela.com', 'subscriber@hubdofreela.com']);

    if (fetchError) {
      console.error("Error checking existing users:", fetchError);
      throw fetchError;
    }

    // Obter emails existentes
    const existingEmails = existingUsers ? existingUsers.map(user => user.email) : [];
    
    // Criar array de usuários a serem criados
    const usersToCreate = [];
    
    // Admin user
    if (!existingEmails.includes('admin@hubdofreela.com')) {
      console.log("Creating admin user");
      usersToCreate.push({
        email: 'admin@hubdofreela.com',
        password,
        user_metadata: { name: 'Admin User' },
        email_confirm: true
      });
    }
    
    // Subscriber user
    if (!existingEmails.includes('subscriber@hubdofreela.com')) {
      console.log("Creating subscriber user");
      usersToCreate.push({
        email: 'subscriber@hubdofreela.com',
        password,
        user_metadata: { name: 'Subscriber User' },
        email_confirm: true
      });
    }
    
    // Criar usuários se necessário
    for (const userData of usersToCreate) {
      // Usar signUp para criar usuários em vez de admin.createUser
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: { name: userData.user_metadata.name }
        }
      });
      
      if (error) {
        console.error(`Error creating user ${userData.email}:`, error);
        throw error;
      }
      
      console.log(`User created successfully: ${userData.email}`);
      
      // Se for o admin, atualizar o papel para 'admin'
      if (userData.email === 'admin@hubdofreela.com' && data.user) {
        // Esperar um pouco para o trigger criar o usuário em app_users
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const { data: appUser, error: userError } = await supabase
          .from('app_users')
          .select('id')
          .eq('email', 'admin@hubdofreela.com')
          .maybeSingle();
          
        if (userError) {
          console.error("Error fetching app user:", userError);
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
