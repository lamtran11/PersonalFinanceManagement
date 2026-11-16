package com.finance.management.DTO;

import com.finance.management.Entity.Transaction;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryResponse {

    private Long id;

    private String name;

    private Transaction.TransactionType type;

}
