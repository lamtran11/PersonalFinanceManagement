import { useState, useEffect } from 'react'
import { getCategories } from '../api/transactionApi'
import { createCategory, updateCategory, deleteCategory } from '../api/categoryApi'

function Categories() {
    const [categories, setCategories] = useState([])

    // Modal and form state (shared by the add and edit flows)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [name, setName] = useState('')
    const [type, setType] = useState('EXPENSE')
    const [errorMessage, setErrorMessage] = useState('')

    // null = adding a new category, otherwise the category being edited
    const [editingCategory, setEditingCategory] = useState(null)

    // Errors from actions outside the modal (delete)
    const [pageErrorMessage, setPageErrorMessage] = useState('')    

    async function loadCategories() {
        try {
            const data = await getCategories()
            setCategories(data)
        } catch (error) {
            console.error('Failed to load categories:', error)
        }
    }

    // Load the list once when the page opens
    useEffect(() => {
        loadCategories()
    }, [])

    // Clear the form and leave edit mode, so the next modal starts clean
    function resetForm() {
        setName('')
        setType('EXPENSE')
        setErrorMessage('')
        setEditingCategory(null)
    }

    function openAddModal() {
        resetForm()
        setIsModalOpen(true)
    }

    // Prefill the form with the selected category
    function openEditModal(category) {
        setEditingCategory(category)
        setName(category.name)
        setType(category.type)
        setErrorMessage('')
        setIsModalOpen(true)
    }

    function closeModal() {
        resetForm()
        setIsModalOpen(false)
    }

    async function handleSubmit() {
        // Validate on the client: Spring's default 400 body is raw JSON
        if (name.trim() === '') {
            setErrorMessage('Category name is required')
            return
        }

        const payload = { name: name.trim(), type }

        try {
            if (editingCategory === null) {
                await createCategory(payload)
            } else {
                await updateCategory(editingCategory.id, payload)
            }

            await loadCategories()

            // Close only on success, so the input stays when the backend rejects it
            closeModal()
        } catch (error) {
            // Show the backend message (e.g. 409 duplicate name)
            setErrorMessage(error.message)
        }
    }

    async function handleDelete(category) {
    // Ask first: deleting cannot be undone
    if (!window.confirm(`Delete category '${category.name}'?`)) {
        return
    }

    setPageErrorMessage('')

    try {
        await deleteCategory(category.id)
        await loadCategories()
    } catch (error) {
        // e.g. 409 when transactions still use this category
        setPageErrorMessage(error.message)
    }
}

    const expenseCategories = categories.filter(
        (category) => category.type === 'EXPENSE'
    )
    const incomeCategories = categories.filter(
        (category) => category.type === 'INCOME'
    )

function renderCategoryItem(category) {
    return (
        <div className="category-item" key={category.id}>
            <p>{category.name}</p>

            <div className="transaction-actions">
                <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(category)}
                >
                    削除
                </button>

                <button
                    type="button"
                    className="editing-button"
                    onClick={() => openEditModal(category)}
                >
                    編集
                </button>
            </div>
        </div>
    )
}

    return (
        <div className="category-page">
            <div className="transaction-header">
                <h2>カテゴリ管理</h2>

                <button
                    type="button"
                    className="add-transaction-button"
                    onClick={openAddModal}
                >
                    + カテゴリを追加
                </button>
            </div>

            {pageErrorMessage && (
                <p className="error-message">{pageErrorMessage}</p>
            )}

            {isModalOpen && (
                <div className="modal-overlay" onClick={closeModal}>
                    {/* stopPropagation: clicking inside the modal must not close it */}
                    <div
                        className="transaction-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>
                                {editingCategory === null
                                    ? 'カテゴリを追加'
                                    : 'カテゴリを編集'}
                            </h2>

                            <button
                                type="button"
                                className="modal-close-button"
                                onClick={closeModal}
                            >
                                ×
                            </button>
                        </div>

                        <label className="form-field">
                            Type
                            <select
                                value={type}
                                onChange={(event) => setType(event.target.value)}
                            >
                                <option value="INCOME">Income</option>
                                <option value="EXPENSE">Expense</option>
                            </select>
                        </label>

                        <label className="form-field">
                            Name
                            <input
                                type="text"
                                placeholder="e.g. 食費, 趣味"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                            />
                        </label>

                        {errorMessage && (
                            <p className="error-message">{errorMessage}</p>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-cancel-button"
                                onClick={closeModal}
                            >
                                キャンセル
                            </button>

                            <button
                                type="button"
                                className="modal-submit-button"
                                onClick={handleSubmit}
                            >
                                {editingCategory === null ? '追加する' : '保存する'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="category-group">
                <h3>Expense</h3>
                {expenseCategories.length === 0 ? (
                    <p className="empty-message">No categories.</p>
                ) : (
                    expenseCategories.map(renderCategoryItem)
                )}
            </div>

            <div className="category-group">
                <h3>Income</h3>
                {incomeCategories.length === 0 ? (
                    <p className="empty-message">No categories.</p>
                ) : (
                    incomeCategories.map(renderCategoryItem)
                )}
            </div>
        </div>
    )
}

export default Categories