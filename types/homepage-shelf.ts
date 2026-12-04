export type HomepageShelf = "flash" | "top"

export interface ShelfProduct {
  id: string
  name: string
  sku: string
  slug: string
  brand: string
  price: number
  main_image: string | null
  is_active: boolean
}

export interface ShelfItem {
  product_id: string
  sort_order: number
  product: ShelfProduct
}
