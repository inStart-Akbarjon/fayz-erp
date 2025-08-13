import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BadgeCheck, AlertCircle } from "lucide-react"

interface FinanceChartProps {
  totalSum: number
  paidSum: number
  debtSum: number
}

export function FinanceChart({ totalSum, paidSum, debtSum }: FinanceChartProps) {
  const paidPercentage = (paidSum / totalSum) * 100
  const debtPercentage = (debtSum / totalSum) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Финансовая сводка
          {debtSum > 0 ? (
            <AlertCircle className="text-destructive h-5 w-5" />
          ) : (
            <BadgeCheck className="text-success h-5 w-5" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Общая сумма</span>
            <span className="text-xl font-bold">{totalSum}c.</span>
          </div>
          <Progress value={100} className="h-3" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Оплачено</span>
            <div className="text-right">
              <span className="text-xl font-bold">{paidSum}c.</span>
              <span className="text-sm text-muted-foreground ml-2">
                ({paidPercentage.toFixed(1)}%)
              </span>
            </div>
          </div>
          <div className="relative w-full">
            <Progress 
              value={paidPercentage} 
              className="h-3"
            >
              <div 
                className="h-full bg-success transition-all" 
                style={{ width: `${paidPercentage}%` }}
              />
            </Progress>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Долг</span>
            <div className="text-right">
              <span className="text-xl font-bold">{debtSum}c.</span>
              <span className="text-sm text-muted-foreground ml-2">
                ({debtPercentage.toFixed(1)}%)
              </span>
            </div>
          </div>
          <div className="relative w-full">
            <Progress 
              value={debtPercentage} 
              className="h-3"
            >
              <div 
                className="h-full bg-destructive transition-all" 
                style={{ width: `${debtPercentage}%` }}
              />
            </Progress>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-success" />
            <span className="text-sm">Оплачено</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-destructive" />
            <span className="text-sm">Долг</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
