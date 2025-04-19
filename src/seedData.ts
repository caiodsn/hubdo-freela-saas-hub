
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

    console.log("Example users created successfully!");
    return { success: true };
  } catch (error) {
    console.error("Error creating example users:", error);
    return { success: false, error };
  }
};
