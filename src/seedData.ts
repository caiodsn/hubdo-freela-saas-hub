
export const createExampleAuthUsers = async () => {
  const password = 'password123'; // Simple password for examples
  
  try {
    // Create an admin user
    const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
      email: 'admin@hubdofreela.com',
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
      email: 'subscriber@hubdofreela.com',
      password,
      email_confirm: true,
      user_metadata: { name: 'Subscriber User' }
    });
    
    if (subscriberError) throw subscriberError;
    
    console.log("Test users created successfully!");
    console.log("Admin: admin@hubdofreela.com / password123");
    console.log("Subscriber: subscriber@hubdofreela.com / password123");
    
    return { success: true };
  } catch (error) {
    console.error("Error creating test users:", error);
    return { success: false, error };
  }
};
