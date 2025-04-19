
import { User } from '@/types';
import { supabase } from '@/integrations/supabase/client';

// Authentication keys
const USER_KEY = 'hubdofreela_user';
const TOKEN_KEY = 'hubdofreela_token';

// Login with email and password
export const login = async (email: string, password: string): Promise<User> => {
  try {
    // Clear any existing session data first
    await supabase.auth.signOut();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(error.message);
    
    if (!data.user) throw new Error('Usuário não encontrado');

    // Get user role and information from the app_users table
    const { data: userData, error: userError } = await supabase
      .from('app_users')
      .select('*')
      .eq('auth_id', data.user.id)
      .maybeSingle();

    if (userError) throw new Error(userError.message);
    
    if (!userData) {
      // If user doesn't exist in app_users table, create it
      console.log('User not found in app_users, creating profile...');
      
      // Create a default user profile
      const { data: newUser, error: createError } = await supabase
        .from('app_users')
        .insert({
          auth_id: data.user.id,
          name: data.user.user_metadata.name || email.split('@')[0],
          email: data.user.email,
          role: 'subscriber'
        })
        .select('*')
        .single();
        
      if (createError) throw new Error(createError.message);
      
      userData = newUser;
    }

    const user: User = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: '',
      isActive: true,
      createdAt: userData.created_at,
    };

    // Store user data and session
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
    console.error('Login error:', error);
    throw new Error(`Erro ao fazer login: ${error.message}`);
  }
};

// Register new user
export const register = async (
  name: string,
  email: string,
  password: string
): Promise<User> => {
  try {
    // Clear any existing session data first
    await supabase.auth.signOut();
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) throw new Error(error.message);
    
    if (!data.user) throw new Error('Erro ao criar usuário');
    
    // Get user info from app_users (should be created by trigger)
    const { data: userData, error: userError } = await supabase
      .from('app_users')
      .select('*')
      .eq('auth_id', data.user.id)
      .maybeSingle();

    if (userError) throw new Error(userError.message);

    // If the user was not created by the trigger, create it manually
    if (!userData) {
      console.log('User not found in app_users, creating profile manually...');
      
      const { data: newUser, error: createError } = await supabase
        .from('app_users')
        .insert({
          auth_id: data.user.id,
          name: name || email.split('@')[0],
          email: email,
          role: 'subscriber'
        })
        .select('*')
        .single();
        
      if (createError) throw new Error(createError.message);
      
      userData = newUser;
    }

    const user: User = {
      id: userData.id, 
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: '',
      isActive: true,
      createdAt: userData.created_at,
    };

    // Store user data
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, data.session?.access_token || '');

    return user;
  } catch (error: any) {
    console.error('Registration error:', error);
    throw new Error(`Erro ao criar conta: ${error.message}`);
  }
};

// Now let's update the seedData function to properly create test users
<lov-write file_path="src/seedData.ts">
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
    
    // Create an admin user using signUp instead of admin.createUser
    const { data: adminData, error: adminError } = await supabase.auth.signUp({
      email: 'admin@hubdofreela.com',
      password,
      options: {
        data: { 
          name: 'Admin User',
          role: 'admin' 
        }
      }
    });
    
    if (adminError) throw adminError;
    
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
        await supabase
          .from('app_users')
          .update({ role: 'admin' })
          .eq('id', userData.id);
      } else {
        // Create the user manually if not found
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
    const { data: subscriberData, error: subscriberError } = await supabase.auth.signUp({
      email: 'subscriber@hubdofreela.com',
      password,
      options: {
        data: { 
          name: 'Subscriber User',
          role: 'subscriber' 
        }
      }
    });
    
    if (subscriberError) throw subscriberError;
    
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
