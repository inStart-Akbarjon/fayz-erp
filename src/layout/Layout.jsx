import React from "react";
import { AppSidebar } from "@/components/custom-ui/app-sidebar"
import { SiteHeader } from "@/components/custom-ui/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Toaster } from "sonner";

export const Layout = ({ children, title }) => {
  return (
    <SidebarProvider
      style={{
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
      }}
  >
      <AppSidebar variant="inset" />
      <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
              <div className="@container/main flex flex-1 flex-col gap-2">
                  {children}
              </div>
          </div>
      </SidebarInset>
      <Toaster />
  </SidebarProvider>
  );
};
