//fetch(API_URL): gửi HTTP GET đến Spring Boot.
//response.ok: kiểm tra request có thành công không.
//response.json(): chuyển response JSON thành object JavaScript.
//async/await: giúp xử lý request bất đồng bộ.
// const API_URL = 'http://localhost:8080/api/transactions'
// const API_CATEGORIES = 'http://localhost:8080/api/categories'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const API_URL = `${API_BASE_URL}/api/transactions`
const API_CATEGORIES = `${API_BASE_URL}/api/categories`

export async function getTransactions({
  page = 0,
  size = 10,
  sortBy = 'transactionDate',
  direction = 'desc',
  type = '',
  startDate = '',
  endDate = ''
} = {}) {
  // Your implementation
  const params = new URLSearchParams()

  // Add page, size, sortBy, direction
  // Add type, startDate, endDate only if they have values
  params.set('page', page)
  params.set('size', size)
  params.set('sortBy', sortBy)
  params.set('direction', direction)

  if (type) {
    params.set('type', type)
  }
  if (startDate) {
    params.set('startDate', startDate)
  }
  if (endDate) {
    params.set('endDate', endDate)
  }

  const url = `${API_URL}?${params.toString()}`

  const response = await fetch(url)
  
  if (!response.ok) {
    throw new Error('Failed to fetch transactions')
  }

  return response.json()
}



export async function createTransaction(transaction) {
  const response = await fetch(API_URL, {
    // Complete the request configuration
    method: 'POST',
    //Báo cho backend biết dữ liệu gửi lên là JSON
    headers: {
      'Content-Type':'application/json'
    },
    //Chuyển JavaScript object thành JSON string
    body: JSON.stringify(transaction)
  })

  // Check response status
  if(!response.ok) {
    throw new Error('Failed to create transaction')
  }

  // Return the created transaction
  return response.json()
}


export async function updateTransaction(id, transaction) {
  // Implement PUT request here
  const response = await fetch(`${API_URL}/${id}`, {
    // Complete the request configuration
    method: 'PUT',
    //Báo cho backend biết dữ liệu gửi lên là JSON
    headers: {
      'Content-Type':'application/json'
    },
    //Chuyển JavaScript object thành JSON string
    body: JSON.stringify(transaction)
  })
  // Check response status
  if(!response.ok) {
    throw new Error('Failed to update transaction')
  }

  // Return the created transaction
  return response.json()
}


export async function deleteTransaction(id) {
  // Implement DELETE request here
  const response = await fetch(`${API_URL}/${id}`, {
    // Complete the request configuration
    method: 'DELETE',
  })
  // Check response status
  if(!response.ok) {
    throw new Error('Failed to delete transaction')
  }
}


export async function getTransactionSummary() {
  // GET /api/transactions/summary
  // Check response status
  // Return JSON
  const response = await fetch(`${API_URL}/summary`)

  if (!response.ok) {
    throw new Error('Failed to fetch transaction summary')
  }

  return response.json()
}


//getCategories({ type: 'EXPENSE' })
//  │
//  ├─ 1. params = new URLSearchParams()          → bộ ghép query string, ban đầu rỗng
//  ├─ 2. if (type) params.set('type', type)      → thêm type=EXPENSE nếu có
//  ├─ 3. url = `${API_CATEGORIES}?${params}`     → ".../api/categories?type=EXPENSE"
//  ├─ 4. await fetch(url)                        → gửi HTTP GET, chờ backend trả lời
//  ├─ 5. if (!response.ok) throw Error           → status 4xx/5xx thì ném lỗi
//  └─ 6. return response.json()                  → chuyển body JSON thành mảng JavaScript

export async function getCategories({
  type = '',
} = {}) {
  const params = new URLSearchParams()

  if (type) {
    params.set('type', type)
  }

  const url = `${API_CATEGORIES}?${params.toString()}`

  const response = await fetch(url)
  
  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  return response.json()
}








