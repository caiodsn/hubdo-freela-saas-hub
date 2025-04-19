
import { Button } from "@/components/ui/button";

interface ClientDataInsertProps {
  client: any;
  onInsert: (field: string) => void;
}

export function ClientDataInsert({ client, onInsert }: ClientDataInsertProps) {
  const availableFields = [
    { label: 'Nome', field: 'first_name' },
    { label: 'Sobrenome', field: 'last_name' },
    { label: 'Email', field: 'email' },
    { label: 'Telefone', field: 'phone' },
    { label: 'Endereço', field: 'address' },
    { label: 'Empresa', field: 'company_name' },
    { label: 'CNPJ', field: 'cnpj' },
    { label: 'CPF', field: 'cpf' },
    { label: 'Nome do Responsável', field: 'decision_maker_name' },
  ];

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Inserir dados do cliente:</p>
      <div className="flex flex-wrap gap-2">
        {availableFields.map((item) => (
          <Button
            key={item.field}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onInsert(item.field)}
            disabled={!client[item.field]}
            className={!client[item.field] ? "opacity-50" : ""}
            title={client[item.field] || "Dado não disponível"}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
