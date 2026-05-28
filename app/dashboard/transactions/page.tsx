import { createClient } from '@/lib/supabase/server'
import TransactionTable from '@/components/transactions/transaction-table'

export default async function TransactionsPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name')

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#f5f5f5]">Transactions</h1>
        <p className="text-sm text-[#888] mt-0.5">All time · editable inline</p>
      </div>
      <TransactionTable categories={categories ?? []} />
    </div>
  )
}
