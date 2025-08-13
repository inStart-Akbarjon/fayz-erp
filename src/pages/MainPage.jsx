import React, { useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { ChartAreaInteractive } from "@/components/custom-ui/chart-area-interactive"
import { DataTable } from "@/components/custom-ui/data-table"
import { Layout } from "@/layout/Layout"
import { SectionCards } from "@/components/custom-ui/section-cards"

import data from "../data.json"

const MainPage = () => {
    useEffect(() => {
        
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in')
                    }
                })
            },
            { threshold: 0.1 },
        )

        document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el))
    }, [])

    return (
      <Layout>
        <div className="main-container">
            <div className="flex flex-1 flex-col">
              <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                  <SectionCards />
                  <div className="px-4 lg:px-6">
                    <ChartAreaInteractive />
                    <p className='mt-5 text-gray-400'> © 2025 Файз Сохтмон. Разработано <span className="font-bold text-gray-300">Fayz-Innovation</span></p>
                  </div>
                </div>
              </div>
            </div>           
        </div>
      </Layout>
    )
}

export default MainPage
