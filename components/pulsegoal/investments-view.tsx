'use client'

import { type FormEvent, useState } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { formatBRL, type FrivolityCategory, type InvestmentKind, type PersonalInvestment } from '@/lib/pulsegoal/types'

const CATEGORIES: FrivolityCategory[] = ['Comida', 'Roupas', 'Entretenimento', 'Compras', 'Outros']

const FIELD_CLASS =
  'min-w-0 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40'

const LISTS: { kind: InvestmentKind; title: string; description: string; icon: string }[] = [
  {
    kind: 'facilidade',
    title: 'Compras que facilitam minha vida',
    description: 'Coisas úteis que deixam o dia a dia mais leve.',
    icon: 'shopping_bag',
  },
  {
    kind: 'investimento',
    title: 'Investimentos em mim',
    description: 'Aprendizado, saúde e experiências que fazem você crescer.',
    icon: 'spa',
  },
]

function InvestmentList({ kind, items, onAdd, onToggle, onDelete }: {
  kind: InvestmentKind
  items: PersonalInvestment[]
  onAdd: (draft: { title: string; amount: number; kind: InvestmentKind }) => void
  onToggle: (itemId: string) => void
  onDelete: (itemId: string) => void
}) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const list = LISTS.find((entry) => entry.kind === kind)!

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedAmount = Number(amount.replace(',', '.'))
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return
    onAdd({ title: title.trim(), amount: parsedAmount, kind })
    setTitle('')
    setAmount('')
  }

  return (
    <section aria-labelledby={`investment-${kind}`} className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-md">
      <header className="flex items-start gap-gutter-sm">
        <span className="surface-icon-tactile flex size-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-primary-container text-primary">
          <span className="material-symbols-outlined" aria-hidden="true">{list.icon}</span>
        </span>
        <div>
          <h2 id={`investment-${kind}`} className="font-title text-title-md text-on-surface">{list.title}</h2>
          <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-variant">{list.description}</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)_6.5rem_2.75rem] gap-gutter-sm">
        <label className="sr-only" htmlFor={`name-${kind}`}>O que você quer adicionar</label>
        <input id={`name-${kind}`} value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} placeholder="O que você quer comprar?" className={FIELD_CLASS} />
        <label className="sr-only" htmlFor={`amount-${kind}`}>Preço em reais</label>
        <input id={`amount-${kind}`} type="number" min="0.01" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} required placeholder="R$ 0,00" className={`${FIELD_CLASS} tabular-nums`} />
        <button type="submit" aria-label={`Adicionar à lista ${list.title}`} className="inline-flex size-11 items-center justify-center rounded-md bg-primary text-on-primary transition-colors hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <span className="material-symbols-outlined" aria-hidden="true">add</span>
        </button>
      </form>

      {items.length > 0 ? (
        <ul className="divide-y divide-outline-variant">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-gutter-sm py-3 first:pt-1 last:pb-1">
              <button type="button" onClick={() => onToggle(item.id)} aria-label={item.done ? `Reabrir ${item.title}` : `Marcar ${item.title} como concluído`} aria-pressed={item.done} className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${item.done ? 'border-primary bg-primary text-on-primary' : 'border-outline text-on-surface-variant hover:border-primary'}`}>
                {item.done && <span className="material-symbols-outlined text-title-sm" aria-hidden="true">check</span>}
              </button>
              <span className={`min-w-0 flex-1 truncate font-body text-body-md ${item.done ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>{item.title}</span>
              <span className={`shrink-0 font-label text-label-lg tabular-nums ${item.done ? 'text-on-surface-variant' : 'text-primary'}`}>{formatBRL(item.amount)}</span>
              <button type="button" onClick={() => onDelete(item.id)} aria-label={`Excluir ${item.title}`} className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-on-surface-variant hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed border-outline-variant px-3 py-4 text-center font-body text-body-sm text-on-surface-variant">Sua lista começa com uma pequena ideia.</p>
      )}
    </section>
  )
}

