import { api } from "../axios"
import type { HomepageShelf, ShelfItem, ShelfProduct } from "@/types/homepage-shelf"

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function text(value: unknown) {
  return typeof value === "string" ? value : ""
}

function shelfProduct(value: unknown, fallbackId: string): ShelfProduct {
  const record = asRecord(value) ?? {}
  const price = Number(record.price)
  return {
    id: text(record.id) || fallbackId,
    name: text(record.name) || "Product",
    sku: text(record.sku),
    slug: text(record.slug),
    brand: text(record.brand),
    price: Number.isFinite(price) ? price : 0,
    main_image: text(record.main_image) || null,
    is_active: record.is_active !== false,
  }
}

function shelfItems(payload: unknown): ShelfItem[] {
  const root = asRecord(payload)
  const rows = Array.isArray(payload) ? payload : Array.isArray(root?.data) ? root.data : []
  return rows
    .map((row, index) => {
      const record = asRecord(row)
      if (!record) return null
      const productId = text(record.product_id) || text(asRecord(record.product)?.id)
      if (!productId) return null
      const order = Number(record.sort_order)
      return {
        product_id: productId,
        sort_order: Number.isFinite(order) ? order : index,
        product: shelfProduct(record.product, productId),
      }
    })
    .filter((item): item is ShelfItem => item !== null)
    .sort((left, right) => left.sort_order - right.sort_order)
}

const pathFor = (section: HomepageShelf) => `/api/v1/admin/homepage/${section === "flash" ? "flash-sales" : "top-sales"}`

export const getHomepageShelf = async (section: HomepageShelf): Promise<ShelfItem[]> => {
  const { data } = await api.get(pathFor(section))
  return shelfItems(data)
}

export const saveHomepageShelf = async (section: HomepageShelf, productIds: string[]): Promise<ShelfItem[]> => {
  const { data } = await api.put(pathFor(section), { product_ids: productIds })
  const saved = shelfItems(data)
  if (saved.length > 0 || productIds.length === 0) return saved
  return getHomepageShelf(section)
}
