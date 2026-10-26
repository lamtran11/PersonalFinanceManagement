package com.finance.managament.Service.impl;

import com.finance.managament.DTO.TransactionSummaryProjection;
import com.finance.managament.DTO.TransactionSummaryResponse;
import com.finance.managament.Entity.Transaction;
import com.finance.managament.Exception.ResourceNotFoundException;
import com.finance.managament.Repository.TransactionRepository;
import com.finance.managament.Service.TransactionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionServiceImpl(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Override
    public Transaction create(Transaction transaction) {
        return transactionRepository.save(transaction);
    }

    @Override
    public Page<Transaction> getTransactions(Transaction.TransactionType type, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        return transactionRepository.findByFilters(type, startDate, endDate, pageable);
    }

    @Override
    public Transaction findTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    @Override
    public Transaction updateTransactionById(Transaction transaction, Long id) {

        Transaction existingTransaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        //Không nên cho request body thay đổi ID
        //existingTransaction.setId(transaction.getId());
        existingTransaction.setAmount(transaction.getAmount());
        existingTransaction.setCategory(transaction.getCategory());
        existingTransaction.setType(transaction.getType());
        existingTransaction.setTransactionDate(transaction.getTransactionDate());
        existingTransaction.setDescription(transaction.getDescription());

        return transactionRepository.save(existingTransaction);
    }

    @Override
    public void deleteTransactionById(Long id) {
        Transaction existingTransaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        transactionRepository.deleteById(existingTransaction.getId());
    }

    @Override
    public TransactionSummaryResponse getSummary(LocalDate startDate, LocalDate endDate) {

        TransactionSummaryProjection transactionSummaryProjection = transactionRepository.getSummary(startDate, endDate);

        BigDecimal totalIncome = transactionSummaryProjection.getTotalIncome();
        BigDecimal totalExpense = transactionSummaryProjection.getTotalExpense();
        BigDecimal balance = totalIncome.subtract(totalExpense);

        TransactionSummaryResponse transactionSummaryResponse = new TransactionSummaryResponse();

        transactionSummaryResponse.setTotalIncome(totalIncome);
        transactionSummaryResponse.setTotalExpense(totalExpense);
        transactionSummaryResponse.setBalance(balance);

        return transactionSummaryResponse;
    }


}













