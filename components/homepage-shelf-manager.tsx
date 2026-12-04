"use client"

import { useEffect, useMemo, useState } from "react"
import { GripVertical, Loader2, Search, X } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useHomepageShelf, useSaveHomepageShelf } from "@/hooks/use-homepage"
import { productKeys } from "@/hooks/use-products"
import { getProducts } from "@/lib/api/products"
import type { HomepageShelf, ShelfItem } from "@/types/homepage-shelf"
import type { Product } from "@/types/product"

const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })

function productPhoto(product: Product) {
  const primary = product.images?.find((image) => image.is_primary) ?? product.images?.[0]
  return primary?.url ?? null
}

function sameOrder(left: ShelfItem[], right: ShelfItem[]) {
  return left.map((item) => item.product_id).join("\n") === right.map((item) => item.product_id).join("\n")
}

export function HomepageShelfManager({
  section,
  title,
  description,
}: {
  section: HomepageShelf
  title: string
  description: string
}) {
  const shelf = useHomepageShelf(section)
  const saveShelf = useSaveHomepageShelf(section)
  const saved = shelf.data ?? []
  const [draft, setDraft] = useState<ShelfItem[] | null>(null)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const items = draft ?? saved
  const dirty = draft !== null && !sameOrder(draft, saved)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const products = useQuery({
    queryKey: productKeys.list({ search: debouncedSearch || undefined, page: 1, per_page: 20 }),
    queryFn: () => getProducts({ search: debouncedSearch || undefined, page: 1, per_page: 20 }),
  })

  const chosen = useMemo(() => new Set(items.map((item) => item.product_id)), [items])
  const results = products.data?.data ?? []

  const edit = (next: ShelfItem[]) => setDraft(next)

  const addProduct = (product: Product) => {
    if (chosen.has(product.id)) return
    edit([
      ...items,
      {
        product_id: product.id,
        sort_order: items.length,
        product: {
          id: product.id,
          name: product.name,
          sku: product.sku,
          slug: product.slug,
          brand: product.brand ?? "",
          price: product.price,
          main_image: productPhoto(product),
          is_active: product.is_active,
        },
      },
    ])
  }

  const moveItem = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    edit(next)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={!items.length || saveShelf.isPending} onClick={() => edit([])}>
            Clear
          </Button>
          <Button
            type="button"
            disabled={!dirty || saveShelf.isPending}
            onClick={() => saveShelf.mutate(items.map((item) => item.product_id), { onSuccess: () => setDraft(null) })}
          >
            {saveShelf.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Save order
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-lg border bg-card">
        {shelf.isLoading ? (
          <p className="flex items-center gap-2 px-5 py-10 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading products…
          </p>
        ) : shelf.isError ? (
          <p className="px-5 py-10 text-sm text-destructive">Could not load this list.</p>
        ) : items.length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted-foreground">No products yet. Search below to add some.</p>
        ) : (
          <ul>
            {items.map((item, index) => (
              <li
                key={item.product_id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (dragIndex === null || dragIndex === index) return
                  moveItem(dragIndex, index)
                  setDragIndex(index)
                }}
                onDragEnd={() => setDragIndex(null)}
                className="flex items-center gap-3 border-b px-3 py-3 last:border-b-0"
              >
                <button type="button" className="cursor-grab text-muted-foreground" aria-label={`Drag ${item.product.name}`}>
                  <GripVertical className="size-4" />
                </button>
                <span className="w-6 text-center text-xs text-muted-foreground">{index + 1}</span>
                {item.product.main_image ? (
                  <img src={item.product.main_image} alt="" className="size-12 rounded-md border object-cover" />
                ) : (
                  <div className="size-12 rounded-md border bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.product.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.product.sku || item.product.brand || "No SKU"}
                    {item.product.price ? ` · ${money.format(item.product.price)}` : ""}
                  </p>
                </div>
                {!item.product.is_active ? <Badge variant="secondary">Hidden</Badge> : null}
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${item.product.name}`} onClick={() => edit(items.filter((row) => row.product_id !== item.product_id))}>
                  <X className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3 rounded-lg border bg-card p-5">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Add a product</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="pl-9" />
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto rounded-md border">
          {products.isLoading ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">Searching…</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">No products found.</p>
          ) : (
            <ul>
              {results.map((product) => {
                const added = chosen.has(product.id)
                const photo = productPhoto(product)
                return (
                  <li key={product.id} className="flex items-center gap-3 border-b px-3 py-2 last:border-b-0">
                    {photo ? (
                      <img src={photo} alt="" className="size-10 rounded-md border object-cover" />
                    ) : (
                      <div className="size-10 rounded-md border bg-muted" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{product.sku || product.brand || "No SKU"}</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" disabled={added} onClick={() => addProduct(product)}>
                      {added ? "Added" : "Add"}
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
