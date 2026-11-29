import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ApiError, Product } from '../../../core/api';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-product-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      @if (loading()) {
        <p>Chargement des produits...</p>
      } @else if (errorMessage(); as error) {
        <p role="alert">{{ error }}</p>
      } @else {
        <ul>
          @for (product of products(); track product.id) {
            <li>
              <strong>{{ product.name }}</strong> — {{ product.unit_price_ht }} FCFA
              <button type="button" (click)="deleteProduct(product.id)">Supprimer</button>
            </li>
          } @empty {
            <li>Aucun produit trouvé.</li>
          }
        </ul>

        <p>{{ totalCount() }} résultat(s)</p>
      }
    </section>
  `,
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  readonly products = signal<readonly Product[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(page = 1, search = ''): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.productService
      .list({ page, search })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.products.set(response.results);
          this.totalCount.set(response.count);
        },
        error: (err: ApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }

  deleteProduct(id: string): void {
    this.productService
      .remove(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.products.update((items) => items.filter((item) => item.id !== id));
          this.totalCount.update((c) => Math.max(0, c - 1));
        },
        error: (err: ApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }
}
