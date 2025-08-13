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
            .get('/api/productStocks')
            .then(res => setProducts(res.data))
            .catch(err => setError(err.message))

        // Получаем курс валют
        axios
            .get(`/api/exchange-rates?date=${today}`)
            .then(res => {
                const rateData = Array.isArray(res.data) ? res.data[0] : res.data
                setExchangeRates(rateData)
            })
            .catch(() => setExchangeRates({}))
            .finally(() => setLoading(false))
    }, [])

    // Подсчет суммы в сомах
    const getSumTJS = product => {
        const { price, quantity, currency } = product
        const rate = exchangeRates[currency] || 1
        return (Number(price) * Number(quantity) * Number(rate)).toFixed(2)
    }

    const getPriceTJS = product => {
        const { price, currency } = product
        const rate = exchangeRates[currency] || 1
        return (Number(price) * Number(rate)).toFixed(2)
    }

    const totalSumTJS = products.reduce((acc, product) => {
        const sum = parseFloat(getSumTJS(product))
        return acc + (isNaN(sum) ? 0 : sum)
    }, 0)

    const todayRate = exchangeRates['USD']

    const exportToPDF = () => {
        const docDefinition = {
            content: [
                {
                    text: `Курс ${todayRate}`,
                    style: 'header',
                },
                {
                  table: {
                    headerRows: 1,
                    widths: ['*', '*', '*', '*', '*', '*', '*'],
                    body: [
                      ['Код', 'Цвет', 'Вес', 'Длина', 'Остаток', 'Толщина', 'Цена'],
                      ...products.map(p => [
                        p.productUniqueKey,
                        p.color,
                        p.weight,
                        p.quantity,
                        p.remaining.toFixed(2),
                        p.thickness.toFixed(2),
                        `${getPriceTJS(p)} сом`,
                      ]),
                    ],
                  },
                },
                {
                    text: `Дата ${today}`,
                    style: 'subtitle',
                },
              ],
              defaultStyle: {
                font: 'Roboto',
            },
            styles: {
                header: {
                    fontSize: 16,
                    bold: true,
                    margin: [0, 0, 0, 10],
                },
                subtitle: {
                    fontSize: 14,
                    bold: true,
                    margin: [400, 10, 0, 0],
                },
            },
        }

        pdfMake.createPdf(docDefinition).download(`products-${today}.pdf`)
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
                                            <TableHead>Код</TableHead>
                                            <TableHead>Кол-во</TableHead>
                                            <TableHead>Вес</TableHead>
                                            <TableHead>Длина</TableHead>
                                            <TableHead>Остаток</TableHead>
                                            <TableHead>Сумма в TJS</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {products.map((product, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{product.productUniqueKey}</TableCell>
                                                <TableCell>
                                                    {product.quantity} {product.unit}
                                                </TableCell>
                                                <TableCell>{product.weight}</TableCell>
                                                <TableCell>{product.quantity}</TableCell>
                                                <TableCell>{product.remaining.toFixed(2)}</TableCell>
                                                <TableCell>{getPriceTJS(product)} сом</TableCell>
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
