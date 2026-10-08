package com.finance.managament.Controller;

import com.finance.managament.Entity.Transaction;
import com.finance.managament.Repository.TransactionRepository;
import com.finance.managament.Service.TransactionService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}
