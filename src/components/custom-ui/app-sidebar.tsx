import * as React from "react"
import { Link } from "react-router-dom"
import {
  IconArrowLeftRight,
  IconAutomaticGearbox,
  IconAutomation,
  IconBuildings,
  IconBuildingStore,
  IconBuildingWarehouse,
  IconBusinessplan,
  IconCamera,
  IconChartBar,
  IconCoin,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUserBolt,
  IconUsers,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/custom-ui/nav-documents"
import { NavMain } from "@/components/custom-ui/nav-main"
import { NavSecondary } from "@/components/custom-ui/nav-secondary"
import { NavUser } from "@/components/custom-ui/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Box, Boxes } from "lucide-react"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Главная страница",
      url: "/",
      icon: IconDashboard,
    },
    {
      title: "Клиенты",
      url: "/clients",
      icon: IconUsers,
    },
    {
      title: "Бонусы",
      url: "/bonus-rate",
      icon: IconCoin,
    },
    {
      title: "Денежные действия",
      url: "/money-actions",
      icon: IconCoin,
    },
    {
      title: "Склад",
      url: "/suppliers",
      icon: Boxes,
    },
    {
      title: "Все продукты",
      url: "/all-product-value-table",
      icon: Boxes,
    },
    {
      title: "Все проданные продукты",
      url: "/all-products-value-table",
      icon: Box,
    },
    {
      title: "Отчеты склада",
      url: "/warehouse-reports",
      icon: IconReport,
    },
      {
        title: "Расширенные отчеты",
        url: "/advanced-reports",
        icon: IconChartBar,
      },
      {
        title: "Комплексный анализ",
        url: "/comprehensive-reports",
        icon: IconReport,
      },
    {
      title: "Сотрудники",
      url: "/employees",
      icon: IconUsers,
    },
    {
      title: "Денежные действии",
      url: "/expenses",
      icon: IconCoin,
    },
    {
      title: "Права доступа",
      url: "/permissions",
      icon: IconSettings,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link to="/dashboard">
                <IconBuildings className="!size-5" />
                <span className="text-base font-semibold">Fayz ERP</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {/* <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
