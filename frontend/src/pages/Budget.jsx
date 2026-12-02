import { useState, useEffect } from 'react'
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../api/budgetApi'
import { getCategories } from '../api/transactionApi'

function Budget() {
    // Selected month in YYYY-MM format (local time)
    const [yearMonth, setYearMonth] = useState(new Date().toLocaleDateString('sv-SE').slice(0, 7))
    const [budgets, setBudgets] = useState([])
    const [categories, setCategories] = useState([])
    const [error, setError] = useState('')

    // Modal state: editingBudget is null when adding a new budget
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingBudget, setEditingBudget] = useState(null)
    const [categoryId, setCategoryId] = useState('')
    const [amount, setAmount] = useState('')
    const [formError, setFormError] = useState('')

    async function loadBudgets() {
        try {
            const data = await getBudgets(yearMonth)
            setBudgets(data)
            setError('')
        } catch (err) {
            setError(err.message)
        }
    }

    // Reload budgets whenever the selected month changes
    useEffect(() => {
        loadBudgets()
    }, [yearMonth])

    // Budgets only apply to expense categories, loaded once
    useEffect(() => {
        async function loadCategories() {
            try {
                setCategories(await getCategories({ type: 'EXPENSE' }))
            } catch (err) {
                setError(err.message)
            }
        }

        loadCategories()
    }, [])

    // Hide categories that already have a budget this month (backend still returns 409 if bypassed)
    const availableCategories = categories.filter(
        (category) => !budgets.some((budget) => budget.categoryId === category.id)
    )

    function openAddModal() {
        setEditingBudget(null)
        setCategoryId('')
        setAmount('')
        setFormError('')
        setIsModalOpen(true)
    }

    function openEditModal(budget) {
        setEditingBudget(budget)
        setCategoryId(String(budget.categoryId))
        setAmount(String(budget.amount))
        setFormError('')
        setIsModalOpen(true)
    }

    function closeModal() {
        setIsModalOpen(false)
    }

    async function handleSubmit(e) {
        e.preventDefault()

        if (!editingBudget && !categoryId) {
            setFormError('カテゴリを選択してください')
            return
        }

        if (!(Number(amount) > 0)) {
            setFormError('金額は0より大きい数値を入力してください')
            return
        }

        try {
            if (editingBudget) {
                // Only the amount can change; category and month are fixed
                await updateBudget(editingBudget.id, { amount: Number(amount) })
            } else {
                await createBudget({
                    categoryId: Number(categoryId),
                    yearMonth,
                    amount: Number(amount)
                })
            }

            closeModal()
            await loadBudgets()
        } catch (err) {
            // Show the backend message (e.g. duplicate budget) inside the modal
            setFormError(err.message)
        }
    }

    async function handleDelete(budget) {
        if (!window.confirm(`「${budget.categoryName}」の予算を削除しますか?`)) {
            return
        }

        try {
            await deleteBudget(budget.id)
            await loadBudgets()
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="category-page">
            <h2>予算</h2>

            <div className="budget-header">
                <div className="budget-toolbar">
                    <label htmlFor="budget-month">表示月</label>
                    <input
                        id="budget-month"
                        type="month"
                        value={yearMonth}
                        onChange={(e) => setYearMonth(e.target.value)}
                    />
                </div>

                <button className="add-transaction-button" onClick={openAddModal}>
                    予算を追加
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            {budgets.length === 0 ? (
                <p className="budget-empty">この月の予算はまだありません</p>
            ) : (
                <div className="budget-list">
                    {budgets.map((budget) => {
                        // Share of the budget already spent; the bar never exceeds 100%
                        const percent = (budget.spent / budget.amount) * 100
                        const isOver = budget.remaining < 0

                        return (
                            <div key={budget.id} className="budget-card">
                                <div className="budget-card-header">
                                    <span className="budget-name">{budget.categoryName}</span>
                                    <span className={`budget-remaining ${isOver ? 'over' : ''}`}>
                                        残り {Number(budget.remaining).toLocaleString()}
                                    </span>
                                </div>

                                <div className="budget-bar">
                                    <div
                                        className={`budget-bar-fill ${isOver ? 'over' : ''}`}
                                        style={{ width: `${Math.min(percent, 100)}%` }}
                                    />
                                </div>

                                <div className="budget-card-footer">
                                    <span>
                                        支出 {Number(budget.spent).toLocaleString()} / 予算 {Number(budget.amount).toLocaleString()}
                                    </span>
                                    <span>{Math.round(percent)}%</span>
                                </div>

                                <div className="budget-card-actions">
                                    <button className="editing-button" onClick={() => openEditModal(budget)}>
                                        編集
                                    </button>
                                    <button className="delete-button" onClick={() => handleDelete(budget)}>
                                        削除
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="transaction-modal">
                        <div className="modal-header">
                            <h2>{editingBudget ? '予算を編集' : '予算を追加'}</h2>
                            <button className="modal-close-button" onClick={closeModal}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-field">
                                <label>対象月</label>
                                <input
                                    value={editingBudget ? editingBudget.yearMonth : yearMonth}
                                    disabled
                                />
                            </div>

                            <div className="form-field">
                                <label>カテゴリ</label>
                                {editingBudget ? (
                                    <input value={editingBudget.categoryName} disabled />
                                ) : (
                                    <select
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                    >
                                        <option value="">選択してください</option>
                                        {availableCategories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className="form-field">
                                <label>予算額</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>

                            {formError && <p className="error-message">{formError}</p>}

                            <div className="modal-actions">
                                <button type="button" className="modal-cancel-button" onClick={closeModal}>
                                    キャンセル
                                </button>
                                <button type="submit" className="modal-submit-button">
                                    保存
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Budget