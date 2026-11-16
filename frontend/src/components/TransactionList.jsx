import TransactionItem from "./TransactionItem";
import { getCategories } from "../api/transactionApi";
import { useState, useEffect } from "react";

//- App.jsx quản lý state duy nhất.
//- TransactionList.jsx nhận state từ props.
//- Khi thêm giao dịch, TransactionList.jsx gọi hàm setTransactions được truyền xuống.
//Vậy TransactionList.jsx không cần tạo một state transactions mới nữa.
function TransactionList({
  transactions,
  setTransactions,
  deleteTransaction,
  startEditingTransaction,
  editingTransaction,
  updateTransaction,
  cancelEditingTransaction,
  handleSubmitTransaction,
  addTransaction,
  currentPage,
  totalPages,
  setCurrentPage,
  appliedFilterType,
  setAppliedFilterType,
  appliedFilterTransactionDate,
  setAppliedFilterTransactionDate,
}) {
  const [type, setType] = useState("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [description, setDescription] = useState("");
  const [transactionDate, setTransactionDate] = useState("");

  const [filterType, setFilterType] = useState("ALL");
  const [filterTransactionDate, setFilterTransactionDate] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);

 useEffect(() => {
  async function loadCategories() {
    try {
      const data = await getCategories({ type });
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  }

  loadCategories();

  //Mỗi lần đổi Income/Expense, effect chạy lại và tải danh sách mới
}, [type]);

  function applyFilter() {
    setAppliedFilterType(filterType);
    setAppliedFilterTransactionDate(filterTransactionDate);

    //Ví dụ bạn đang ở trang 2, nhưng sau khi lọc chỉ còn một trang dữ liệu. Nếu vẫn giữ
    //currentPage = 1, Backend có thể trả về trang rỗng. Vì vậy, mỗi lần Apply
    //hoặc Clear Filter, ta quay về trang đầu tiên.
    setCurrentPage(0);
  }

  function clearFilter() {
    setFilterType("ALL");
    setFilterTransactionDate("");
    setAppliedFilterType("ALL");
    setAppliedFilterTransactionDate("");
    setCurrentPage(0);
  }

  function openAddModal() {
    cancelEditing();

    setIsModalOpen(true);
  }

  function closeModal() {
    cancelEditing();
    setIsModalOpen(false);
  }

  // const filteredTransactions = transactions.filter((transaction) => {
  //   if (appliedFilterType === "ALL") {
  //     return true;
  //   }
  //   return transaction.type === appliedFilterType;
  // });

  // const dateFilteredTransactions = filteredTransactions.filter(
  //   (transaction) => {
  //     if (appliedFilterTransactionDate === "") {
  //       return true;
  //     }
  //     return transaction.transactionDate === appliedFilterTransactionDate;
  //   },
  // );

  function handleEditTransaction(transaction) {
    startEditingTransaction(transaction);

    setType(transaction.type);
    setAmount(String(transaction.amount));
    setCategoryId(transaction.category.id);
    setDescription(transaction.description || "");
    setTransactionDate(transaction.transactionDate || "");

    setIsModalOpen(true);
  }

  async function handleSubmitTransaction() {
  if (categoryId === "" || amount === "" || Number(amount) <= 0) {
    return;
  }

  if (editingTransaction !== null) {
    try {
      await updateTransaction({
        type,
        amount,
        categoryId: Number(categoryId),
        description: description.trim(),
        transactionDate,
      });
      setCategoryId("");
      setAmount("");
      setDescription("");
      setTransactionDate("");
      setType("EXPENSE");

      setIsModalOpen(false);

    } catch (error) {
      console.error("Failed to update transaction:", error);
    }
    return;
  }

  try {
    await addTransaction({
      type,
      amount: Number(amount),
      categoryId: Number(categoryId),
      description: description.trim(),
      transactionDate,
    });

    setCategoryId("");
    setAmount("");
    setDescription("");
    setTransactionDate("");
    setType("EXPENSE");

    setIsModalOpen(false);
  } catch (error) {
    console.error("Failed to add transaction:", error);
  }
}

  function cancelEditing() {
    cancelEditingTransaction();
    setCategoryId("");
    setAmount("");
    setDescription("");
    setTransactionDate("");
    setType("EXPENSE");
  }

  console.log("Pagination Debug:", {
    currentPage,
    totalPages,
    transactionsLength: transactions.length,
  });

  return (
    <div className="transaction-page">
      <div className="transaction-header">
        <h2>取引管理</h2>

        <button
          type="button"
          className="add-transaction-button"
          onClick={openAddModal}
        >
          + 取引を追加
        </button>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="transaction-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                {editingTransaction === null ? "取引を追加" : "取引を編集"}
              </h2>

              <button
                type="button"
                className="modal-close-button"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            {/* Form fields will be placed here */}

            <div className="transaction-form">
              <h2 className="form-title">Add Transaction</h2>

             <label className="form-field">
              Type
              <select
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  setCategoryId("");
                }}
              >
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </label>

              <label className="form-field">
                Category
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              </label>

              <label className="form-field">
                Amount (¥)
                <input
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </label>

              <label className="form-field">
                Description
                <input
                  type="text"
                  placeholder="e.g. Lunch, 映画鑑賞"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </label>

              <label className="form-field">
                Transaction Date
                <input
                  type="date"
                  value={transactionDate}
                  onChange={(event) => setTransactionDate(event.target.value)}
                />
              </label>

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
                  onClick={handleSubmitTransaction}
              >
                  {editingTransaction === null ? "追加する" : "保存する"}
              </button>
          </div>

              {/* <button type="button" onClick={handleSubmitTransaction}>
                {editingTransaction === null
                  ? "Add Transaction"
                  : "Save Changes"}
              </button> */}

              {/* {editingTransaction !== null && (
                <button type="button" onClick={cancelEditing}>
                  Cancel
                </button> */}
              {/* )} */}
            </div>
          </div>
        </div>
      )}

      <div className="transaction-list">
        <h2>最近の取引</h2>

        <div className="filter-controls">
          <select
            className="filter-select"
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
          >
            <option value="ALL">すべての取引</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>

          <input
            className="filter-date"
            type="date"
            value={filterTransactionDate}
            onChange={(event) => setFilterTransactionDate(event.target.value)}
          />

          <button className="filter-apply-button" onClick={applyFilter}>
            適用
          </button>

          <button className="filter-clear-button" onClick={clearFilter}>
            クリア
          </button>
        </div>

        {transactions.length === 0 ? (
          <p className="empty-message">No transactions found.</p>
        ) : (
          transactions.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              deleteTransaction={deleteTransaction}
              startEditingTransaction={startEditingTransaction}
              handleEditTransaction={handleEditTransaction}
              updateTransaction={updateTransaction}
              cancelEditing={cancelEditing}
              addTransaction={addTransaction}
            />
          ))
        )}

        {totalPages > 0 && (
          <div className="pagination">
            {/* Previous button */}
            <button
              type="button"
              className="editing-button"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 0}
            >
              前へ
            </button>

            <span>
              {currentPage + 1}/{totalPages} ページ 
            </span>

            {/* Next button */}
            <button
              type="button"
              className="editing-button"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
            >
              次へ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TransactionList;
