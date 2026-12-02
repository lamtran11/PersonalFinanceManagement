package com.finance.management.Service.impl;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.DTO.BudgetUpdateRequest;
import com.finance.management.Entity.Budget;
import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import com.finance.management.Exception.ConflictException;
import com.finance.management.Exception.InvalidRequestException;
import com.finance.management.Exception.ResourceNotFoundException;
import com.finance.management.Repository.BudgetRepository;
import com.finance.management.Repository.CategoryRepository;
import com.finance.management.Service.BudgetService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;

    public BudgetServiceImpl(BudgetRepository budgetRepository, CategoryRepository categoryRepository) {
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
    }

    private BudgetResponse toResponse (Budget budget) {
        BudgetResponse budgetResponse = new BudgetResponse();

        budgetResponse.setId(budget.getId());
        budgetResponse.setCategoryId(budget.getCategory().getId());
        budgetResponse.setCategoryName(budget.getCategory().getName());
        budgetResponse.setYearMonth(budget.getYearMonth());
        budgetResponse.setAmount(budget.getAmount());
        budgetResponse.setSpent(BigDecimal.ZERO);
        budgetResponse.setRemaining(budget.getAmount());

        return budgetResponse;
    }

    @Override
    public BudgetResponse create(BudgetRequest budgetRequest) {

        Category category = categoryRepository.findById(budgetRequest.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("カテゴリが見つかりません。"));

        if (category.getType() != Transaction.TransactionType.EXPENSE) {
            throw new InvalidRequestException(
                    "予算は支出カテゴリにのみ設定できます。");
        }
        //kiểm tra trùng (409):mỗi category chỉ được một ngân sách mỗi tháng. Nếu đã có thì trả 409.
        if(budgetRepository.existsByCategoryIdAndYearMonth(budgetRequest.getCategoryId()
                , budgetRequest.getYearMonth())) {
            throw new ConflictException(String.format("カテゴリ「%s」には、%s の予算がすでに設定されています。",
                    category.getName(), budgetRequest.getYearMonth()));
        }
        Budget budget = new Budget();
        budget.setCategory(category);
        budget.setAmount(budgetRequest.getAmount());
        budget.setYearMonth(budgetRequest.getYearMonth());

        return toResponse(budgetRepository.save(budget));
    }

    @Override
    public List<BudgetResponse> getBudgets(String yearMonth) {

        //tạo method getBudgets trong BudgetServiceImpl và lấy dữ liệu từ DB
        List<Budget> budgets = budgetRepository.findByYearMonthOrderByCategoryNameAsc(yearMonth);

        //đổi từng Budget thành BudgetResponse rồi trả về
        List<BudgetResponse> budgetResponseList = budgets.stream().map(budget -> toResponse(budget)).toList();

        return budgetResponseList;
    }

    @Override
    public BudgetResponse update(Long id, BudgetUpdateRequest budgetUpdateRequest) {

        Budget budget = budgetRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("予算が見つかりません。"));

        budget.setAmount(budgetUpdateRequest.getAmount());

        return toResponse(budgetRepository.save(budget));
    }

    @Override
    public void delete(Long id) {
        Budget budget = budgetRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("予算が見つかりません。"));

        budgetRepository.delete(budget);
    }
}

























