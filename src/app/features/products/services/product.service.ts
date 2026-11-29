import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseApiService,
  PaginatedResponse,
  Product,
  ProductRequest,
  PatchedProductRequest,
} from '../../../core/api';
import { ProductFilter } from '../models/product.model';

/** Service métier dédié au catalogue produits FINANÇA (`/api/sales/products/`). */
@Injectable({ providedIn: 'root' })
export class ProductService extends BaseApiService {
  protected override readonly endpoint = 'sales/products';

  /** Liste paginée DRF avec filtrage (les valeurs vides/undefined sont ignorées). */
  list(filter: ProductFilter = {}): Observable<PaginatedResponse<Product>> {
    return this.getPaginated<Product>('', {
      params: {
        search: filter.search,
        page: filter.page ?? 1,
      },
    });
  }

  /** Récupère un produit par identifiant UUID. */
  getById(id: string): Observable<Product> {
    return this.get<Product>(id);
  }

  /** Crée un produit au catalogue. */
  create(payload: ProductRequest): Observable<Product> {
    return this.post<Product, ProductRequest>(payload);
  }

  /** Met à jour partiellement un produit. */
  update(id: string, payload: PatchedProductRequest): Observable<Product> {
    return this.patch<Product, PatchedProductRequest>(payload, id);
  }

  /** Supprime un produit. */
  remove(id: string): Observable<void> {
    return this.delete<void>(id);
  }
}
