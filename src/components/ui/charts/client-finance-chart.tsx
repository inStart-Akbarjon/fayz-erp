import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

interface ClientFinanceChartProps {
  totalSales: number
  totalPaid: number
  totalDebt: number
}

export function ClientFinanceChart({ totalSales, totalPaid, totalDebt }: ClientFinanceChartProps) {
  const data = [
    { name: "Оплачено", value: totalPaid },
    { name: "Долг", value: totalDebt },
  ]

  const COLORS = ["#16a34a", "#dc2626"]
  const RADIAN = Math.PI / 180

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Общая финансовая статистика</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => `${value.toLocaleString()} сом`}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Всего продано</p>
            <p className="text-2xl font-bold">{totalSales.toLocaleString()} сом</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Оплачено</p>
            <p className="text-2xl font-bold text-green-600">{totalPaid.toLocaleString()} сом</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Общий долг</p>
            <p className="text-2xl font-bold text-red-600">{totalDebt.toLocaleString()} сом</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
