"use client"

import * as React from "react"
import {
  HelpCircle,
  Images,
  LayoutDashboard,
  Newspaper,
  Package,
  Settings,
  Shield,
  Users,
} from "lucide-react"

import { NavMain, type NavItem } from "@/layouts/admin-layout-components/nav-main"
import { NavUser } from "@/layouts/admin-layout-components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useAuthContext } from "@/contexts/auth-context"
import type { TMenuPermissionKey } from "@/constants/permissions"
import { MODULE_MENU } from "@/modules/_generated/menu"

type MenuGroup = {
  label: string
  items: (NavItem & { permission: TMenuPermissionKey })[]
}

const coreMenuGroups: MenuGroup[] = [
  {
    label: "Menu",
    items: [
      {
        title: "Dashboard",
        url: "/gundala-admin/d",
        icon: LayoutDashboard,
        permission: "menu.dashboard.view",
      },
    ],
  },
  {
    label: "User Management",
    items: [
      {
        title: "User",
        url: "/gundala-admin/d/user",
        icon: Users,
        permission: "menu.user.view",
      },
      {
        title: "Role",
        url: "/gundala-admin/d/role",
        icon: Shield,
        permission: "menu.role.view",
      },
    ],
  },
  {
    label: "Content Management",
    items: [
      {
        title: "Article",
        url: "/gundala-admin/d/article",
        icon: Newspaper,
        permission: "menu.article.view",
      },
      {
        title: "Gallery",
        url: "/gundala-admin/d/gallery",
        icon: Images,
        permission: "menu.gallery.view",
      },
      {
        title: "FAQ",
        url: "/gundala-admin/d/faq",
        icon: HelpCircle,
        permission: "menu.faq.view",
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        title: "Product",
        url: "/gundala-admin/d/product",
        icon: Package,
        permission: "menu.product.view",
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        title: "Settings",
        url: "/gundala-admin/d/settings",
        icon: Settings,
        permission: "menu.settings.view",
      },
    ],
  },
]

// Merges the entries of installed modules into the core menu. New groups go above "Settings".
function withModuleMenu(groups: MenuGroup[]): MenuGroup[] {
  const result = groups.map((group) => ({ ...group, items: [...group.items] }))

  for (const { group: label, ...item } of MODULE_MENU) {
    let group = result.find((candidate) => candidate.label === label)
    if (!group) {
      group = { label, items: [] }
      const settingsIndex = result.findIndex((candidate) => candidate.label === "Settings")
      result.splice(settingsIndex === -1 ? result.length : settingsIndex, 0, group)
    }
    group.items.push(item)
  }

  return result
}

const menuGroups = withModuleMenu(coreMenuGroups)

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, role, permissions } = useAuthContext()
  const can = (key: TMenuPermissionKey) => role === "admin" || (permissions ?? []).includes(key)

  const userData = {
    name: user?.name ?? "Admin",
    email: user?.email ?? "admin@example.com",
    avatar: user?.avatar_url ?? "",
  }

  const visibleGroups = menuGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) }))
    .filter((group) => group.items.length > 0)

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader />
      <SidebarContent>
        {visibleGroups.map((group) => (
          <NavMain key={group.label} label={group.label} items={group.items} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
