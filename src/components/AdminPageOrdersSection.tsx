import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { 
  Search, 
  Filter, 
  Download,
  MoreHorizontal,
  Edit,
  Receipt,
  Eye,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Trash2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import type { AdminOrder, PaymentMethod } from '../types';

interface AdminPageOrdersSectionProps {
  orders: AdminOrder[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  ordersFilter: string;
  onOrdersFilterChange: (filter: string) => void;
  orderTypeFilter: string;
  onOrderTypeFilterChange: (filter: string) => void;
  orderPaymentFilter: string;
  onOrderPaymentFilterChange: (filter: string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  ordersPerPage: number;
  onEditOrder: (order: AdminOrder) => void;
  onViewInvoice: (order: AdminOrder) => void;
  onExportOrders: () => void;
  selectedOrderIds: string[];
  onSelectOrder: (orderId: string, checked: boolean) => void;
  onSelectAllOrders: (checked: boolean) => void;
  onClearSelection: () => void;
  onBulkMarkPaid: (action: string) => void;
  onBulkMarkCompleted: (action: string) => void;
  onBulkMarkCancelled: (action: string) => void;
  onBulkDelete: (action: string) => void;
  onBulkExport: (action: string) => void;
}

export function AdminPageOrdersSection({
  orders = [],
  searchTerm = '',
  onSearchTermChange,
  ordersFilter = 'all',
  onOrdersFilterChange,
  orderTypeFilter = 'all',
  onOrderTypeFilterChange,
  orderPaymentFilter = 'all',
  onOrderPaymentFilterChange,
  currentPage = 1,
  onPageChange,
  ordersPerPage = 10,
  onEditOrder,
  onViewInvoice,
  onExportOrders,
  selectedOrderIds = [],
  onSelectOrder,
  onSelectAllOrders,
  onClearSelection,
  onBulkMarkPaid,
  onBulkMarkCompleted,
  onBulkMarkCancelled,
  onBulkDelete,
  onBulkExport
}: AdminPageOrdersSectionProps) {

  /**
   * ========================================
   * RÈGLES DE GESTION DES COMMANDES MISAN
   * ========================================
   * 
   * TYPES DE COMMANDES :
   * 1. Abonnements - Commandes contenant uniquement des abonnements Pro/Premium
   * 2. Jetons - Commandes contenant uniquement des packs de jetons IA  
   * 3. Mixtes - Commandes contenant à la fois des abonnements ET des jetons
   * 
   * STATUTS DES COMMANDES :
   * 1. En attente - Commande non encore encaissée (ex: virement en cours, etc.)
   * 2. Payée - Commande effectivement encaissée et paiement confirmé
   * 3. Terminée - Statut administrateur: considérée comme "payée" SANS encaissement réel
   *               (permet d'accorder les droits d'usage sans paiement effectif)
   * 4. Annulée - Commande annulée (aucun droit accordé)
   * 
   * LOGIQUE MÉTIER :
   * - Les statuts "Payée" et "Terminée" accordent tous les deux les droits d'usage
   * - "Terminée" = outil administratif pour accorder droits sans encaissement
   * - "En attente" = paiement en cours, pas de droits accordés
   * - "Annulée" = aucun droit accordé
   * ========================================
   */

  // Fonction pour déterminer le type d'une commande
  const getOrderType = (order: AdminOrder) => {
    if (!order || !order.items || !Array.isArray(order.items)) {
      return 'unknown';
    }

    const hasSubscription = order.items.some(item => item && item.type === 'subscription');
    const hasTokens = order.items.some(item => item && item.type === 'tokens');
    
    if (hasSubscription && hasTokens) {
      return 'mixte';
    } else if (hasSubscription) {
      return 'abonnements';
    } else if (hasTokens) {
      return 'jetons';
    }
    return 'unknown';
  };

  const getOrderTypeLabel = (order: AdminOrder) => {
    const type = getOrderType(order);
    switch (type) {
      case 'abonnements': return 'Abonnement';
      case 'jetons': return 'Jetons';
      case 'mixte': return 'Mixte';
      default: return 'Inconnu';
    }
  };

  const getOrderTypeColor = (order: AdminOrder) => {
    const type = getOrderType(order);
    switch (type) {
      case 'abonnements': return 'border-blue-300 text-blue-700';
      case 'jetons': return 'border-green-300 text-green-700';
      case 'mixte': return 'border-purple-300 text-purple-700';
      default: return 'border-gray-300 text-gray-700';
    }
  };

  // Fonction pour déterminer si une commande peut avoir une date de paiement affichée
  const shouldShowPaymentDate = (status: string) => {
    return status === 'payee' || status === 'terminee';
  };

  // Filtrage avancé des commandes
  const filteredOrders = React.useMemo(() => {
    return orders.filter(order => {
      // Vérification de la validité de l'ordre
      if (!order || !order.user || !order.billingInfo || !order.payment) {
        return false;
      }

      // Recherche textuelle
      const matchesSearch = (order.user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (order.user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (order.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (order.billingInfo.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (order.billingInfo.city || '').toLowerCase().includes(searchTerm.toLowerCase());

      // Filtre par statut
      const matchesStatusFilter = ordersFilter === 'all' || order.status === ordersFilter;

      // Filtre par type - MISE À JOUR AVEC NOUVELLE LOGIQUE
      let matchesTypeFilter = orderTypeFilter === 'all';
      if (!matchesTypeFilter) {
        const type = getOrderType(order);
        matchesTypeFilter = orderTypeFilter === type;
      }

      // Filtre par mode de paiement
      const matchesPaymentFilter = orderPaymentFilter === 'all' || (order.payment && order.payment.method === orderPaymentFilter);

      return matchesSearch && matchesStatusFilter && matchesTypeFilter && matchesPaymentFilter;
    });
  }, [orders, searchTerm, ordersFilter, orderTypeFilter, orderPaymentFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const startIndex = (currentPage - 1) * ordersPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + ordersPerPage);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'payee': return 'text-green-600 bg-green-50 border-green-200';
      case 'terminee': return 'text-green-600 bg-green-50 border-green-200'; // Même couleur que payée car même effet
      case 'en_attente': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'annulee': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'payee': return 'Payée';
      case 'terminee': return 'Terminée';
      case 'en_attente': return 'En attente';
      case 'annulee': return 'Annulée';
      default: return status;
    }
  };

  const getPaymentMethodLabel = (method: PaymentMethod) => {
    switch (method) {
      case 'card_cib': return 'Carte CIB';
      case 'card_visa': return 'Carte Visa/MC';
      case 'bank_transfer': return 'Virement';
      case 'edahabia': return 'Edahabia';
      case 'collective_contract': return 'Contrat collectif';
      case 'other': return 'Autre';
      default: return method;
    }
  };

  // Logique de sélection multiple
  const selectedOrdersInCurrentPage = paginatedOrders.filter(order => 
    selectedOrderIds.includes(order.id)
  );
  
  const allOrdersInCurrentPageSelected = paginatedOrders.length > 0 && 
    selectedOrdersInCurrentPage.length === paginatedOrders.length;
    
  const someOrdersInCurrentPageSelected = selectedOrdersInCurrentPage.length > 0 && 
    !allOrdersInCurrentPageSelected;

  const handleSelectAllInCurrentPage = () => {
    if (allOrdersInCurrentPageSelected) {
      // Désélectionner tous les éléments de la page actuelle
      const orderIdsToRemove = paginatedOrders.map(order => order.id);
      orderIdsToRemove.forEach(orderId => {
        if (selectedOrderIds.includes(orderId)) {
          onSelectOrder(orderId, false);
        }
      });
    } else {
      // Sélectionner tous les éléments de la page actuelle
      paginatedOrders.forEach(order => {
        if (!selectedOrderIds.includes(order.id)) {
          onSelectOrder(order.id, true);
        }
      });
    }
  };

  const handleSelectOrder = (orderId: string, checked: boolean) => {
    onSelectOrder(orderId, checked);
  };

  return (
    <div className="flex-1 space-y-4">
      {/* Barre de filtres et recherche */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher commandes, clients, villes..."
              value={searchTerm}
              onChange={(e) => onSearchTermChange(e.target.value)}
              className="pl-8 w-80"
            />
          </div>
          
          <Select value={ordersFilter} onValueChange={onOrdersFilterChange}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="payee">Payées</SelectItem>
              <SelectItem value="terminee">Terminées</SelectItem>
              <SelectItem value="en_attente">En attente</SelectItem>
              <SelectItem value="annulee">Annulées</SelectItem>
            </SelectContent>
          </Select>

          <Select value={orderTypeFilter} onValueChange={onOrderTypeFilterChange}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les types</SelectItem>
              <SelectItem value="abonnements">Abonnements</SelectItem>
              <SelectItem value="jetons">Jetons</SelectItem>
              <SelectItem value="mixte">Mixtes</SelectItem>
            </SelectContent>
          </Select>

          <Select value={orderPaymentFilter} onValueChange={onOrderPaymentFilterChange}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Paiement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les modes</SelectItem>
              <SelectItem value="card_cib">Carte CIB</SelectItem>
              <SelectItem value="card_visa">Carte Visa/MC</SelectItem>
              <SelectItem value="bank_transfer">Virement</SelectItem>
              <SelectItem value="edahabia">Edahabia</SelectItem>
              <SelectItem value="collective_contract">Contrat collectif</SelectItem>
              <SelectItem value="other">Autre</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button variant="outline" onClick={onExportOrders}>
          <Download className="w-4 h-4 mr-2" />
          Exporter ({filteredOrders.length})
        </Button>
      </div>

      {/* Indicateurs de résultats */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div>
          {filteredOrders.length} commande(s) trouvée(s) sur {orders.length} au total
          {selectedOrderIds.length > 0 && (
            <span className="ml-2 text-primary">
              • {selectedOrderIds.length} sélectionnée(s)
            </span>
          )}
        </div>
        <div>
          Page {currentPage} sur {totalPages} ({ordersPerPage} par page)
        </div>
      </div>

      {/* Barre d'actions groupées */}
      {selectedOrderIds.length > 0 && (
        <Card className="p-4 bg-muted/30 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="font-medium text-sm">
                {selectedOrderIds.length} commande(s) sélectionnée(s)
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearSelection}
                className="h-7 px-2"
              >
                Désélectionner
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkExport(selectedOrderIds)}
                className="h-8"
              >
                <Download className="w-4 h-4 mr-1" />
                Exporter
              </Button>
              
              <Separator orientation="vertical" className="h-6" />
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkMarkPaid(selectedOrderIds)}
                className="h-8 text-green-600 hover:text-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Marquer payées
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkMarkCompleted(selectedOrderIds)}
                className="h-8 text-blue-600 hover:text-blue-700"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Marquer terminées
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkMarkCancelled(selectedOrderIds)}
                className="h-8 text-orange-600 hover:text-orange-700"
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                Annuler
              </Button>
              
              <Separator orientation="vertical" className="h-6" />
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkDelete(selectedOrderIds)}
                className="h-8 text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Supprimer
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tableau des commandes */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allOrdersInCurrentPageSelected}
                  onCheckedChange={handleSelectAllInCurrentPage}
                  {...(someOrdersInCurrentPageSelected && { indeterminate: true })}
                />
              </TableHead>
              <TableHead>Commande</TableHead>
              <TableHead>Date création</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Mode de paiement</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Date paiement</TableHead>
              <TableHead>Facture</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedOrders.map((order) => (
              <TableRow key={order.id} className={selectedOrderIds.includes(order.id) ? 'bg-muted/30' : ''}>
                <TableCell>
                  <Checkbox
                    checked={selectedOrderIds.includes(order.id)}
                    onCheckedChange={() => handleSelectOrder(order.id, !selectedOrderIds.includes(order.id))}
                  />
                </TableCell>
                <TableCell>
                  <div className="font-mono text-sm">
                    {order.id}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {order.createdAt.toLocaleDateString('fr-FR')}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {order.createdAt.toLocaleTimeString('fr-FR', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.user.name}</div>
                    <div className="text-sm text-muted-foreground">{order.user.email}</div>
                    <div className="text-xs text-muted-foreground">{order.billingInfo.city}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getOrderTypeColor(order)}`}
                  >
                    {getOrderTypeLabel(order)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-xs">
                    {getPaymentMethodLabel(order.payment.method)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">
                    {order.summary.totalTTC.toLocaleString()} DA
                  </div>
                  <div className="text-xs text-muted-foreground">
                    HT: {order.summary.subtotalHT.toLocaleString()} DA
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={`text-xs border ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {shouldShowPaymentDate(order.status) ? (
                    order.payment.paymentDate ? (
                      <div className="text-sm">
                        {new Date(order.payment.paymentDate).toLocaleDateString('fr-FR')}
                      </div>
                    ) : (
                      <div className="text-sm text-amber-600">
                        {order.status === 'terminee' ? 'Clôturée admin' : 'Date manquante'}
                      </div>
                    )
                  ) : (
                    <span className="text-xs text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewInvoice(order)}
                    className="h-7 px-2"
                  >
                    <Receipt className="w-3 h-3 mr-1" />
                    Voir
                  </Button>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEditOrder(order)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onViewInvoice(order)}>
                        <Receipt className="w-4 h-4 mr-2" />
                        Voir facture
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onViewInvoice(order)}>
                        <Eye className="w-4 h-4 mr-2" />
                        Détails complets
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
              Précédent
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNumber = currentPage <= 3 
                  ? i + 1 
                  : currentPage >= totalPages - 2 
                  ? totalPages - 4 + i 
                  : currentPage - 2 + i;
                  
                if (pageNumber < 1 || pageNumber > totalPages) return null;
                
                return (
                  <Button
                    key={pageNumber}
                    variant={pageNumber === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange(pageNumber)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Suivant
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="text-sm text-muted-foreground">
            Affichage de {startIndex + 1} à {Math.min(startIndex + ordersPerPage, filteredOrders.length)} sur {filteredOrders.length} commandes
          </div>
        </div>
      )}
    </div>
  );
}