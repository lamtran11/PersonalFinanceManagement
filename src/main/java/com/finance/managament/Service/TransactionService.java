package com.finance.managament.Service;

import com.finance.managament.DTO.TransactionSummaryProjection;
import com.finance.managament.DTO.TransactionSummaryResponse;
import com.finance.managament.Entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionService {

    //Neu viet nhu vay thi Service lấy đâu ra amount, category, transactionDate???
    //Transaction create (Transaction.TransactionType transactionType);

    Transaction create(Transaction transaction);

    Page<Transaction> getTransactions(Transaction.TransactionType type, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Transaction findTransactionById(Long id);

    Transaction updateTransactionById(Transaction transaction, Long id);

    void deleteTransactionById(Long id);

    TransactionSummaryResponse getSummary(LocalDate startDate, LocalDate endDate);

}
