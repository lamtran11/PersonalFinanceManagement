package com.finance.management.Controller;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.Entity.Budget;
import com.finance.management.Service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse create (@Valid @RequestBody BudgetRequest budgetRequest) {
        return budgetService.create(budgetRequest);
    }
}
