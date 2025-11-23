"use client"

import { IconTrendingDown, IconTrendingUp, IconWallet, IconReceipt, IconPiggy } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface FinancialStats {
  totalIncome: number
  totalExpenses: number
  profitLoss: number
  transactionCount: number
  dailyAverageIncome: number
  dailyAverageExpenses: number
}

export function FinancialSectionCards() {
  const [stats, setStats] = useState<FinancialStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats?period=month')
        if (response.ok) {
          const data = await response.json()
          setStats(data.data.summary)
        }
      } catch (error) {
        console.error('Error fetching financial stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="@container/card">
            <CardHeader>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
              <CardAction>
                <Skeleton className="h-6 w-16" />
              </CardAction>
            </CardHeader>
            <CardFooter>
              <Skeleton className="h-4 w-32" />
            </CardFooter>
          </Card>
        ))}
      </div>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const isPositive = (value: number) => value >= 0

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <IconWallet className="size-4" />
            Total Pemasukan
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats ? formatCurrency(stats.totalIncome) : 'Rp 0'}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <IconTrendingUp className="size-3" />
              +{(stats?.dailyAverageIncome || 0).toFixed(0)}/hari
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Rata-rata harian <IconTrendingUp className="size-4 text-green-600" />
          </div>
          <div className="text-muted-foreground">
            Pemasukan bulan ini
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <IconReceipt className="size-4" />
            Total Pengeluaran
          </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats ? formatCurrency(stats.totalExpenses) : 'Rp 0'}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="text-red-600 border-red-600">
              <IconTrendingDown className="size-3" />
              {(stats?.dailyAverageExpenses || 0).toFixed(0)}/hari
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Rata-rata harian <IconTrendingDown className="size-4 text-red-600" />
          </div>
          <div className="text-muted-foreground">
            Pengeluaran bulan ini
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription className="flex items-center gap-2">
            <IconPiggy className="size-4" />
            Saldo Bersih
          </CardDescription>
          <CardTitle className={`text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ${
            stats && isPositive(stats.profitLoss) ? 'text-green-600' : 'text-red-600'
          }`}>
            {stats ? formatCurrency(Math.abs(stats.profitLoss)) : 'Rp 0'}
          </CardTitle>
          <CardAction>
            <Badge
              variant={stats && isPositive(stats.profitLoss) ? "default" : "destructive"}
              className={stats && isPositive(stats.profitLoss) ? "bg-green-600" : "bg-red-600"}
            >
              {stats && isPositive(stats.profitLoss) ? (
                <>
                  <IconTrendingUp className="size-3" />
                  Profit
                </>
              ) : (
                <>
                  <IconTrendingDown className="size-3" />
                  Defisit
                </>
              )}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {stats && isPositive(stats.profitLoss) ? (
              <>Keuangan sehat <IconTrendingUp className="size-4 text-green-600" /></>
            ) : (
              <>Perlu evaluasi <IconTrendingDown className="size-4 text-red-600" /></>
            )}
          </div>
          <div className="text-muted-foreground">
            Selisih pemasukan dan pengeluaran
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Transaksi</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats?.transactionCount || 0}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {stats ? Math.round(stats.transactionCount / 30) : 0}/hari
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Aktivitas transaksi bulan ini
          </div>
          <div className="text-muted-foreground">
            Total semua transaksi
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}