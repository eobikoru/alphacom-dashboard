"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  PackagePlus,
  FolderTree,
  BarChart3,
  X,
  Image,
  Megaphone,
  MessageSquare,
  Newspaper,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { getAdminInfo } from "@/lib/auth"
import { useDashboardStats } from "@/hooks/use-dashboard"
import { useDashboardAccess } from "@/components/dashboard-access"

interface NavItem {
  name: string
  href: string
  icon: LucideIcon
  badge?: string
}

const storeNavigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Products",
    href: "/products",
    icon: Package,
    badge: "dynamic", // Will be replaced with actual count
  },
  {
    name: "Add Product",
    href: "/products/add",
    icon: Plus,
  },
  {
    name: "Bulk Upload",
    href: "/products/bulk",
    icon: PackagePlus,
  },
  {
    name: "Categories",
    href: "/categories",
    icon: FolderTree,
  },
  {
    name: "Banners",
    href: "/banners",
    icon: Image,
  },
  {
    name: "Flash Sales",
    href: "/homepage/flash-sales",
    icon: Zap,
  },
  {
    name: "Top Sales",
    href: "/homepage/top-sales",
    icon: TrendingUp,
  },
  {
    name: "Promotions",
    href: "/promotions",
    icon: Megaphone,
  },
  {
    name: "WhatsApp promotion",
    href: "/whatsapp-promotion",
    icon: MessageSquare,
  },
  {
    name: "Orders",
    href: "/orders",
    icon: ShoppingCart,
  },
  {
    name: "Customers",
    href: "/customers",
    icon: Users,
  },
]

const settingsNavigation: NavItem = {
  name: "Settings",
  href: "/settings",
  icon: Settings,
}

function isItemActive(pathname: string, href: string) {
  if (href === "/blog") return pathname === "/blog" || pathname.startsWith("/blog/")
  return pathname === href
}

interface AdminSidebarProps {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function AdminSidebar({ mobileOpen = false, onMobileClose }: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [adminInfo, setAdminInfo] = useState<any>(null)
  const pathname = usePathname()
  const access = useDashboardAccess()

  const { data: dashboardStats } = useDashboardStats(access.ready && !access.blogAuthorOnly)

  const navigation: NavItem[] = access.blogAuthorOnly
    ? [{ name: "Blog", href: "/blog", icon: Newspaper }]
    : [
        ...storeNavigation,
        ...(access.canManageBlog ? [{ name: "Blog", href: "/blog", icon: Newspaper }] : []),
      ]

  const secondaryNavigation = access.blogAuthorOnly ? [] : [settingsNavigation]

  useEffect(() => {
    setAdminInfo(getAdminInfo())
  }, [])

  return (
    <div
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 fixed left-0 top-0 z-40",
        collapsed ? "w-16" : "w-64",
        "max-md:translate-x-0 max-md:shadow-xl",
        !mobileOpen && "max-md:-translate-x-full",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 p-4 border-b border-sidebar-border flex-shrink-0">
        {collapsed ? (
          <img src="/alphacom-mark.png" alt="AlphaCom" className="size-8 object-contain" />
        ) : (
          <img src="/alphacom-logo.png" alt="AlphaCom Tech & Gadgets" className="h-11 w-auto max-w-[168px] object-contain object-left" />
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8 p-0 hidden md:flex"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
          {onMobileClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMobileClose}
              className="text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8 p-0 md:hidden"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = isItemActive(pathname, item.href)
            const badgeValue = item.badge === "dynamic" ? dashboardStats?.total_products : item.badge

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => onMobileClose?.()}
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all group relative",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className={cn("flex-shrink-0 w-4 h-4", !collapsed && "mr-3")} />
                {!collapsed && (
                  <>
                    <span className="flex-1">{item.name}</span>
                    {badgeValue && (
                      <Badge variant={isActive ? "secondary" : "outline"} className="ml-auto text-xs font-semibold">
                        {badgeValue}
                      </Badge>
                    )}
                  </>
                )}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                    {badgeValue && (
                      <span className="ml-2 px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-xs">
                        {badgeValue}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            )
          })}
        </nav>

        {secondaryNavigation.length > 0 && <Separator className="my-4 bg-sidebar-border" />}

        <nav className="space-y-1">
          {secondaryNavigation.map((item) => {
            const isActive = isItemActive(pathname, item.href)
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => onMobileClose?.()}
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all group relative",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className={cn("flex-shrink-0 w-4 h-4", !collapsed && "mr-3")} />
                {!collapsed && <span>{item.name}</span>}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      {!collapsed && adminInfo && (
        <div className="p-4 border-t border-sidebar-border flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center shadow-md">
              <span className="text-xs font-bold text-white">{adminInfo.username?.substring(0, 2).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">{adminInfo.username}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">{adminInfo.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
