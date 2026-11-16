package com.finance.management.Controller;

import com.finance.management.DTO.TransactionRequest;
import com.finance.management.DTO.TransactionSummaryResponse;
import com.finance.management.Entity.Transaction;
import com.finance.management.Service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController (TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public Transaction create(@Valid @RequestBody TransactionRequest transactionRequest) {
       Transaction createdTransaction =  transactionService.create(transactionRequest);
       return createdTransaction;

        //return transactionService.create(transaction);
    }

    @GetMapping
    public Page<Transaction> getTransactions(
            @RequestParam(required = false) Transaction.TransactionType type,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "transactionDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction
    ) {

        Sort.Direction sortDirection = Sort.Direction.fromString(direction);

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

        return transactionService.getTransactions(type, startDate, endDate, pageable);

    }

    @GetMapping("/summary")
    public TransactionSummaryResponse getSummary(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate
    ) {
        return transactionService.getSummary(startDate,endDate);
    }


    @GetMapping("/{id}")
    public Transaction getTransactionById(@PathVariable Long id) {
        return transactionService.findTransactionById(id);
    }

    @PutMapping("/{id}")
    public Transaction updateTransactionById(@Valid @RequestBody TransactionRequest transactionRequest,
                                             @PathVariable Long id) {

        return transactionService.updateTransactionById(transactionRequest, id);

    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransactionById(@Valid @PathVariable Long id) {
        transactionService.deleteTransactionById(id);
    }

}
























