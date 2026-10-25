package com.finance.managament.Controller;

import com.finance.managament.Entity.Transaction;
import com.finance.managament.Repository.TransactionRepository;
import com.finance.managament.Service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController (TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public Transaction create(@RequestBody Transaction transaction) {
       Transaction createdTransaction =  transactionService.create(transaction);
       return createdTransaction;

        //return transactionService.create(transaction);
    }

    @GetMapping
    public List<Transaction> getAllTransactions() {
        return transactionService.getAllTransactions();
    }

    @GetMapping("/{id}")
    public Transaction getTransactionById(@PathVariable Long id) {
        return transactionService.findTransactionById(id);
    }

    @PutMapping("/{id}")
    public Transaction updateTransactionById(@Valid @RequestBody Transaction transaction, @PathVariable Long id) {

        return transactionService.updateTransactionById(transaction, id);

    }

}
























