import { FinancialSectionCards } from "@/components/financial-section-cards"
import { FinancialChart } from "@/components/financial-chart"
import { RecentTransactions } from "@/components/recent-transactions"

export default function Page() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <FinancialSectionCards />
        <div className="px-4 lg:px-6">
          <FinancialChart />
        </div>
        <div className="px-4 lg:px-6">
          <RecentTransactions />
        </div>
      </div>
    </div>
  )
}