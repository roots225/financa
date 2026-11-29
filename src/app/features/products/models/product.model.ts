export interface Product {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly price: number;
  readonly stock: number;
  readonly imageUrl?: string;
}

export interface CreateProductDto {
  readonly name: string;
  readonly sku: string;
  readonly price: number;
  readonly stock: number;
}

export type UpdateProductDto = Partial<CreateProductDto>;

export interface ProductFilter {
  readonly search?: string;
  readonly minPrice?: number;
  readonly page?: number;
  readonly perPage?: number;
}
