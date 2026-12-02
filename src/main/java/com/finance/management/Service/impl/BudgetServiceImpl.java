package com.finance.management.Service.impl;

import com.finance.management.DTO.BudgetRequest;
import com.finance.management.DTO.BudgetResponse;
import com.finance.management.DTO.BudgetUpdateRequest;
import com.finance.management.DTO.CategorySpentProjection;
import com.finance.management.Entity.Budget;
import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import com.finance.management.Exception.ConflictException;
import com.finance.management.Exception.InvalidRequestException;
import com.finance.management.Exception.ResourceNotFoundException;
import com.finance.management.Repository.BudgetRepository;
import com.finance.management.Repository.CategoryRepository;
import com.finance.management.Repository.TransactionRepository;
import com.finance.management.Service.BudgetService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    public BudgetServiceImpl(BudgetRepository budgetRepository, CategoryRepository categoryRepository,TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    private Map<Long, BigDecimal> loadSpentMap(String yearMonth) {
        // Parse "2026-12" into a month object
        YearMonth month = YearMonth.parse(yearMonth);

        // First and last day of that month (both inclusive in the query)
        LocalDate start = month.atDay(1);
        LocalDate end = month.atEndOfMonth();

        // One query for the whole month, grouped by category
        List<CategorySpentProjection> rows = transactionRepository.getSpentByCategory(start, end);

        // Turn rows into a lookup table: categoryId -> totalSpent
        return rows.stream()
                .collect(Collectors.toMap(
                        row -> row.getCategoryId(),
                        row -> row.getTotalSpent()
                ));
    }

    private BigDecimal getSpent(Budget budget) {
        return loadSpentMap(budget.getYearMonth()).getOrDefault(budget.getCategory().getId(), BigDecimal.ZERO);
    }

    private BudgetResponse toResponse(Budget budget, BigDecimal spent) {
        BudgetResponse budgetResponse = new BudgetResponse();

        budgetResponse.setId(budget.getId());
        budgetResponse.setCategoryId(budget.getCategory().getId());
        budgetResponse.setCategoryName(budget.getCategory().getName());
        budgetResponse.setYearMonth(budget.getYearMonth());
        budgetResponse.setAmount(budget.getAmount());
        budgetResponse.setSpent(spent);
        budgetResponse.setRemaining(budget.getAmount().subtract(spent));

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

        return toResponse(budgetRepository.save(budget), getSpent(budget));
    }

    @Override
    public List<BudgetResponse> getBudgets(String yearMonth) {
        //lấy ngân sách của tháng, sắp xếp theo tên category
        List<Budget> budgets = budgetRepository.findByYearMonthOrderByCategoryNameAsc(yearMonth);

        Map<Long, BigDecimal> spentMap = loadSpentMap(yearMonth);

        //đổi từng Budget thành BudgetResponse rồi trả về
        List<BudgetResponse> budgetResponseList = budgets.stream().map(budget
                -> toResponse(budget, spentMap.getOrDefault(budget.getCategory().getId(), BigDecimal.ZERO))).toList();

        return budgetResponseList;
    }

    @Override
    public BudgetResponse update(Long id, BudgetUpdateRequest budgetUpdateRequest) {
        Budget budget = budgetRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("予算が見つかりません。"));
        budget.setAmount(budgetUpdateRequest.getAmount());
        return toResponse(budgetRepository.save(budget), getSpent(budget));
    }

    @Override
    public void delete(Long id) {
        Budget budget = budgetRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("予算が見つかりません。"));
        budgetRepository.delete(budget);
    }
}

























