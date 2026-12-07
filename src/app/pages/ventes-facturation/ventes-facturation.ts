import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ApiError,
  CustomerInvoice,
  InvoiceDocument,
  InvoicesApiService,
  Product,
  SalesApiService,
  ThirdPartiesApiService,
  ThirdParty,
} from '../../core/api';
import { FinanceService } from '../../core/finance.service';
import { FORMAT_PIPES } from '../../core/format';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';
import { SelectComponent, SelectOption } from '../../core/ui';

type SalesTab = 'invoices' | 'products' | 'ocr';

@Component({
  selector: 'app-ventes-facturation',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideIconComponent, SelectComponent, ...FORMAT_PIPES],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-primary uppercase tracking-wider"
            >
              Cycle Commercial & OCR
            </span>
            <span class="text-xs font-mono text-secondary">{{ fin.entity.name }}</span>
          </div>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface">Ventes Normalisées</h1>
          <p class="text-sm text-secondary">
            Devis, factures clients avec QR Code fiscal DGI, gestion des stocks et reconnaissance
            OCR/NLP des factures fournisseurs.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="reloadAll()"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer"
          >
            <lucide-icon name="refresh-cw" size="15" />
            <span>Actualiser l'API</span>
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase text-secondary"
              >Factures & Devis Clients</span
            >
            <lucide-icon name="receipt" size="18" class="text-primary" />
          </div>
          <p class="mt-2 tabular text-2xl font-bold text-slate-900">
            {{ customerInvoices().length }}
          </p>
          <p class="mt-1 text-xs text-secondary">
            Total TTC : {{ totalCustomerInvoicesTtc() | fcfa }}
          </p>
        </div>

        <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase text-secondary"
              >Créances & DSO (Balance Âgée)</span
            >
            <lucide-icon name="clock" size="18" class="text-brand-teal" />
          </div>
          <p class="mt-2 tabular text-2xl font-bold text-slate-900">
            {{ agingTotalReceivables() | fcfa }}
          </p>
          <p class="mt-1 text-xs text-secondary">DSO moyen : {{ agingDsoDays() }} jours</p>
        </div>

        <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase text-secondary"
              >Articles & Services Catalogue</span
            >
            <lucide-icon name="package" size="18" class="text-blue-600" />
          </div>
          <p class="mt-2 tabular text-2xl font-bold text-slate-900">{{ products().length }}</p>
          <p class="mt-1 text-xs text-secondary">Produits stockés & prestations</p>
        </div>

        <div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase text-secondary"
              >Factures Fournisseurs OCR</span
            >
            <lucide-icon name="scan-line" size="18" class="text-amber-600" />
          </div>
          <p class="mt-2 tabular text-2xl font-bold text-slate-900">
            {{ supplierInvoices().length }}
          </p>
          <p class="mt-1 text-xs text-secondary">
            Dont {{ pendingOcrCount() }} en brouillon IA à confirmer
          </p>
        </div>
      </div>

      <!-- Tabs Navigation -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          (click)="activeTab.set('invoices')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'invoices'"
          [class.text-white]="activeTab() === 'invoices'"
          [class.bg-white]="activeTab() !== 'invoices'"
          [class.text-slate-700]="activeTab() !== 'invoices'"
        >
          <lucide-icon name="receipt" size="15" />
          <span>1. Devis, Factures Clients & Avoirs ({{ customerInvoices().length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('products')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'products'"
          [class.text-white]="activeTab() === 'products'"
          [class.bg-white]="activeTab() !== 'products'"
          [class.text-slate-700]="activeTab() !== 'products'"
        >
          <lucide-icon name="package" size="15" />
          <span>2. Catalogue Articles & Stocks ({{ products().length }})</span>
        </button>

        <button
          type="button"
          (click)="activeTab.set('ocr')"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          [class.bg-primary]="activeTab() === 'ocr'"
          [class.text-white]="activeTab() === 'ocr'"
          [class.bg-white]="activeTab() !== 'ocr'"
          [class.text-slate-700]="activeTab() !== 'ocr'"
        >
          <lucide-icon name="scan-line" size="15" />
          <span>3. Factures Fournisseurs OCR/NLP ({{ supplierInvoices().length }})</span>
        </button>
      </div>

      <!-- TAB 1: CUSTOMER INVOICES / QUOTES -->
      @if (activeTab() === 'invoices') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Create Quote / Invoice Form -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">Émettre un Devis ou une Facture Client</h2>
            <p class="mt-0.5 text-xs text-secondary">Calcul automatique HT / TVA 18% / TTC</p>

            <form class="mt-4 space-y-3" (submit)="createCustomerInvoice($event)">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1"
                  >Type de document</label
                >
                <app-select
                  [options]="docTypeOptions"
                  [(ngModel)]="newInvoice.document_type"
                  name="docType"
                  size="sm"
                  searchPlaceholder="Type de document..."
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1"
                  >Client (Compte 4111)</label
                >
                <app-select
                  [options]="clientSelectOptions()"
                  [(ngModel)]="newInvoice.client"
                  name="client"
                  size="sm"
                  placeholder="Sélectionner un client..."
                  searchPlaceholder="Rechercher un client ou code 4111..."
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Date d'émission</label>
                  <input
                    type="date"
                    [(ngModel)]="newInvoice.issue_date"
                    name="issueDate"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Date d'échéance</label>
                  <input
                    type="date"
                    [(ngModel)]="newInvoice.due_date"
                    name="dueDate"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700"
                  >Désignation de la ligne</label
                >
                <input
                  type="text"
                  [(ngModel)]="newInvoice.description"
                  name="desc"
                  placeholder="Ex: Prestation d'intégration ERP"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Quantité</label>
                  <input
                    type="number"
                    [(ngModel)]="newInvoice.quantity"
                    name="qty"
                    min="1"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700"
                    >Prix Unitaire HT (FCFA)</label
                  >
                  <input
                    type="number"
                    [(ngModel)]="newInvoice.unit_price_ht"
                    name="price"
                    min="100"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                [disabled]="submitting()"
                class="w-full rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                Créer le document commercial
              </button>
            </form>
          </div>

          <!-- Customer Invoices List -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-sm font-bold text-slate-900">Devis, Factures Normalisées & Avoirs</h2>
              <span class="text-xs text-secondary"
                >{{ customerInvoices().length }} document(s)</span
              >
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Numéro / Type</th>
                    <th class="pb-2 pr-3">Client</th>
                    <th class="pb-2 pr-3">Date</th>
                    <th class="pb-2 pr-3 text-right">Montant TTC</th>
                    <th class="pb-2 pr-3">Statut</th>
                    <th class="pb-2 text-right">Actions API</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (inv of customerInvoices(); track inv.id) {
                    <tr class="hover:bg-slate-50/80">
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-900">{{ inv.invoice_number }}</div>
                        <span class="text-[10px] font-mono text-secondary">{{
                          inv.document_type_label || inv.document_type
                        }}</span>
                      </td>
                      <td class="py-3 pr-3 font-medium text-slate-800">{{ inv.client_name }}</td>
                      <td class="py-3 pr-3 text-secondary">{{ inv.issue_date }}</td>
                      <td class="py-3 pr-3 text-right font-mono font-bold text-slate-900">
                        {{ inv.total_amount_ttc }} FCFA
                      </td>
                      <td class="py-3 pr-3">
                        <span
                          class="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                          [class.bg-emerald-100]="
                            inv.status === 'PAID' || inv.status === 'VALIDATED'
                          "
                          [class.text-emerald-800]="
                            inv.status === 'PAID' || inv.status === 'VALIDATED'
                          "
                          [class.bg-amber-100]="inv.status === 'DRAFT'"
                          [class.text-amber-800]="inv.status === 'DRAFT'"
                        >
                          {{ inv.status_label || inv.status }}
                        </span>
                      </td>
                      <td class="py-3 text-right">
                        <div class="inline-flex flex-wrap justify-end gap-1">
                          @if (inv.document_type === 'QUOTE' && inv.status === 'DRAFT') {
                            <button
                              type="button"
                              (click)="convertQuoteToInvoice(inv)"
                              class="rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                              title="Convertir Devis en Facture"
                            >
                              Convertir
                            </button>
                          }
                          @if (inv.status === 'DRAFT') {
                            <button
                              type="button"
                              (click)="validateCustomerInvoice(inv)"
                              class="rounded-lg bg-teal-50 px-2 py-1 text-[11px] font-semibold text-primary hover:bg-teal-100 cursor-pointer"
                              title="Valider & Comptabiliser au journal VTE"
                            >
                              Valider VTE
                            </button>
                          }
                          @if (inv.status === 'VALIDATED' || inv.status === 'PARTIALLY_PAID') {
                            <button
                              type="button"
                              (click)="recordCustomerPayment(inv)"
                              class="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                              title="Enregistrer le règlement client"
                            >
                              Encaisser
                            </button>
                          }
                          <button
                            type="button"
                            (click)="downloadCustomerInvoicePdf(inv)"
                            class="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                            title="Télécharger PDF certifié QR DGI"
                          >
                            PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-8 text-center text-xs text-secondary">
                        Aucune facture client pour cette société. Créez un devis ou une facture à
                        gauche.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: PRODUCTS CATALOG & STOCK -->
      @if (activeTab() === 'products') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Create Product Form -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900">Nouvel Article ou Service</h2>
            <p class="mt-0.5 text-xs text-secondary">Catalogue commercial & suivi des stocks</p>

            <form class="mt-4 space-y-3" (submit)="createProduct($event)">
              <div>
                <label class="block text-xs font-semibold text-slate-700">Code / SKU</label>
                <input
                  type="text"
                  [(ngModel)]="newProduct.sku"
                  name="sku"
                  placeholder="Ex: ART-2026-01"
                  required
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700">Désignation</label>
                <input
                  type="text"
                  [(ngModel)]="newProduct.name"
                  name="name"
                  placeholder="Ex: Licence Logiciel Finança"
                  required
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <app-select
                    [options]="productTypeOptions"
                    [(ngModel)]="newProduct.product_type"
                    name="ptype"
                    size="sm"
                    searchPlaceholder="Rechercher..."
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Prix Unitaire HT</label>
                  <input
                    type="number"
                    [(ngModel)]="newProduct.unit_price_ht"
                    name="uprice"
                    min="0"
                    class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                [disabled]="submitting()"
                class="w-full rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                Ajouter au catalogue
              </button>
            </form>
          </div>

          <!-- Products Table -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-sm font-bold text-slate-900">Catalogue des Articles & Prestations</h2>
              <input
                type="search"
                [(ngModel)]="productSearch"
                (ngModelChange)="loadProducts()"
                placeholder="Rechercher SKU ou nom..."
                class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              />
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">SKU</th>
                    <th class="pb-2 pr-3">Désignation</th>
                    <th class="pb-2 pr-3">Type</th>
                    <th class="pb-2 pr-3 text-right">Prix HT</th>
                    <th class="pb-2 pr-3 text-right">Stock</th>
                    <th class="pb-2 text-right">Actions Stock</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (p of products(); track p.id) {
                    <tr class="hover:bg-slate-50/80">
                      <td class="py-3 pr-3 font-mono font-bold text-slate-900">{{ p.sku }}</td>
                      <td class="py-3 pr-3 font-medium text-slate-800">{{ p.name }}</td>
                      <td class="py-3 pr-3 text-secondary">{{ p.product_type }}</td>
                      <td class="py-3 pr-3 text-right font-mono font-semibold">
                        {{ p.unit_price_ht }} FCFA
                      </td>
                      <td class="py-3 pr-3 text-right font-mono font-bold text-primary">
                        {{ p.current_stock ?? '0' }}
                      </td>
                      <td class="py-3 text-right">
                        <div class="inline-flex gap-1">
                          <button
                            type="button"
                            (click)="adjustStock(p, 10)"
                            class="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            +10 Stock
                          </button>
                          <button
                            type="button"
                            (click)="deleteProduct(p)"
                            class="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            Suppr.
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-8 text-center text-xs text-secondary">
                        Aucun article trouvé dans le catalogue de cette société.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: SUPPLIER INVOICES OCR / NLP -->
      @if (activeTab() === 'ocr') {
        <div class="space-y-4">
          <div
            class="flex flex-col gap-3 rounded-2xl border border-dashed border-primary/40 bg-teal-50/30 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 class="text-sm font-bold text-slate-900">
                Moteur OCR & NLP d'Ingestion des Factures Fournisseurs
              </h2>
              <p class="text-xs text-secondary">
                Téléversez une facture PDF/Image unitaire ou un lot PDF multi-factures. Anti-doublon
                SHA-256 et pré-imputation SYSCOHADA (journal ACH).
              </p>
            </div>
            <div class="flex items-center gap-2">
              <label
                class="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                <lucide-icon name="cloud-upload" size="16" />
                <span>Uploader Facture OCR</span>
                <input
                  type="file"
                  class="hidden"
                  accept=".pdf,image/*"
                  (change)="onOcrFileSelected($event, false)"
                />
              </label>
              <label
                class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer"
              >
                <lucide-icon name="folder-archive" size="16" />
                <span>Bulk Upload PDF</span>
                <input
                  type="file"
                  class="hidden"
                  accept=".pdf"
                  multiple
                  (change)="onOcrFileSelected($event, true)"
                />
              </label>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-bold text-slate-900 mb-3">
              File d'attente des Factures Fournisseurs Numérisées ({{ supplierInvoices().length }})
            </h3>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="border-b border-slate-200 text-[11px] font-bold uppercase text-secondary"
                >
                  <tr>
                    <th class="pb-2 pr-3">Fichier / Hash SHA-256</th>
                    <th class="pb-2 pr-3">Fournisseur détecté (OCR)</th>
                    <th class="pb-2 pr-3">N° Facture / Date</th>
                    <th class="pb-2 pr-3">Compte Suggéré</th>
                    <th class="pb-2 pr-3 text-right">Total TTC</th>
                    <th class="pb-2 pr-3">Statut</th>
                    <th class="pb-2 text-right">Validation ACH</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (doc of supplierInvoices(); track doc.id) {
                    <tr class="hover:bg-slate-50/80">
                      <td class="py-3 pr-3">
                        <div class="font-semibold text-slate-900 truncate max-w-44">
                          {{ doc.original_filename }}
                        </div>
                        <span class="font-mono text-[10px] text-secondary"
                          >{{ doc.file_hash.slice(0, 12) }}...</span
                        >
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-bold text-slate-800">
                          {{ doc.detected_supplier_name || 'Non détecté' }}
                        </div>
                        <span class="text-[10px] text-secondary"
                          >NCC/RCCM : {{ doc.detected_tax_identifier || 'N/A' }}</span
                        >
                      </td>
                      <td class="py-3 pr-3">
                        <div class="font-mono font-semibold">
                          {{ doc.detected_invoice_number || '—' }}
                        </div>
                        <span class="text-[10px] text-secondary">{{
                          doc.detected_invoice_date || '—'
                        }}</span>
                      </td>
                      <td class="py-3 pr-3">
                        <span
                          class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-800"
                        >
                          {{ doc.suggested_account_code || '6011' }}
                        </span>
                        <div class="text-[10px] text-secondary truncate max-w-40">
                          {{ doc.suggested_account_name }}
                        </div>
                      </td>
                      <td class="py-3 pr-3 text-right font-mono font-bold text-slate-900">
                        {{ doc.total_amount_ttc || '0.00' }} FCFA
                      </td>
                      <td class="py-3 pr-3">
                        <span
                          class="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                          [class.bg-amber-100]="doc.status === 'BROUILLON'"
                          [class.text-amber-800]="doc.status === 'BROUILLON'"
                          [class.bg-emerald-100]="doc.status !== 'BROUILLON'"
                          [class.text-emerald-800]="doc.status !== 'BROUILLON'"
                        >
                          {{ doc.status_label || doc.status }}
                        </span>
                      </td>
                      <td class="py-3 text-right">
                        @if (doc.status === 'BROUILLON') {
                          <div class="inline-flex gap-1">
                            <button
                              type="button"
                              (click)="confirmOcrInvoice(doc)"
                              class="rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary/90 cursor-pointer"
                            >
                              Imputer ACH
                            </button>
                            <button
                              type="button"
                              (click)="deleteOcrInvoice(doc)"
                              class="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              Suppr.
                            </button>
                          </div>
                        } @else {
                          <span class="text-[11px] font-semibold text-emerald-700"
                            >Comptabilisée</span
                          >
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="7" class="py-8 text-center text-xs text-secondary">
                        Aucune facture fournisseur numérisée. Téléversez un PDF ou une image
                        ci-dessus.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class VentesFacturationPage implements OnInit {
  protected readonly fin = inject(FinanceService);
  private readonly salesApi = inject(SalesApiService);
  private readonly invoicesApi = inject(InvoicesApiService);
  private readonly thirdPartiesApi = inject(ThirdPartiesApiService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly activeTab = signal<SalesTab>('invoices');
  readonly submitting = signal(false);

  readonly customerInvoices = signal<readonly CustomerInvoice[]>([]);
  readonly products = signal<readonly Product[]>([]);
  readonly supplierInvoices = signal<readonly InvoiceDocument[]>([]);
  readonly clients = signal<readonly ThirdParty[]>([]);
  readonly agingData = signal<Record<string, unknown> | null>(null);

  readonly docTypeOptions: readonly SelectOption<'INVOICE' | 'QUOTE'>[] = [
    { value: 'INVOICE', label: 'Facture de vente', badge: 'INVOICE' },
    { value: 'QUOTE', label: 'Devis / Proforma', badge: 'QUOTE' },
  ];

  readonly productTypeOptions: readonly SelectOption<'GOODS' | 'SERVICE'>[] = [
    { value: 'GOODS', label: 'Marchandise / Produit', badge: 'GOODS' },
    { value: 'SERVICE', label: 'Prestation de service', badge: 'SERVICE' },
  ];

  readonly clientSelectOptions = computed<readonly SelectOption<string>[]>(() =>
    this.clients().map((c) => ({
      value: c.id,
      label: c.name,
      badge: c.code,
      keywords: `${c.code} ${c.name}`,
    })),
  );

  productSearch = '';

  newInvoice = {
    document_type: 'INVOICE' as 'INVOICE' | 'QUOTE',
    client: '',
    issue_date: new Date().toISOString().slice(0, 10),
    due_date: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
    description: 'Prestation de conseil & intégration SYSCOHADA',
    quantity: 1,
    unit_price_ht: 750_000,
  };

  newProduct = {
    sku: `ART-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    product_type: 'GOODS' as 'GOODS' | 'SERVICE',
    unit_price_ht: 150_000,
  };

  readonly totalCustomerInvoicesTtc = computed(() =>
    this.customerInvoices().reduce(
      (s, inv) => s + (parseFloat(inv.total_amount_ttc || '0') || 0),
      0,
    ),
  );

  readonly pendingOcrCount = computed(
    () => this.supplierInvoices().filter((d) => d.status === 'BROUILLON').length,
  );

  readonly agingTotalReceivables = computed(
    () => Number(this.agingData()?.['total_receivables']) || this.fin.receivablesTotal,
  );

  readonly agingDsoDays = computed(
    () => Number(this.agingData()?.['dso_days']) || Math.round(this.fin.dso),
  );

  constructor() {
    effect(() => {
      const c = this.fin.activeCompany();
      if (c && this.isBrowser) {
        this.reloadAll();
      }
    });
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.reloadAll();
    }
  }

  reloadAll(): void {
    const cid = this.fin.activeCompany()?.id;
    this.salesApi.invoicesList({ company: cid }).subscribe({
      next: (res) => this.customerInvoices.set(res.results),
    });
    this.loadProducts();
    this.invoicesApi.list({ company: cid }).subscribe({
      next: (res) => this.supplierInvoices.set(res.results),
    });
    this.thirdPartiesApi.list({ party_type: 'CLIENT' }).subscribe({
      next: (res) => {
        this.clients.set(res.results);
        if (!this.newInvoice.client && res.results[0]) {
          this.newInvoice.client = res.results[0].id;
        }
      },
    });
    this.salesApi.invoicesAgingBalanceRetrieve({ company: cid }).subscribe({
      next: (res) => this.agingData.set(res as Record<string, unknown>),
    });
  }

  loadProducts(): void {
    const cid = this.fin.activeCompany()?.id;
    this.salesApi
      .productsList({ company: cid, search: this.productSearch || undefined })
      .subscribe({
        next: (res) => this.products.set(res.results),
      });
  }

  createCustomerInvoice(event: Event): void {
    event.preventDefault();
    const cid = this.fin.activeCompany()?.id;
    if (!cid || !this.newInvoice.client) {
      this.toast.show('Veuillez sélectionner un client.', 'error', 'alert-circle');
      return;
    }

    this.submitting.set(true);
    this.salesApi
      .invoicesCreate({
        company: cid,
        client: this.newInvoice.client,
        document_type: this.newInvoice.document_type,
        issue_date: this.newInvoice.issue_date,
        due_date: this.newInvoice.due_date,
        notes: `${this.newInvoice.description} (${this.newInvoice.quantity} x ${this.newInvoice.unit_price_ht} FCFA HT)`,
      })
      .subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.reloadAll();
          this.toast.show(
            `Document ${created.invoice_number} créé avec succès (${created.total_amount_ttc} FCFA TTC).`,
            'success',
            'check-circle',
          );
        },
        error: (err: ApiError) => {
          this.submitting.set(false);
          this.toast.show(err.message, 'error', 'alert-circle');
        },
      });
  }

  convertQuoteToInvoice(inv: CustomerInvoice): void {
    this.salesApi.invoicesConvertToInvoiceCreate(inv.id, {}).subscribe({
      next: (converted) => {
        this.reloadAll();
        this.toast.show(
          `Devis converti en facture ${converted.invoice_number}.`,
          'success',
          'check-circle',
        );
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  validateCustomerInvoice(inv: CustomerInvoice): void {
    this.salesApi.invoicesValidateCreate(inv.id, {}).subscribe({
      next: () => {
        this.reloadAll();
        this.fin.refreshCurrentCompany();
        this.toast.show(
          `Facture ${inv.invoice_number} validée et comptabilisée au journal VTE !`,
          'success',
          'badge-check',
        );
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  recordCustomerPayment(inv: CustomerInvoice): void {
    this.salesApi
      .invoicesRecordPaymentCreate(inv.id, {
        amount: inv.remaining_amount || inv.total_amount_ttc,
        payment_mode: 'VIREMENT',
      })
      .subscribe({
        next: () => {
          this.reloadAll();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            `Règlement enregistré et compte 4111 lettré pour ${inv.invoice_number}.`,
            'success',
            'check-circle',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  downloadCustomerInvoicePdf(inv: CustomerInvoice): void {
    this.salesApi.invoicesDownloadPdfRetrieve(inv.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${inv.invoice_number}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast.show(`PDF certifié ${inv.invoice_number} téléchargé.`, 'success', 'download');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  createProduct(event: Event): void {
    event.preventDefault();
    const cid = this.fin.activeCompany()?.id;
    if (!cid || !this.newProduct.name.trim()) return;

    this.submitting.set(true);
    this.salesApi
      .productsCreate({
        company: cid,
        sku: this.newProduct.sku.trim(),
        name: this.newProduct.name.trim(),
        product_type: this.newProduct.product_type,
        unit_price_ht: String(this.newProduct.unit_price_ht),
        default_tax_rate: '18.00',
        syscohada_account: 51,
      })
      .subscribe({
        next: (p) => {
          this.submitting.set(false);
          this.newProduct.name = '';
          this.newProduct.sku = `ART-${Math.floor(100 + Math.random() * 900)}`;
          this.loadProducts();
          this.toast.show(`Article « ${p.name} » ajouté au catalogue.`, 'success', 'package');
        },
        error: (err: ApiError) => {
          this.submitting.set(false);
          this.toast.show(err.message, 'error', 'alert-circle');
        },
      });
  }

  adjustStock(product: Product, delta: number): void {
    this.salesApi
      .productsAdjustStockCreate(product.id, {
        adjustment_type: delta >= 0 ? 'IN' : 'OUT',
        quantity: Math.abs(delta),
        reason: 'Ajustement rapide catalogue',
      })
      .subscribe({
        next: () => {
          this.loadProducts();
          this.toast.show(`Stock de « ${product.name} » ajusté (+${delta}).`, 'success', 'check');
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
  }

  deleteProduct(product: Product): void {
    this.salesApi.productsDestroy(product.id).subscribe({
      next: () => {
        this.loadProducts();
        this.toast.show(`Article « ${product.name} » supprimé.`, 'info', 'trash-2');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  onOcrFileSelected(event: Event, isBulk: boolean): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    const cid = this.fin.activeCompany()?.id;
    if (cid) formData.append('company', cid);

    if (isBulk) {
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      this.toast.show('Bulk upload & découpage PDF OCR en cours...', 'info', 'scan-line');
      this.invoicesApi.bulkUploadCreate(formData).subscribe({
        next: () => {
          this.reloadAll();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            'Lot de factures analysé par le moteur OCR/NLP.',
            'success',
            'check-circle',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
    } else {
      formData.append('file', files[0]);
      this.toast.show(`Analyse OCR & NLP de « ${files[0].name} » en cours...`, 'info', 'scan-line');
      this.invoicesApi.uploadCreate(formData).subscribe({
        next: (doc) => {
          this.reloadAll();
          this.fin.refreshCurrentCompany();
          this.toast.show(
            `Facture analysée : ${doc.detected_supplier_name || doc.original_filename} (${doc.total_amount_ttc} FCFA).`,
            'success',
            'badge-check',
          );
        },
        error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
      });
    }
    input.value = '';
  }

  confirmOcrInvoice(doc: InvoiceDocument): void {
    this.invoicesApi.confirmCreate(doc.id, {}).subscribe({
      next: () => {
        this.reloadAll();
        this.fin.refreshCurrentCompany();
        this.toast.show(
          `Facture ${doc.detected_invoice_number || doc.original_filename} imputée au journal ACH !`,
          'success',
          'check-circle',
        );
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }

  deleteOcrInvoice(doc: InvoiceDocument): void {
    this.invoicesApi.destroy(doc.id).subscribe({
      next: () => {
        this.reloadAll();
        this.toast.show('Facture brouillon supprimée.', 'info', 'trash-2');
      },
      error: (err: ApiError) => this.toast.show(err.message, 'error', 'alert-circle'),
    });
  }
}
