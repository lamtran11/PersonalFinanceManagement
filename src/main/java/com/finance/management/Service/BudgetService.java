package com.finance.management.Service;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.Entity.Budget;

public interface BudgetService {

    BudgetResponse create (BudgetRequest budgetRequest);



}
