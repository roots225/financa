import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  CustomerInvoice,
  CustomerInvoiceRequest,
  PaginatedCustomerInvoiceList,
  PaginatedProductList,
  PatchedCustomerInvoiceRequest,
  PatchedProductRequest,
  Product,
  ProductRequest,
} from '../generated/api-schemas.model';

/**
 * Catalogue produits/stocks, devis, factures normalisées, avoirs, règlements et balance âgée.
 * Module OpenAPI `sales` (19 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class SalesApiService extends BaseApiService {
  protected override readonly endpoint = 'sales';

  /** Lister les Devis, Factures de vente normalisées et Avoirs clients (GET /api/sales/invoices/) */
  invoicesList(params?: { readonly client?: string | null; readonly company?: string | null; readonly document_type?: string | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null; readonly status?: string | null } & QueryParams): Observable<PaginatedCustomerInvoiceList> {
    return this.get<PaginatedCustomerInvoiceList>('invoices', { params });
  }

  /** Créer un nouveau Devis ou une Facture client avec calcul automatique HT/TVA/TTC (POST /api/sales/invoices/) */
  invoicesCreate(body: CustomerInvoiceRequest): Observable<CustomerInvoice> {
    return this.post<CustomerInvoice>(body, 'invoices');
  }

  /** Consulter le détail d'un Devis, d'une Facture client ou d'un Avoir (GET /api/sales/invoices/{id}/) */
  invoicesRetrieve(id: string, params?: QueryParams): Observable<CustomerInvoice> {
    return this.get<CustomerInvoice>(`invoices/${encodeURIComponent(String(id))}`, { params });
  }

  /** Modifier un Devis ou une Facture client en brouillon (PUT /api/sales/invoices/{id}/) */
  invoicesUpdate(id: string, body: CustomerInvoiceRequest): Observable<CustomerInvoice> {
    return this.put<CustomerInvoice>(body, `invoices/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un Devis ou d'une Facture client en brouillon (PATCH /api/sales/invoices/{id}/) */
  invoicesPartialUpdate(id: string, body: PatchedCustomerInvoiceRequest): Observable<CustomerInvoice> {
    return this.patch<CustomerInvoice>(body, `invoices/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un Devis ou une Facture client en brouillon (interdit si validée) (DELETE /api/sales/invoices/{id}/) */
  invoicesDestroy(id: string): Observable<void> {
    return this.delete<void>(`invoices/${encodeURIComponent(String(id))}`);
  }

  /** Convertir un Devis (QUOTE) en Facture client (INVOICE) en 1 clic (POST /api/sales/invoices/{id}/convert-to-invoice/) */
  invoicesConvertToInvoiceCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<CustomerInvoice> {
    return this.post<CustomerInvoice>(body, `invoices/${encodeURIComponent(String(id))}/convert-to-invoice`);
  }

  /** Émettre un Avoir client (Note de Crédit) avec contre-passation VTE et réintégration en stock (POST /api/sales/invoices/{id}/create-credit-note/) */
  invoicesCreateCreditNoteCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, `invoices/${encodeURIComponent(String(id))}/create-credit-note`);
  }

  /** Télécharger le PDF certifié de la Facture normalisée (avec QR Code fiscal) (GET /api/sales/invoices/{id}/download-pdf/) */
  invoicesDownloadPdfRetrieve(id: string, params?: QueryParams): Observable<Blob> {
    return this.getBlob(`invoices/${encodeURIComponent(String(id))}/download-pdf`, { params });
  }

  /** Enregistrer un règlement client (acompte ou solde), générer l'écriture de trésorerie et lettrer le compte 4111 (POST /api/sales/invoices/{id}/record-payment/) */
  invoicesRecordPaymentCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, `invoices/${encodeURIComponent(String(id))}/record-payment`);
  }

  /** Valider définitivement la facture client, comptabiliser au journal VTE et déclencher le Miroir B2B (POST /api/sales/invoices/{id}/validate/) */
  invoicesValidateCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, `invoices/${encodeURIComponent(String(id))}/validate`);
  }

  /** Calculer la Balance Âgée dynamique des créances clients (0-30j, 31-60j, 61-90j, >90j) et le DSO (GET /api/sales/invoices/aging-balance/) */
  invoicesAgingBalanceRetrieve(params?: QueryParams): Observable<Readonly<Record<string, unknown>>> {
    return this.get<Readonly<Record<string, unknown>>>('invoices/aging-balance', { params });
  }

  /** Lister le catalogue des produits, marchandises et prestations de services (GET /api/sales/products/) */
  productsList(params?: { readonly company?: string | null; readonly is_active?: boolean | null; readonly ordering?: string | null; readonly page?: number | null; readonly product_type?: string | null; readonly search?: string | null } & QueryParams): Observable<PaginatedProductList> {
    return this.get<PaginatedProductList>('products', { params });
  }

  /** Ajouter un nouvel article ou service au catalogue (POST /api/sales/products/) */
  productsCreate(body: ProductRequest): Observable<Product> {
    return this.post<Product>(body, 'products');
  }

  /** Consulter la fiche détaillée d'un article ou service (GET /api/sales/products/{id}/) */
  productsRetrieve(id: string, params?: QueryParams): Observable<Product> {
    return this.get<Product>(`products/${encodeURIComponent(String(id))}`, { params });
  }

  /** Mettre à jour intégralement la fiche d'un produit ou service (PUT /api/sales/products/{id}/) */
  productsUpdate(id: string, body: ProductRequest): Observable<Product> {
    return this.put<Product>(body, `products/${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle d'un produit ou service (PATCH /api/sales/products/{id}/) */
  productsPartialUpdate(id: string, body: PatchedProductRequest): Observable<Product> {
    return this.patch<Product>(body, `products/${encodeURIComponent(String(id))}`);
  }

  /** Supprimer un produit ou service du catalogue (DELETE /api/sales/products/{id}/) */
  productsDestroy(id: string): Observable<void> {
    return this.delete<void>(`products/${encodeURIComponent(String(id))}`);
  }

  /** Ajuster manuellement le niveau de stock d'un article (Entrée, Sortie ou Inventaire) (POST /api/sales/products/{id}/adjust-stock/) */
  productsAdjustStockCreate(id: string, body: Readonly<Record<string, unknown>>): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, `products/${encodeURIComponent(String(id))}/adjust-stock`);
  }

}
