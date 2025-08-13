import React from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'

const DashboardLayout = () => {
    const { logout } = useAuth()

    return (
        <SidebarProvider>
            <div className="flex h-screen">
                <AppSidebar />
                <SidebarInset className="flex-1">
                    <nav className="flex h-16 items-center justify-between border-b px-4">
                        <div className="font-semibold">Fayz CRM</div>
                        <Button
                            onClick={logout}
                            variant="outline"
                        >
                            Выйти
                        </Button>
                    </nav>
                    <main className="flex-1 overflow-auto p-4">
                        <Outlet />
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    )
}

export default DashboardLayout
