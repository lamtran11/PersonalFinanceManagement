package com.finance.management.Service;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.Entity.Budget;

import java.util.List;

public interface BudgetService {

    BudgetResponse create(BudgetRequest budgetRequest);

    List<BudgetResponse> getBudgets(String yearMonth);

}
