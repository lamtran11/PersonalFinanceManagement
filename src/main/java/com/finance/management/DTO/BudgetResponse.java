package com.finance.management.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class BudgetResponse {

    private Long id;

    private Long categoryId;

    private String categoryName;

    private String yearMonth;

    private BigDecimal amount;

    private BigDecimal spent;

    private BigDecimal remaining;

}
