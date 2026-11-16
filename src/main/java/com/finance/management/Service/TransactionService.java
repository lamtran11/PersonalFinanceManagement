package com.finance.management.Service;

import com.finance.management.DTO.TransactionRequest;
import com.finance.management.DTO.TransactionSummaryResponse;
import com.finance.management.Entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface TransactionService {

    //Neu viet nhu vay thi Service lấy đâu ra amount, category, transactionDate???
    //Transaction create (Transaction.TransactionType transactionType);

    Transaction create(TransactionRequest transactionRequest);

    Page<Transaction> getTransactions(Transaction.TransactionType type, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Transaction findTransactionById(Long id);

    Transaction updateTransactionById(TransactionRequest transactionRequest, Long id);

    void deleteTransactionById(Long id);

    TransactionSummaryResponse getSummary(LocalDate startDate, LocalDate endDate);

}
