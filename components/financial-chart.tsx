"use client"

import * as React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

interface MonthlyTrend {
  month: string
  income: number
  expenses: number
  profitLoss: number
}

interface CategoryBreakdown {
  categoryName: string
  totalAmount: number
  percentage: number
  categoryColor: string
}

interface FinancialChartData {
  monthlyTrend: MonthlyTrend[]
  categoryBreakdown: CategoryBreakdown[]
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C']

export function FinancialChart() {
  const [data, setData] = useState<FinancialChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [chartType, setChartType] = useState<'bar' | 'pie' | 'line'>('bar')
  const [period, setPeriod] = useState<'month' | 'year' | 'all'>('month')

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/dashboard/stats?period=${period}`)
        if (response.ok) {
          const result = await response.json()
          setData(result.data)
        }
      } catch (error) {
        console.error('Error fetching financial chart data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [period])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  if (loading) {
    return (
      <Card className="@container/card">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!data || (!data.monthlyTrend.length && !data.categoryBreakdown.length)) {
    return (
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Analisis Keuangan</CardTitle>
          <CardDescription>Tidak ada data untuk ditampilkan</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">Mulai dengan menambahkan transaksi Anda</p>
        </CardContent>
      </Card>
    )
  }

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data.monthlyTrend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(1)}jt`} />
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), '']}
          labelFormatter={(label) => `Bulan ${label}`}
        />
        <Bar dataKey="income" fill="#10B981" name="Pemasukan" />
        <Bar dataKey="expenses" fill="#EF4444" name="Pengeluaran" />
      </BarChart>
    </ResponsiveContainer>
  )

  const renderLineChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data.monthlyTrend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(1)}jt`} />
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), '']}
          labelFormatter={(label) => `Bulan ${label}`}
        />
        <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} name="Pemasukan" />
        <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2} name="Pengeluaran" />
        <Line type="monotone" dataKey="profitLoss" stroke="#3B82F6" strokeWidth={2} name="Profit/Loss" />
      </LineChart>
    </ResponsiveContainer>
  )

  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data.categoryBreakdown}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ categoryName, percentage }) => `${categoryName} ${percentage.toFixed(1)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="totalAmount"
        >
          {data.categoryBreakdown.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.categoryColor || COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [formatCurrency(value), 'Jumlah']} />
      </PieChart>
    </ResponsiveContainer>
  )

  return (
    <Card className="@container/card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Analisis Keuangan</CardTitle>
            <CardDescription>
              {chartType === 'pie' ? 'Distribusi Pengeluaran per Kategori' : 'Tren Pemasukan vs Pengeluaran'}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={chartType} onValueChange={(value: 'bar' | 'pie' | 'line') => setChartType(value)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bar">Bar Chart</SelectItem>
                <SelectItem value="line">Line Chart</SelectItem>
                <SelectItem value="pie">Pie Chart</SelectItem>
              </SelectContent>
            </Select>
            <Select value={period} onValueChange={(value: 'month' | 'year' | 'all') => setPeriod(value)}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Bulan</SelectItem>
                <SelectItem value="year">Tahun</SelectItem>
                <SelectItem value="all">Semua</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {chartType === 'bar' && renderBarChart()}
        {chartType === 'line' && renderLineChart()}
        {chartType === 'pie' && renderPieChart()}
      </CardContent>
    </Card>
  )
}