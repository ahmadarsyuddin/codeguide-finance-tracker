"use client"

import { useState, useEffect } from "react"
import { IconReceipt, IconTrendingUp, IconTrendingDown, IconEye } from "@tabler/icons-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface RecentTransaction {
  id: string
  amount: number
  description: string
  type: 'income' | 'expense'
  date: string
  categoryName: string
  categoryColor: string
  categoryIcon?: string
}

export function RecentTransactions() {
  const [transactions, setTransactions] = useState<RecentTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch('/api/dashboard/stats')
        if (response.ok) {
          const data = await response.json()
          setTransactions(data.data.recentTransactions || [])
        }
      } catch (error) {
        console.error('Error fetching recent transactions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-24" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!transactions.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconReceipt className="size-5" />
            Transaksi Terbaru
          </CardTitle>
          <CardDescription>5 transaksi terakhir Anda</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <IconReceipt className="size-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">Belum ada transaksi</p>
          <p className="text-sm text-muted-foreground text-center">Mulai dengan menambahkan transaksi pertama Anda</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IconReceipt className="size-5" />
              Transaksi Terbaru
            </CardTitle>
            <CardDescription>5 transaksi terakhir Anda</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/transactions">
              <IconEye className="size-4 mr-2" />
              Lihat Semua
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-3 rounded-lg border bg-background/50 hover:bg-background transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: transaction.categoryColor }}
                />
                <div className="space-y-1">
                  <p className="font-medium text-sm leading-none">
                    {transaction.description || transaction.categoryName}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge
                      variant={transaction.type === 'income' ? 'default' : 'secondary'}
                      className={`text-xs ${
                        transaction.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </Badge>
                    <span>{transaction.categoryName}</span>
                    <span>•</span>
                    <span>{formatDate(transaction.date)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
                {transaction.type === 'income' ? (
                  <IconTrendingUp className="size-4 text-green-600 flex-shrink-0" />
                ) : (
                  <IconTrendingDown className="size-4 text-red-600 flex-shrink-0" />
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}