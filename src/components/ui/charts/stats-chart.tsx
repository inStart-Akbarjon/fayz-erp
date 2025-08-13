import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BadgeCheck, AlertCircle } from "lucide-react"

interface StatsChartProps {
  title?: string;
  mainLabel?: string;
  // Backwards compatibility props
  totalSales?: number;
  totalPaid?: number;
  totalDebt?: number;
  // New structure props
  values?: {
    total: number;
    used: number;
    remaining: number;
  };
  labels?: {
    used: string;
    remaining: string;
  };
  formatSuffix?: string;
  revenueMode?: boolean;
}

export function StatsChart({ 
  title = "Статистика",
  mainLabel = "Всего",
  totalSales,
  totalPaid,
  totalDebt,
  values,
  labels = {
    used: "Использовано",
    remaining: "Остаток"
  },
  formatSuffix = "",
  revenueMode = false
}: StatsChartProps) {
  
  // Convert legacy props to new format if they exist
  const chartValues = values || {
    total: totalSales || 0,
    used: totalPaid || 0,
    remaining: totalDebt || 0
  };

  // Calculate percentages with fallback to 0
  const usedPercentage = chartValues.total ? (chartValues.used / chartValues.total) * 100 : 0;
  const remainingPercentage = chartValues.total ? (chartValues.remaining / chartValues.total) * 100 : 0;

  const formatter = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {title}
          {revenueMode ? (
            chartValues.remaining > 0 ? (
              <BadgeCheck className="text-success h-5 w-5" />
            ) : (
              <AlertCircle className="text-destructive h-5 w-5" />
            )
          ) : (
            chartValues.remaining > 0 ? (
              <BadgeCheck className="text-success h-5 w-5" />
            ) : (
              <AlertCircle className="text-destructive h-5 w-5" />
            )
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{mainLabel}</span>
              <span className="text-xl font-bold">
                {formatter.format(chartValues.total)}{formatSuffix}
              </span>
            </div>
            <Progress value={100} className="h-2" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{labels.used}</span>
              <div className="text-right">
                <span className="text-xl font-bold text-muted-foreground">
                  {formatter.format(chartValues.used)}{formatSuffix}
                </span>
                <span className="text-sm text-muted-foreground ml-2">
                  ({usedPercentage.toFixed(1)}%)
                </span>
              </div>
            </div>
            <Progress value={usedPercentage} className="h-2">
              <div 
                className="h-full bg-muted transition-all" 
                style={{ width: `${usedPercentage}%` }}
              />
            </Progress>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{labels.remaining}</span>
              <div className="text-right">
                <span className={`text-xl font-bold ${revenueMode ? "text-success" : "text-primary"}`}>
                  {formatter.format(chartValues.remaining)}{formatSuffix}
                </span>
                <span className="text-sm text-muted-foreground ml-2">
                  ({remainingPercentage.toFixed(1)}%)
                </span>
              </div>
            </div>
            <Progress value={remainingPercentage} className="h-2">
              <div 
                className={`h-full transition-all ${revenueMode ? "bg-success" : "bg-primary"}`}
                style={{ width: `${remainingPercentage}%` }}
              />
            </Progress>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">{mainLabel}</p>
            <p className="text-lg font-bold">
              {formatter.format(chartValues.total)}{formatSuffix}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">{labels.used}</p>
            <p className="text-lg font-bold text-muted-foreground">
              {formatter.format(chartValues.used)}{formatSuffix}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">{labels.remaining}</p>
            <p className={`text-lg font-bold ${revenueMode ? "text-success" : "text-primary"}`}>
              {formatter.format(chartValues.remaining)}{formatSuffix}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
