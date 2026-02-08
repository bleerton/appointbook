import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Phone, Mail, Calendar, User, MoreHorizontal, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/authStore';
import type { User as UserType } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Pagination } from '@/components/ui/pagination';
import { ClientModal } from '@/components/clients/ClientModal';
import * as clientsApi from '@/api/clients.api';
import type { Client } from '@/types';
import { formatDate } from '@/lib/utils';

export function ClientsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isProfessional = (user as UserType)?.role === 'PROFESSIONAL';
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    loadClients();
  }, [searchQuery, page]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  async function loadClients() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await clientsApi.getClients({
        search: searchQuery || undefined,
        page,
        limit: 20,
      });
      setClients(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalCount(response.pagination.total);
    } catch {
      setError('Failed to load clients. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(value: string) {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setSearchQuery(value);
      setPage(1);
    }, 300);
  }

  function handleEdit(client: Client) {
    setSelectedClient(client);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedClient(null);
    setIsModalOpen(false);
  }

  async function handleDelete(client: Client) {
    if (!window.confirm(`Are you sure you want to delete ${client.name}? This action cannot be undone.`)) return;
    try {
      await clientsApi.deleteClient(client.id);
      loadClients();
    } catch (error) {
      console.error('Failed to delete client:', error);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
                Clients
              </h1>
              {totalCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {totalCount}
                </span>
              )}
            </div>
            <p className="mt-1 text-muted-foreground">
              Manage your client database
            </p>
          </div>
          {!isProfessional && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
            >
              <Plus className="mr-2 h-4 w-4" />
              New Client
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content card with merged search */}
      <div className="animate-fade-in stagger-1">
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
          {/* Search header */}
          <div className="border-b border-border/50 px-4 py-3 sm:px-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, or email..."
                onChange={(e) => handleSearch(e.target.value)}
                className="h-11 rounded-xl border-border/50 bg-secondary/50 pl-11 pr-4 transition-all duration-200 placeholder:text-muted-foreground/50 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="p-8">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 shimmer rounded-xl" />
                ))}
              </div>
            </div>
          ) : clients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              {/* Dashed circle with User icon and plus badge */}
              <div className="relative mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/30">
                  <User className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  +
                </div>
              </div>
              <p className="font-display text-lg font-medium text-foreground">
                {searchQuery ? `No results for '${searchQuery}'` : 'No clients yet'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery ? 'Try a different search term' : 'Start building your client list'}
              </p>
              {!searchQuery && !isProfessional && (
                <Button
                  className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-medium shadow-soft"
                  onClick={() => setIsModalOpen(true)}
                >
                  Add client
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile card view */}
              <div className="space-y-3 p-4 lg:hidden">
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className="group cursor-pointer rounded-xl border border-border/50 bg-secondary/30 p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-soft"
                    onClick={() => handleEdit(client)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-sm text-primary">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{client.name}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          <span>{client.phone}</span>
                        </div>
                        {client.email && (
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Mail className="h-3.5 w-3.5" />
                            <span className="truncate">{client.email}</span>
                          </div>
                        )}
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{client._count?.appointments || 0} appointments</span>
                      </div>
                      <span>{formatDate(client.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table view */}
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Client
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Contact
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Appointments
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Joined
                      </TableHead>
                      {!isProfessional && (
                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          Actions
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((client, index) => (
                      <TableRow
                        key={client.id}
                        className={`group cursor-pointer border-border/50 transition-colors hover:bg-secondary/30 ${index % 2 === 1 ? 'bg-muted/20' : ''}`}
                        onClick={() => handleEdit(client)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                              {client.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{client.name}</p>
                              {client.notes && (
                                <p className="truncate text-sm text-muted-foreground max-w-[200px]">
                                  {client.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 text-sm">
                              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                              {client.phone}
                            </p>
                            {client.email && (
                              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Mail className="h-3.5 w-3.5" />
                                {client.email}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className={`h-2 w-2 rounded-full ${
                                (client._count?.appointments || 0) > 0
                                  ? 'bg-emerald-500'
                                  : 'bg-gray-300'
                              }`}
                            />
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-sm font-medium">
                              {client._count?.appointments || 0}
                            </div>
                            <span className="text-sm text-muted-foreground">total</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(client.createdAt)}
                          </span>
                        </TableCell>
                        {!isProfessional && (
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-9 w-9 rounded-lg opacity-0 transition-all group-hover:opacity-100"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-48 rounded-xl border-border/50 p-2 shadow-soft-lg"
                              >
                                <DropdownMenuItem
                                  onClick={() => handleEdit(client)}
                                  className="cursor-pointer rounded-lg px-3 py-2"
                                >
                                  Edit Client
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => navigate(`/appointments?clientId=${client.id}`)}
                                  className="cursor-pointer rounded-lg px-3 py-2"
                                >
                                  View Appointments
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(client)}
                                  className="cursor-pointer rounded-lg px-3 py-2 text-destructive focus:text-destructive"
                                >
                                  Delete Client
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center justify-between border-t border-border/50 px-6 py-3">
                <p className="text-sm text-muted-foreground">
                  Showing {clients.length} of {totalCount} clients
                </p>
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>

      <ClientModal
        open={isModalOpen}
        client={selectedClient}
        onClose={handleCloseModal}
        onSuccess={loadClients}
      />
    </div>
  );
}
