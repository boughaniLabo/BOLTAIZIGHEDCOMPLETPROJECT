import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Label } from '../ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import {
  Receipt,
  Download,
  Calendar,
  Coins,
  CreditCard
} from 'lucide-react';
import { Invoice, UserInfo, Address } from '../../types';
import { getStatusColor } from '../../utils/orderUtils';
import { toast } from 'sonner';

interface InvoiceDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
  userInfo: UserInfo;
  billingAddress: Address;
  translations: any;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  open,
  onOpenChange,
  invoice,
  userInfo,
  billingAddress,
  translations: t
}) => {
  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="border-b border-border pb-4">
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <Receipt className="w-7 h-7 text-blue-600" />
            Facture {invoice.id}
          </DialogTitle>
          <DialogDescription>
            Détails de la facture du {new Date(invoice.date).toLocaleDateString('fr-FR')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* En-tête facture */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-bold text-blue-900">MISAN</h3>
                <p className="text-sm text-blue-700">Gestionnaire intelligent de documents</p>
              </div>
              <div className="text-right">
                <Badge 
                  variant="outline" 
                  className={`${getStatusColor(invoice.status)} border-current px-3 py-1 text-sm font-semibold`}
                >
                  {t[invoice.status as keyof typeof t] || invoice.status}
                </Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">Facturé à :</h4>
                <div className="text-sm text-blue-800">
                  <div className="font-medium">{userInfo.name}</div>
                  <div>{userInfo.email}</div>
                  <div>{userInfo.phone}</div>
                  <div className="mt-1">
                    <div>{billingAddress.street}</div>
                    <div>{billingAddress.postalCode} {billingAddress.city}</div>
                    <div>{billingAddress.country}</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">Informations facture :</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <div><span className="font-medium">Numéro :</span> {invoice.id}</div>
                  <div><span className="font-medium">Date :</span> {new Date(invoice.date).toLocaleDateString('fr-FR')}</div>
                  <div><span className="font-medium">Échéance :</span> {new Date(new Date(invoice.date).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                  <div><span className="font-medium">Mode de paiement :</span> {invoice.paymentMethod}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Détail des services */}
          <Card>
            <div className="p-6">
              <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                {invoice.type === 'subscription' ? (
                  <Calendar className="w-5 h-5 text-blue-600" />
                ) : (
                  <Coins className="w-5 h-5 text-yellow-600" />
                )}
                Détail des services
              </h4>
              
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-left">Description</TableHead>
                      <TableHead className="text-center">Quantité</TableHead>
                      <TableHead className="text-center">Prix unitaire</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {invoice.type === 'subscription' ? (
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-blue-600" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                              <Coins className="w-5 h-5 text-yellow-600" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium">{invoice.description}</div>
                            <div className="text-sm text-muted-foreground">
                              {invoice.type === 'subscription' 
                                ? 'Période : ' + new Date(invoice.date).toLocaleDateString('fr-FR') + ' - ' + new Date(new Date(invoice.date).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')
                                : 'Pack de jetons pour utilisation IA'
                              }
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">1</TableCell>
                      <TableCell className="text-center">{invoice.amount.toFixed(2)} €</TableCell>
                      <TableCell className="text-right font-semibold">{invoice.amount.toFixed(2)} €</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {/* Totaux */}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Sous-total :</span>
                  <span>{invoice.amount.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA (20%) :</span>
                  <span>{(invoice.amount * 0.2 / 1.2).toFixed(2)} €</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total TTC :</span>
                  <span>{invoice.amount.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Informations de paiement */}
          <Card>
            <div className="p-6">
              <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-600" />
                Informations de paiement
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Mode de paiement</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-muted-foreground" />
                    <span>{invoice.paymentMethod}</span>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Statut</Label>
                  <div className="mt-1">
                    <Badge 
                      variant="outline" 
                      className={`${getStatusColor(invoice.status)} border-current`}
                    >
                      {invoice.status === 'paid' && '✓ '}
                      {invoice.status === 'pending' && '⏳ '}
                      {invoice.status === 'overdue' && '⚠️ '}
                      {t[invoice.status as keyof typeof t] || invoice.status}
                    </Badge>
                  </div>
                </div>
                
                {invoice.status === 'paid' && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Date de paiement</Label>
                    <div className="mt-1">{new Date(invoice.date).toLocaleDateString('fr-FR')}</div>
                  </div>
                )}
                
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Référence transaction</Label>
                  <div className="mt-1 font-mono text-sm">TXN-{invoice.id.replace('INV-', '')}-{Math.random().toString(36).substr(2, 6).toUpperCase()}</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button 
              onClick={() => {
                toast.success(`Téléchargement de la facture ${invoice.id}.pdf`);
                onOpenChange(false);
              }}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger PDF
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => {
                toast.success(`Facture ${invoice.id} envoyée à ${userInfo.email}`);
                onOpenChange(false);
              }}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              Envoyer par email
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Fermer
            </Button>
          </div>

          {/* Note légale */}
          <div className="text-xs text-muted-foreground bg-muted/30 p-4 rounded-lg">
            <h5 className="font-medium mb-2">Conditions de paiement :</h5>
            <p>Paiement à réception de facture. En cas de retard de paiement, des pénalités de 3 fois le taux légal pourront être appliquées. Une indemnité forfaitaire de 40€ sera due pour frais de recouvrement.</p>
            <p className="mt-2">
              <strong>Misan SAS</strong> - RCS Paris 123 456 789 - TVA: FR12345678901<br/>
              123 Avenue des Champs-Élysées, 75008 Paris, France
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};