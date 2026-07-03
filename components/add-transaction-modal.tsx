'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, TrendingUp, TrendingDown, DollarSign, Tag, Calendar, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCreateTransaction, useUpdateTransaction, Transaction } from '@/lib/hooks/useTransactions'
import { useCategories } from '@/lib/hooks/useCategories'
import { toast } from 'sonner'

interface AddTransactionModalProps {
  isOpen: boolean
  onClose: () => void
  editTransaction?: Transaction | null
}

const formSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.preprocess((val) => Number(val), z.number().positive('Amount must be greater than 0')),
  category: z.string().min(1, 'Category is required'),
  date: z.string().min(1, 'Date is required'),
  description: z.string().default(''),
  paymentMethod: z.string().default('Cash'),
  notes: z.string().default(''),
  tags: z.array(z.string()).default([]),
  location: z.string().default(''),
})

type FormValues = z.infer<typeof formSchema>

export default function AddTransactionModal({ isOpen, onClose, editTransaction }: AddTransactionModalProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const createMutation = useCreateTransaction()
  const updateMutation = useUpdateTransaction()

  // Fetch categories dynamically
  const { data: categoryList = [], isLoading: isLoadingCategories } = useCategories(type)

  const isEdit = !!editTransaction

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'expense',
      amount: undefined,
      category: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      paymentMethod: 'UPI',
      notes: '',
      tags: [],
      location: '',
    },
  })

  // Prefill when editing
  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type)
      reset({
        type: editTransaction.type,
        amount: editTransaction.amount,
        category: editTransaction.category,
        date: new Date(editTransaction.date).toISOString().split('T')[0],
        description: editTransaction.description || editTransaction.merchant,
        paymentMethod: editTransaction.paymentMethod,
        notes: editTransaction.notes || '',
        tags: editTransaction.tags || [],
        location: editTransaction.location || '',
      })
    } else {
      setType('expense')
      reset({
        type: 'expense',
        amount: undefined,
        category: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        paymentMethod: 'UPI',
        notes: '',
        tags: [],
        location: '',
      })
    }
  }, [editTransaction, reset])

  // Sync state type to form value type
  useEffect(() => {
    setValue('type', type)
  }, [type, setValue])

  const onSubmit = async (values: any) => {
    try {
      const payload = {
        merchant: values.description || 'General',
        description: values.description,
        category: values.category,
        amount: values.amount,
        type: values.type,
        paymentMethod: values.paymentMethod,
        status: editTransaction?.status || 'completed',
        date: new Date(values.date).toISOString(),
        notes: values.notes,
        tags: values.tags,
        location: values.location,
      }

      if (isEdit && editTransaction) {
        await updateMutation.mutateAsync({
          id: editTransaction.id,
          data: payload,
        })
        toast.success('Transaction updated successfully')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Transaction added successfully')
      }
      reset()
      onClose()
    } catch {
      toast.error(isEdit ? 'Failed to update transaction' : 'Failed to add transaction')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl shadow-black/60 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">{isEdit ? 'Edit Transaction' : 'Add Transaction'}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{isEdit ? 'Modify your transaction details' : 'Track your income & expenses'}</p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 flex items-center justify-center hover:bg-muted rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Type toggle */}
          <div className="flex gap-2 bg-muted border border-border rounded-xl p-1">
            {(['expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all capitalize',
                  type === t
                    ? t === 'income'
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {t}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Amount</label>
            <div className={cn(
              'flex items-center rounded-xl border bg-muted transition-all focus-within:ring-1',
              type === 'income'
                ? 'border-emerald-500/30 focus-within:border-emerald-500/50 focus-within:ring-emerald-500/20'
                : 'border-red-500/30 focus-within:border-red-500/50 focus-within:ring-red-500/20'
            )}>
              <DollarSign className="w-4 h-4 text-muted-foreground ml-3 flex-shrink-0" />
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                {...register('amount')}
                className="flex-1 bg-transparent px-3 py-3.5 text-foreground text-lg font-bold placeholder:text-muted-foreground/50 outline-none tabular-nums"
              />
            </div>
            {errors.amount && (
              <p className="text-red-400 text-xs mt-1.5">{errors.amount.message?.toString()}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select
                {...register('category')}
                disabled={isLoadingCategories}
                className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-3.5 text-foreground text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
              >
                <option value="">{isLoadingCategories ? 'Loading categories...' : 'Select a category'}</option>
                {categoryList.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
            {errors.category && (
              <p className="text-red-400 text-xs mt-1.5">{errors.category.message?.toString()}</p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Payment Method</label>
            <select
              {...register('paymentMethod')}
              className="w-full bg-muted border border-border rounded-xl px-4 py-3.5 text-foreground text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer"
            >
              <option value="UPI">UPI</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Cash">Cash</option>
              <option value="Wallet">Wallet</option>
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="date"
                {...register('date')}
                className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-3.5 text-foreground text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all"
              />
            </div>
            {errors.date && (
              <p className="text-red-400 text-xs mt-1.5">{errors.date.message?.toString()}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Merchant Name / Note</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
              <textarea
                placeholder="Merchant name (e.g. Swiggy, Netflix) or note..."
                {...register('description')}
                rows={2}
                className="w-full bg-muted border border-border rounded-xl pl-10 pr-4 py-3 text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all border border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50',
                type === 'income'
                  ? 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-emerald-500/30'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/30'
              )}
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
