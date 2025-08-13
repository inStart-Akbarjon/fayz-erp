import React, { useEffect, useState } from 'react'
import axios from '@/api/axiosInstance'
import { format } from 'date-fns'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Layout } from '@/layout/Layout'
import pdfMake from 'pdfmake/build/pdfmake'
import { vfs } from './vfs_fonts.js'
import { Button } from '@/components/ui/button'
import { IconDownload } from '@tabler/icons-react'
pdfMake.vfs = vfs

export default function AllProductValueTable() {
    const [products, setProducts] = useState([])
    const [exchangeRates, setExchangeRates] = useState({})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const today = format(new Date(), 'dd-MM-yyyy')

    useEffect(() => {
        setLoading(true)
        // Получаем все продукты без agreementId
        axios
            .get('/api/sales')            
            .then(res => setProducts(res.data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
          }, [])

    const todayRate = exchangeRates['USD']

    const exportToPDF = () => {
        const docDefinition = {
            content: [
                {
                    table: {
                        headerRows: 1,
                        widths: ['*', '*', '*', '*', '*', '*'],
                        body: [
                            ['Создан', 'Категория', 'Код', 'Кол-во', 'Цена', 'Выручка'],
                            ...products.map(p => [
                                format(new Date(p.createdAt), 'dd-MM-yyyy'),
                                p.category,
                                p.productUniqueKey,
                                `${p.quantity} м`,
                                `${p.salePriceTJS} с`,
                                p.revenueTJS,
                            ]),
                        ],
                    },
                },
                {
                    text: `Дата отчета: ${today}`,
                    style: 'subtitle',
                },
            ],
            defaultStyle: {
                font: 'Roboto',
            },
            styles: {
                subtitle: {
                    fontSize: 14,
                    bold: true,
                    margin: [350, 10, 0, 0],
                },
            },
        }

        pdfMake.createPdf(docDefinition).download(`client-products-${today}.pdf`)
    }

    return (
        <Layout>
            <Card className="m-6">
                <CardHeader>
                    <div className="flex justify-end">
                        <Button onClick={exportToPDF} className="cursor-pointer" variant="outline">
                            Скачать PDF
                            <IconDownload></IconDownload>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div>Загрузка...</div>
                    ) : error ? (
                        <div>Ошибка: {error}</div>
                    ) : (
                        <>
                            <div className="rounded-md border overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Клиент</TableHead>
                                            <TableHead>Категория</TableHead>
                                            <TableHead>Код</TableHead>
                                            <TableHead>Кол-во</TableHead>
                                            <TableHead>Цена</TableHead>
                                            <TableHead>Выручка</TableHead>
                                            <TableHead>Курс</TableHead>
                                            <TableHead>Создан</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {products.map((product, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{product.clientId?.name}</TableCell>
                                                <TableCell>{product.category}</TableCell>
                                                <TableCell>{product.productUniqueKey}</TableCell>
                                                <TableCell>{product.quantity}</TableCell>
                                                <TableCell>{product.salePriceTJS}</TableCell>
                                                <TableCell>{product.revenueTJS.toFixed(2)}</TableCell>
                                                <TableCell>{product.saleExchangeRate}</TableCell>
                                                <TableCell>{format(new Date(product.createdAt), 'dd-MM-yyyy')}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </Layout>
    )
}
