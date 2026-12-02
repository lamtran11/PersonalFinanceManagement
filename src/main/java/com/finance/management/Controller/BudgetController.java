package com.finance.management.Controller;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.DTO.BudgetUpdateRequest;
import com.finance.management.Entity.Budget;
import com.finance.management.Service.BudgetService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse createBudget (@Valid @RequestBody BudgetRequest budgetRequest) {
        return budgetService.create(budgetRequest);
    }

    @GetMapping
    public List<BudgetResponse> getBudgets(@RequestParam @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$") String yearMonth) {
        return budgetService.getBudgets(yearMonth);
    }

    @PutMapping("/{id}")
    public BudgetResponse updateBudget(@PathVariable Long id, @Valid @RequestBody BudgetUpdateRequest budgetUpdateRequest) {
        return budgetService.update(id, budgetUpdateRequest);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBudget(@PathVariable Long id) {
        budgetService.delete(id);
    }
}
