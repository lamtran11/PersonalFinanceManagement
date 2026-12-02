import { getErrorMessage } from './categoryApi'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const API_BUDGETS = `${API_BASE_URL}/api/budgets`

// GET /api/budgets?yearMonth=2026-12
// Each item already contains spent and remaining, calculated by the backend.
export async function getBudgets(yearMonth) {
  const response = await fetch(
    `${API_BUDGETS}?yearMonth=${encodeURIComponent(yearMonth)}`
  )

  if (!response.ok) {
    throw new Error('予算の取得に失敗しました')
  }

  return response.json()
}

// POST /api/budgets
// payload: { categoryId, yearMonth, amount }
// The backend rejects non-expense categories and duplicates (409).
export async function createBudget(payload) {
  const response = await fetch(API_BUDGETS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, '予算の作成に失敗しました')
    )
  }

  return response.json()
}

// PUT /api/budgets/{id}
// payload: { amount } only. Category and month cannot be changed.
export async function updateBudget(id, payload) {
  const response = await fetch(`${API_BUDGETS}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, '予算の更新に失敗しました')
    )
  }

  return response.json()
}

// DELETE /api/budgets/{id}
// Returns nothing: the backend answers 204 without a body.
export async function deleteBudget(id) {
  const response = await fetch(`${API_BUDGETS}/${id}`, {
    method: 'DELETE'
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, '予算の削除に失敗しました')
    )
  }
}
