import { Phone, Mail, Calendar } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { Client } from '@/types';
import { formatDate } from '@/lib/utils';

interface ClientListProps {
  clients: Client[];
  onEdit?: (client: Client) => void;
}

export function ClientList({ clients, onEdit }: ClientListProps) {
  if (clients.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No clients found
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Appointments</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead className="w-[100px]">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {clients.map((client) => (
          <TableRow key={client.id}>
            <TableCell className="font-medium">{client.name}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                {client.phone}
              </div>
            </TableCell>
            <TableCell>
              {client.email ? (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {client.email}
                </div>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                {client._count?.appointments || 0}
              </div>
            </TableCell>
            <TableCell>{formatDate(client.createdAt)}</TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" onClick={() => onEdit?.(client)}>
                Edit
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
