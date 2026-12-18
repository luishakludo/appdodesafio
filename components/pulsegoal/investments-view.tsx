'use client'

import { type FormEvent, useMemo, useState } from 'react'
import { ModalShell } from '@/components/pulsegoal/modal-shell'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { formatBRL, type FrivolityCategory, type InvestmentKind, type PersonalInvestment } from '@/lib/pulsegoal/types'

const CATEGORIES: FrivolityCategory[] = ['Comida', 'Roupas', 'Entretenimento', 'Compras', 'Outros']

const FIELD_CLASS =
  'min-w-0 rounded-xl border border-outline-variant bg-surface-container-low px-3 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40'

const LISTS: { kind: InvestmentKind; label: string }[] = [
  { kind: 'investimento', label: 'Investir em mim' },
  { kind: 'facilidade', label: 'Facilidades' },
]

function InvestmentItems({ items, onToggle, onDelete }: {
  items: PersonalInvestment[]
  onToggle: (itemId: string) => void
  onDelete: (itemId: string) => void
}) {
  if (items.length === 0) {
    return (
      <p className="px-1 py-6 text-center font-body text-body-md text-on-surface-variant">
        Sua lista está vazia.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-outline-variant" aria-label="Compras planejadas">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 items-center gap-3 py-4 first:pt-1 last:pb-1">
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            aria-label={item.done ? `Reabrir ${item.title}` : `Marcar ${item.title} como concluído`}
            aria-pressed={item.done}
            className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${item.done ? 'border-primary bg-primary text-on-primary' : 'border-outline text-on-surface-variant hover:border-primary'}`}
          >
            {item.done && <span className="material-symbols-outlined" aria-hidden="true">check</span>}
          </button>
          <span className={`min-w-0 flex-1 break-words font-body text-body-md leading-relaxed ${item.done ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
            {item.title}
          </span>
          <span className={`shrink-0 font-label text-label-lg tabular-nums ${item.done ? 'text-on-surface-variant' : 'text-primary'}`}>
            {formatBRL(item.amount)}
          </span>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Excluir ${item.title}`}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined" aria-hidden="true">delete</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function InvestmentsView() {
  const { state, addPersonalInvestment, togglePersonalInvestment, deletePersonalInvestment, addPersonalExpense, deletePersonalExpense } = usePulseGoal()
  const [activeKind, setActiveKind] = useState<InvestmentKind>('investimento')
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] = useState<FrivolityCategory>('Comida')
  const filteredItems = useMemo(
    () => state.personalInvestments.filter((item) => item.kind === activeKind && !item.done),
    [state.personalInvestments, activeKind],
  )
  const completedItems = useMemo(
    () => state.personalInvestments.filter((item) => item.kind === activeKind && item.done),
    [state.personalInvestments, activeKind],
  )
  const totalInvested = state.personalInvestments
    .filter((item) => item.done)
    .reduce((sum, item) => sum + item.amount, 0)
  const expenseTotal = state.personalExpenses.reduce((sum, item) => sum + item.amount, 0)

  const handleInvestmentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedAmount = Number(amount.replace(',', '.'))
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return
    addPersonalInvestment({ title: title.trim().toLocaleUpperCase('pt-BR'), amount: parsedAmount, kind: activeKind })
    setTitle('')
    setAmount('')
    setIsAdding(false)
  }

  const handleExpenseSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedAmount = Number(expenseAmount.replace(',', '.'))
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return
    addPersonalExpense({ amount: parsedAmount, category: expenseCategory })
    setExpenseAmount('')
  }

  return (
    <section aria-labelledby="investments-title" className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <span className="surface-icon-tactile flex size-12 shrink-0 items-center justify-center rounded-2xl border border-outline-variant bg-primary-container text-primary">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">savings</span>
        </span>
        <h1 id="investments-title" className="font-headline text-headline-lg text-on-surface">Meu porquinho</h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] lg:items-start">
      <section aria-label="Lista de compras" className="surface-tactile flex flex-col gap-4 rounded-2xl border border-outline-variant p-4">
        <div className="grid grid-cols-2 rounded-xl bg-surface-container-low p-1" role="group" aria-label="Tipo de compra">
          {LISTS.map((list) => {
            const selected = activeKind === list.kind
            return (
              <button
                key={list.kind}
                type="button"
                onClick={() => setActiveKind(list.kind)}
                aria-pressed={selected}
                className={`flex min-h-11 items-center justify-center rounded-lg px-2 text-center font-label text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected ? 'bg-surface-container-high text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                {list.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-end justify-between gap-3 rounded-xl bg-surface-container-low px-4 py-3">
          <div>
            <p className="font-body text-body-sm text-on-surface-variant">Total investido em mim</p>
            <p className="font-title text-headline-md tabular-nums text-on-surface">{formatBRL(totalInvested)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-container-low px-4 font-label text-label-lg text-on-surface transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          Adicionar compra
        </button>

        <InvestmentItems
          items={filteredItems}
          onToggle={togglePersonalInvestment}
          onDelete={deletePersonalInvestment}
        />

        {completedItems.length > 0 && (
          <details className="border-t border-outline-variant pt-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-label text-label-md text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
              <span>Concluídas ({completedItems.length})</span>
              <span className="material-symbols-outlined" aria-hidden="true">expand_more</span>
            </summary>
            <InvestmentItems
              items={completedItems}
              onToggle={togglePersonalInvestment}
              onDelete={deletePersonalInvestment}
            />
          </details>
        )}
      </section>

      <details className="rounded-2xl border border-outline-variant bg-surface-container-low">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
          <span className="font-label text-label-lg text-on-surface">Gastos por impulso</span>
          <span className="flex items-center gap-2">
            <span className="font-body text-body-sm tabular-nums text-on-surface-variant">{formatBRL(expenseTotal)}</span>
            <span className="material-symbols-outlined text-on-surface-variant" aria-hidden="true">expand_more</span>
          </span>
        </summary>
        <div className="flex flex-col gap-3 border-t border-outline-variant p-4">
          <form onSubmit={handleExpenseSubmit} className="grid grid-cols-[minmax(0,1fr)_6rem_2.75rem] gap-2">
            <label className="sr-only" htmlFor="expense-category">Categoria do gasto</label>
            <select id="expense-category" value={expenseCategory} onChange={(event) => setExpenseCategory(event.target.value as FrivolityCategory)} className={FIELD_CLASS}>
              {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <label className="sr-only" htmlFor="expense-amount">Valor do gasto em reais</label>
            <input id="expense-amount" type="number" min="0.01" step="0.01" inputMode="decimal" value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} required placeholder="R$" className={`${FIELD_CLASS} tabular-nums`} />
            <button type="submit" aria-label="Registrar gasto" className="inline-flex size-12 items-center justify-center self-center rounded-xl border border-outline-variant bg-surface-container-high text-on-surface transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="material-symbols-outlined" aria-hidden="true">add</span>
            </button>
          </form>
          {state.personalExpenses.length > 0 ? (
            <ul className="divide-y divide-outline-variant" aria-label="Gastos registrados">
              {state.personalExpenses.map((expense) => (
                <li key={expense.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                  <span className="min-w-0 flex-1 font-body text-body-md text-on-surface">{expense.category}</span>
                  <span className="font-label text-label-lg tabular-nums text-on-surface">{formatBRL(expense.amount)}</span>
                  <button type="button" onClick={() => deletePersonalExpense(expense.id)} aria-label={`Excluir gasto de ${formatBRL(expense.amount)} em ${expense.category}`} className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <span className="material-symbols-outlined" aria-hidden="true">delete</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant">Nenhum gasto registrado.</p>
          )}
        </div>
      </details>
      </div>

      {isAdding && (
        <ModalShell titleId="investment-modal-title" onClose={() => setIsAdding(false)}>
          <header>
            <h2 id="investment-modal-title" className="font-headline text-headline-md text-on-surface">Adicionar compra</h2>
          </header>
          <form onSubmit={handleInvestmentSubmit} className="flex flex-col gap-3">
            <label className="sr-only" htmlFor="investment-name">Nome da compra</label>
            <input
              id="investment-name"
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={100}
              placeholder="O que você quer comprar?"
              className={`${FIELD_CLASS} uppercase`}
            />
            <label className="sr-only" htmlFor="investment-amount">Valor em reais</label>
            <input
              id="investment-amount"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
              placeholder="Valor em R$"
              className={`${FIELD_CLASS} tabular-nums`}
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setIsAdding(false)} className="min-h-11 rounded-lg border border-outline-variant px-4 font-label text-label-md text-on-surface">Cancelar</button>
              <button type="submit" className="min-h-11 rounded-lg bg-primary px-4 font-label text-label-md text-on-primary">Salvar</button>
            </div>
          </form>
        </ModalShell>
      )}
    </section>
  )
}
