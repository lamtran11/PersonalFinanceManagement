const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const API_CATEGORIES = `${API_BASE_URL}/api/categories`

// Read the plain-text message sent by the backend (404, 409, ...).
// Fall back to a generic message when the body is empty or unreadable.
// Exported so other API modules (e.g. budgetApi) can reuse it.
export async function getErrorMessage(response, fallbackMessage) {
  try {
    const text = await response.text()
    return text || fallbackMessage
  } catch {
    return fallbackMessage
  }
}

// POST /api/categories
// Throws an Error carrying the backend message (e.g. duplicate name -> 409).
export async function createCategory(category) {
  const response = await fetch(API_CATEGORIES, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(category)
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'カテゴリの作成に失敗しました')
    )
  }

  return response.json()
}

// PUT /api/categories/{id}
// The backend rejects duplicate names and type changes on categories in use.
export async function updateCategory(id, category) {
  const response = await fetch(`${API_CATEGORIES}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(category)
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'カテゴリの更新に失敗しました')
    )
  }

  return response.json()
}

// DELETE /api/categories/{id}
// Returns nothing: the backend answers 204 without a body.
export async function deleteCategory(id) {
  const response = await fetch(`${API_CATEGORIES}/${id}`, {
    method: 'DELETE'
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'カテゴリの削除に失敗しました')
    )
  }
}
