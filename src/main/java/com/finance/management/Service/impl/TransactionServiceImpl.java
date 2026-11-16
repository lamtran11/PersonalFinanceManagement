package com.finance.management.Service.impl;

import com.finance.management.DTO.TransactionRequest;
import com.finance.management.DTO.TransactionSummaryProjection;
import com.finance.management.DTO.TransactionSummaryResponse;
import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import com.finance.management.Exception.InvalidRequestException;
import com.finance.management.Exception.ResourceNotFoundException;
import com.finance.management.Repository.CategoryRepository;
import com.finance.management.Repository.TransactionRepository;
import com.finance.management.Service.TransactionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public TransactionServiceImpl(TransactionRepository transactionRepository,
                                  CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public Transaction create(TransactionRequest transactionRequest) {

        // 1. find the category by id, throw ResourceNotFoundException if missing
        Category category = categoryRepository.findById(transactionRequest.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        // 2. reject when category type and request type differ
        if (!transactionRequest.getType().equals(category.getType())) {
            throw new InvalidRequestException(String.format(
                    "Category '%s' is %s, but the transaction type is %s",
                    category.getName(), category.getType(), transactionRequest.getType()));
        }

        // 3. build the entity from the request
        Transaction transaction = new Transaction();
        transaction.setType(transactionRequest.getType());
        // set amount, description, transactionDate, category in the same way
        transaction.setAmount(transactionRequest.getAmount());
        transaction.setDescription(transactionRequest.getDescription());
        transaction.setTransactionDate(transactionRequest.getTransactionDate());
        transaction.setCategory(category);

        // 4. save the entity, not the request
        return transactionRepository.save(transaction);
    }

    @Override
    public Page<Transaction> getTransactions(Transaction.TransactionType type, LocalDate startDate,
                                             LocalDate endDate, Pageable pageable) {
        return transactionRepository.findByFilters(type, startDate, endDate, pageable);
    }

    @Override
    public Transaction findTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    @Override
    public Transaction updateTransactionById(TransactionRequest transactionRequest, Long id) {

        Transaction existingTransaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        Category category = categoryRepository.findById(transactionRequest.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        if (!transactionRequest.getType().equals(category.getType())) {
            throw new InvalidRequestException(String.format(
                    "Category '%s' is %s, but the transaction type is %s",
                    category.getName(), category.getType(), transactionRequest.getType()));
        }

        //Không nên cho request body thay đổi ID
        //existingTransaction.setId(transaction.getId());
        existingTransaction.setAmount(transactionRequest.getAmount());
        existingTransaction.setCategory(category);
        existingTransaction.setType(transactionRequest.getType());
        existingTransaction.setTransactionDate(transactionRequest.getTransactionDate());
        existingTransaction.setDescription(transactionRequest.getDescription());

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

        TransactionSummaryProjection transactionSummaryProjection = transactionRepository
                .getSummary(startDate, endDate);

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













