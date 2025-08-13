import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from "react-router-dom"
import { IconCirclePlusFilled, IconMail, type Icon, IconRefresh, IconPlus, IconCirclePercentage, IconCircle, IconPlane, IconPlusEqual, IconTagPlus, IconCashPlus, IconCurrencyDollar, IconLogout, IconLogout2 } from "@tabler/icons-react"
import React, { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link } from 'react-router-dom'

import {
  faSun,
  faMoon,
} from '@fortawesome/free-solid-svg-icons'
import AddExchangeRateModal from "../pages/Suppliers/AddExchangeRateModal";

export function SiteHeader() {
  //  const { isAuthenticated, loading, forceLogout, logout } = useAuth()
  const navigate = useNavigate()
  //  useEffect(() => {
  //              const token = localStorage.getItem('token')
  //              if (!token) {
  //                  forceLogout()
  //                  return
  //              }
   
  //              if (!isAuthenticated && !loading) {
  //                  navigate('/login', { replace: true })
  //              }
  //              const savedTheme = localStorage.getItem('theme')
  //              const html = document.documentElement
  //              if (savedTheme === 'dark') {
  //                html.classList.add('dark')
  //                setIsDark(true)
  //              } else {
  //                html.classList.remove('dark')
  //                setIsDark(false)
  //              }
  //          }, [isAuthenticated, loading, navigate, forceLogout])
  // const handleLogout = () => {
  //   logout()
  //   navigate('/login', { replace: true })
  // } 
  const [isDark, setIsDark] = useState(() => document.body.classList.contains('dark'))
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);

  const toggleTheme = () => {
    const html = document.documentElement
    if (html.classList.contains('dark')) {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDark(false)
    } else {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDark(true)
    }
  }
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" className="sm:flex cursor-pointer" onClick={() => setExchangeModalOpen(true)}>
            <div className="flex items-center gap-2">
                <IconPlus className="h-4 w-4" /> Курсы валют
            </div>
          </Button>
          <Button variant="outline" asChild size="sm" className="sm:flex cursor-pointer">
            <a>
              <IconLogout2 className="h-4 w-4" />
              Выйти
            </a>
          </Button>
        <Button
          size="icon"
          className="size-8 group-data-[collapsible=icon]:opacity-0 cursor-pointer"
          variant="outline"
          onClick={toggleTheme}
        >
          <FontAwesomeIcon icon={isDark ? faSun : faMoon} />
        </Button>
        </div>
      </div>
      <AddExchangeRateModal open={exchangeModalOpen} onClose={() => setExchangeModalOpen(false)} />
    </header>
  )
}
