// MoneyActionsLayout.jsx
import { Outlet, Link } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Layout } from "@/layout/Layout";

export default function MoneyActionsLayout() {
  return (
    <Layout title={`Денежные действия`} description={`Управление денежными действиями`}> 
    <div className="p-4">
      <Card>
        <CardHeader>
          <CardTitle>Денежные действия</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Link className="text-blue-600 hover:underline" to="debts">Долги сотрудников</Link>
          <Link className="text-blue-600 hover:underline" to="expenses">Расходы</Link>
          <Link className="text-blue-600 hover:underline" to="prepayments">Передоплаты</Link>
        </CardContent>
      </Card>

      <div className="mt-6">
        <Outlet /> {/* Здесь будут отображаться компоненты выбранного подраздела */}
      </div>
    </div>
    </Layout>
  )
}
