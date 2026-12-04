import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getHomepageShelf, saveHomepageShelf } from "@/lib/api/homepage"
import type { HomepageShelf } from "@/types/homepage-shelf"

export const homepageKeys = {
  all: ["homepage-shelf"] as const,
  section: (section: HomepageShelf) => [...homepageKeys.all, section] as const,
}

function errorMessage(error: unknown, fallback: string) {
  const detail = (error as { response?: { data?: { detail?: unknown; message?: unknown } } })?.response?.data
  if (typeof detail?.message === "string" && detail.message.trim()) return detail.message
  if (typeof detail?.detail === "string" && detail.detail.trim()) return detail.detail
  return fallback
}

export const useHomepageShelf = (section: HomepageShelf) => {
  return useQuery({
    queryKey: homepageKeys.section(section),
    queryFn: () => getHomepageShelf(section),
  })
}

export const useSaveHomepageShelf = (section: HomepageShelf) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (productIds: string[]) => saveHomepageShelf(section, productIds),
    onSuccess: (items) => {
      queryClient.setQueryData(homepageKeys.section(section), items)
      toast.success(items.length ? "Order saved" : "List cleared")
    },
    onError: (error: unknown) => {
      toast.error(errorMessage(error, "Could not save this list"))
    },
  })
}
