import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParams } from '../models/api-response.model';
import { BaseApiService } from '../services/base-api.service';
import {
  InvoiceConfirmRequest,
  InvoiceDocument,
  InvoiceDocumentRequest,
  PaginatedInvoiceDocumentList,
  PatchedInvoiceDocumentRequest,
} from '../generated/api-schemas.model';

/**
 * Factures fournisseurs numérisées, OCR/NLP, bulk upload PDF et imputation ACH.
 * Module OpenAPI `invoices` (10 endpoints).
 */
@Injectable({ providedIn: 'root' })
export class InvoicesApiService extends BaseApiService {
  protected override readonly endpoint = 'invoices';

  /** Lister les factures fournisseurs numérisées avec filtrage multi-critères (GET /api/invoices/) */
  list(params?: { readonly company?: string | null; readonly date_from?: string | null; readonly date_to?: string | null; readonly invoice_number?: string | null; readonly is_posted?: boolean | null; readonly max_ttc?: number | null; readonly min_confidence?: number | null; readonly min_ttc?: number | null; readonly ordering?: string | null; readonly page?: number | null; readonly search?: string | null; readonly status?: number | null; readonly status_code?: string | null; readonly status_id?: number | null; readonly supplier?: string | null; readonly tax_identifier?: string | null } & QueryParams): Observable<PaginatedInvoiceDocumentList> {
    return this.get<PaginatedInvoiceDocumentList>('', { params });
  }

  /** Créer manuellement une fiche de document facture (métadonnées JSON) (POST /api/invoices/) */
  create(body: InvoiceDocumentRequest): Observable<InvoiceDocument> {
    return this.post<InvoiceDocument>(body, '');
  }

  /** Consulter le détail d'une facture numérisée et ses métadonnées extraites par OCR/NLP (GET /api/invoices/{id}/) */
  retrieve(id: string, params?: QueryParams): Observable<InvoiceDocument> {
    return this.get<InvoiceDocument>(`${encodeURIComponent(String(id))}`, { params });
  }

  /** Modifier les métadonnées extraites d'une facture (avant validation comptable) (PUT /api/invoices/{id}/) */
  update(id: string, body: InvoiceDocumentRequest): Observable<InvoiceDocument> {
    return this.put<InvoiceDocument>(body, `${encodeURIComponent(String(id))}`);
  }

  /** Mise à jour partielle des champs d'une facture numérisée (PATCH /api/invoices/{id}/) */
  partialUpdate(id: string, body: PatchedInvoiceDocumentRequest): Observable<InvoiceDocument> {
    return this.patch<InvoiceDocument>(body, `${encodeURIComponent(String(id))}`);
  }

  /** Supprimer une facture brouillon (interdit si déjà comptabilisée) (DELETE /api/invoices/{id}/) */
  destroy(id: string): Observable<void> {
    return this.delete<void>(`${encodeURIComponent(String(id))}`);
  }

  /** Confirmer les données extraites et générer l'écriture ACH équilibrée (POST /api/invoices/{id}/confirm/) */
  confirmCreate(id: string, body: InvoiceConfirmRequest): Observable<InvoiceDocument> {
    return this.post<InvoiceDocument>(body, `${encodeURIComponent(String(id))}/confirm`);
  }

  /** Ingestion par lot (Bulk Upload) avec découpeur intelligent de PDF (POST /api/invoices/bulk-upload/) */
  bulkUploadCreate(body: FormData): Observable<Readonly<Record<string, unknown>>> {
    return this.post<Readonly<Record<string, unknown>>>(body, 'bulk-upload');
  }

  /** Lister les statuts disponibles du workflow de traitement des factures (GET /api/invoices/statuses/) */
  statusesRetrieve(params?: QueryParams): Observable<InvoiceDocument> {
    return this.get<InvoiceDocument>('statuses', { params });
  }

  /** Ingérer une facture numérisée (PDF / Image) et déclencher l'extraction OCR & NLP (POST /api/invoices/upload/) */
  uploadCreate(body: FormData): Observable<InvoiceDocument> {
    return this.post<InvoiceDocument>(body, 'upload');
  }

}
