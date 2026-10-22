package com.finance.managament.Service;

import com.finance.managament.Entity.Transaction;
import org.springframework.stereotype.Service;

import java.util.List;

public interface TransactionService {

    //Neu viet nhu vay thi Service lấy đâu ra amount, category, transactionDate???
    //Transaction create (Transaction.TransactionType transactionType);

    Transaction create(Transaction transaction);

    List<Transaction> getAllTransactions();

}