export function InvestmentsView() {
  const { state, addPersonalInvestment, togglePersonalInvestment, deletePersonalInvestment, addPersonalExpense, deletePersonalExpense } = usePulseGoal()
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] = useState<FrivolityCategory>('Comida')
  const completedTotal = state.personalInvestments.filter((item) => item.done).reduce((sum, item) => sum + item.amount, 0)
  const expenseTotal = state.personalExpenses.reduce((sum, item) => sum + item.amount, 0)

  const handleExpenseSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amount = Number(expenseAmount.replace(',', '.'))
    if (!Number.isFinite(amount) || amount <= 0) return
    addPersonalExpense({ amount, category: expenseCategory })
    setExpenseAmount('')
  }

  return (
    <section aria-labelledby="investments-title" className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-md uppercase tracking-wide text-primary">Cuidado com você</p>
        <h1 id="investments-title" className="mt-1 font-headline text-headline-lg text-on-surface">Investimentos pessoais</h1>
        <p className="mt-1 font-body text-body-md leading-relaxed text-on-surface-variant">Acompanhe o que melhora sua vida — e compare com os gastos por impulso.</p>
      </header>

      <div className="grid grid-cols-2 gap-gutter-sm">
        <article className="rounded-xl border border-primary/40 bg-primary-container p-gutter-md">
          <p className="font-body text-body-sm text-on-primary-container">Investido em mim</p>
          <p className="mt-1 font-title text-headline-md tabular-nums text-on-primary-container">{formatBRL(completedTotal)}</p>
          <p className="mt-1 font-body text-body-sm text-on-primary-container">compras concluídas</p>
        </article>
        <article className="rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md">
          <p className="font-body text-body-sm text-on-surface-variant">Gastos por impulso</p>
          <p className="mt-1 font-title text-headline-md tabular-nums text-on-surface">{formatBRL(expenseTotal)}</p>
          <p className="mt-1 font-body text-body-sm text-on-surface-variant">{state.personalExpenses.length} {state.personalExpenses.length === 1 ? 'registro' : 'registros'}</p>
        </article>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {LISTS.map((list) => (
          <InvestmentList key={list.kind} kind={list.kind} items={state.personalInvestments.filter((item) => item.kind === list.kind)} onAdd={addPersonalInvestment} onToggle={togglePersonalInvestment} onDelete={deletePersonalInvestment} />
        ))}
      </div>

      <section aria-labelledby="expenses-title" className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-md">
        <header>
          <h2 id="expenses-title" className="font-title text-title-md text-on-surface">Gastos por impulso</h2>
          <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-variant">Só o valor e uma categoria. Sem precisar descrever a compra.</p>
        </header>
        <form onSubmit={handleExpenseSubmit} className="grid grid-cols-[minmax(0,1fr)_7rem_2.75rem] gap-gutter-sm">
          <label className="sr-only" htmlFor="expense-category">Categoria do gasto</label>
          <select id="expense-category" value={expenseCategory} onChange={(event) => setExpenseCategory(event.target.value as FrivolityCategory)} className={FIELD_CLASS}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <label className="sr-only" htmlFor="expense-amount">Valor do gasto em reais</label>
          <input id="expense-amount" type="number" min="0.01" step="0.01" inputMode="decimal" value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} required placeholder="R$ 0,00" className={`${FIELD_CLASS} tabular-nums`} />
          <button type="submit" aria-label="Registrar gasto por impulso" className="inline-flex size-11 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
          </button>
        </form>
        {state.personalExpenses.length > 0 ? (
          <ul className="divide-y divide-outline-variant">
            {state.personalExpenses.map((expense) => (
              <li key={expense.id} className="flex items-center gap-gutter-sm py-3 first:pt-1 last:pb-1">
                <span className="material-symbols-outlined text-title-md text-on-surface-variant" aria-hidden="true">receipt_long</span>
                <span className="flex-1 font-body text-body-md text-on-surface">{expense.category}</span>
                <span className="font-label text-label-lg tabular-nums text-on-surface">{formatBRL(expense.amount)}</span>
                <button type="button" onClick={() => deletePersonalExpense(expense.id)} aria-label={`Excluir gasto de ${formatBRL(expense.amount)} em ${expense.category}`} className="inline-flex size-8 items-center justify-center rounded-sm text-on-surface-variant hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-md border border-dashed border-outline-variant px-3 py-4 text-center font-body text-body-sm text-on-surface-variant">Nenhum gasto registrado por enquanto.</p>
        )}
      </section>
    </section>
  )
}
