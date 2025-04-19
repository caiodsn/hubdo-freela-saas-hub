
import { supabase } from '@/integrations/supabase/client';
import { generatePassword } from '@/utils/passwordUtils';

export const createExampleUsers = async () => {
  const password = generatePassword(10);
  
  try {
    // Create example individual client
    await supabase.from('clients').insert({
      user_id: "00000000-0000-0000-0000-000000000000",
      type: 'individual',
      first_name: "João",
      last_name: "Silva",
      cpf: "123.456.789-00",
      email: "joao.silva@exemplo.com",
      phone: "(11) 9 9999-9999",
      address: "Rua Exemplo, 123 - São Paulo, SP",
      instagram: "@joaosilva",
      facebook: "@joaosilva.exemplo",
      password: password,
      status: "active"
    });

    // Create example business client
    await supabase.from('clients').insert({
      user_id: "00000000-0000-0000-0000-000000000000",
      type: 'business',
      company_name: "Empresa Exemplo Ltda",
      trading_name: "Exemplo Tecnologia",
      cnpj: "12.345.678/0001-90",
      email: "contato@exemplo.com.br",
      phone: "(11) 3333-3333",
      address: "Av. Empresarial, 456 - São Paulo, SP",
      partner_name: "Maria Santos",
      partner_cpf: "987.654.321-00",
      decision_maker_name: "Carlos Oliveira",
      website: "www.exemplo.com.br",
      instagram: "@exemplotecnologia",
      facebook: "@exemplotec",
      password: password,
      status: "active"
    });

    console.log("Example clients created successfully!");
    return { success: true };
  } catch (error) {
    console.error("Error creating example clients:", error);
    return { success: false, error };
  }
};

export const createExampleAuthUsers = async () => {
  const password = 'password123'; // Simple password for examples
  
  try {
    // Create an admin user
    const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
      email: 'admin@example.com',
      password,
      email_confirm: true,
      user_metadata: { name: 'Admin User' }
    });
    
    if (adminError) throw adminError;
    
    // Wait a bit for the trigger to create the user in app_users
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Update the role to admin
    if (adminData.user) {
      const { data: userData } = await supabase
        .from('app_users')
        .select('id')
        .eq('auth_id', adminData.user.id)
        .single();
        
      if (userData) {
        await supabase
          .from('app_users')
          .update({ role: 'admin' })
          .eq('id', userData.id);
      }
    }
    
    // Create a subscriber user
    const { data: subscriberData, error: subscriberError } = await supabase.auth.admin.createUser({
      email: 'subscriber@example.com',
      password,
      email_confirm: true,
      user_metadata: { name: 'Subscriber User' }
    });
    
    if (subscriberError) throw subscriberError;
    
    // Create a limited access user
    const { data: limitedData, error: limitedError } = await supabase.auth.admin.createUser({
      email: 'limited@example.com',
      password,
      email_confirm: true,
      user_metadata: { name: 'Limited User' }
    });
    
    if (limitedError) throw limitedError;
    
    // Wait a bit for the trigger
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (limitedData.user) {
      const { data: userData } = await supabase
        .from('app_users')
        .select('id')
        .eq('auth_id', limitedData.user.id)
        .single();
        
      if (userData) {
        // Set role to limited_access
        await supabase
          .from('app_users')
          .update({ role: 'limited_access' })
          .eq('id', userData.id);
        
        // Find the subscriber id
        const { data: subscriberUser } = await supabase
          .from('app_users')
          .select('id')
          .eq('email', 'subscriber@example.com')
          .single();
        
        // Add basic permission
        if (subscriberUser) {
          await supabase.from('user_permissions').insert({
            user_id: userData.id,
            permission: 'login',
            granted_by: subscriberUser.id
          });
          
          await supabase.from('user_permissions').insert({
            user_id: userData.id,
            permission: 'clients',
            granted_by: subscriberUser.id
          });
        }
      }
    }
    
    // Create an admin staff user
    const { data: staffData, error: staffError } = await supabase.auth.admin.createUser({
      email: 'staff@example.com',
      password,
      email_confirm: true,
      user_metadata: { name: 'Staff User' }
    });
    
    if (staffError) throw staffError;
    
    // Wait a bit for the trigger
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (staffData.user) {
      const { data: userData } = await supabase
        .from('app_users')
        .select('id')
        .eq('auth_id', staffData.user.id)
        .single();
        
      if (userData) {
        // Set role to admin_staff
        await supabase
          .from('app_users')
          .update({ role: 'admin_staff' })
          .eq('id', userData.id);
        
        // Find the admin id
        const { data: adminUser } = await supabase
          .from('app_users')
          .select('id')
          .eq('email', 'admin@example.com')
          .single();
        
        // Add admin permissions
        if (adminUser) {
          await supabase.from('admin_permissions').insert([
            {
              user_id: userData.id,
              permission: 'manage_subscribers',
              granted_by: adminUser.id
            },
            {
              user_id: userData.id,
              permission: 'view_reports',
              granted_by: adminUser.id
            }
          ]);
        }
      }
    }

    console.log("Example auth users created successfully!");
    console.log("Admin: admin@example.com / password123");
    console.log("Subscriber: subscriber@example.com / password123");
    console.log("Limited: limited@example.com / password123");
    console.log("Staff: staff@example.com / password123");
    
    return { success: true };
  } catch (error) {
    console.error("Error creating example auth users:", error);
    return { success: false, error };
  }
};
