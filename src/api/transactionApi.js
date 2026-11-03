//fetch(API_URL): gửi HTTP GET đến Spring Boot.
//response.ok: kiểm tra request có thành công không.
//response.json(): chuyển response JSON thành object JavaScript.
//async/await: giúp xử lý request bất đồng bộ.
const API_URL = 'http://localhost:8080/api/transactions'

export async function getTransactions() {
  const response = await fetch(API_URL)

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











