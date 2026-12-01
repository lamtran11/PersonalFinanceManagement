package com.finance.management.Service.impl;

import com.finance.management.DTO.CategoryRequest;
import com.finance.management.DTO.CategoryResponse;
import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import com.finance.management.Exception.ConflictException;
import com.finance.management.Exception.ResourceNotFoundException;
import com.finance.management.Repository.BudgetRepository;
import com.finance.management.Repository.CategoryRepository;
import com.finance.management.Repository.TransactionRepository;
import com.finance.management.Service.CategoryService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

    @Service
    public class CategoryServiceImpl implements CategoryService {

        private final CategoryRepository categoryRepository;
        private final TransactionRepository transactionRepository;
        private final BudgetRepository budgetRepository;

        public CategoryServiceImpl(CategoryRepository categoryRepository,
                                   TransactionRepository transactionRepository, BudgetRepository budgetRepository) {
            this.categoryRepository = categoryRepository;
            this.transactionRepository = transactionRepository;
            this.budgetRepository = budgetRepository;
        }

    @Override
    public List<CategoryResponse> getCategories(Transaction.TransactionType type) {

        List<Category> categories;

        if (type == null) {
            categories = categoryRepository.findAllByOrderByNameAsc();
        } else {
            categories = categoryRepository.findByTypeOrderByNameAsc(type);
        }

        List<CategoryResponse> responses = new ArrayList<>();

        for (Category category : categories) {
            responses.add(toResponse(category));
        }

        return responses;
    }

    private CategoryResponse toResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setType(category.getType());
        return response;
    }

    @Override
    public CategoryResponse create(CategoryRequest categoryRequest) {

        String name = categoryRequest.getName().trim();

        if (categoryRepository.existsByNameAndType(name, categoryRequest.getType())) {
            throw new ConflictException(String.format(
                    "カテゴリ「%s」は種別 %s に既に存在します",
                    name, categoryRequest.getType()));
        }

        Category category = new Category();
        category.setName(name);
        category.setType(categoryRequest.getType());

        return toResponse(categoryRepository.save(category));
    }

    @Override
    public CategoryResponse update(Long id, CategoryRequest categoryRequest) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("カテゴリが見つかりません"));

        String name = categoryRequest.getName().trim();

        boolean nameChanged = !name.equals(category.getName());
        boolean typeChanged = categoryRequest.getType() != category.getType();

        if (typeChanged && transactionRepository.existsByCategoryId(id)) {
            throw new ConflictException(
                    "取引で使用されているカテゴリの種別は変更できません");
        }

        if ((nameChanged || typeChanged)
                && categoryRepository.existsByNameAndType(name, categoryRequest.getType())) {
            throw new ConflictException(String.format(
                    "カテゴリ「%s」は種別 %s に既に存在します",
                    name, categoryRequest.getType()));
        }

        category.setName(name);
        category.setType(categoryRequest.getType());

        return toResponse(categoryRepository.save(category));
    }

    @Override
    public void delete(Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("カテゴリが見つかりません"));

        if (transactionRepository.existsByCategoryId(id)) {
            throw new ConflictException(
                    "取引で使用されているカテゴリは削除できません");
        }
        if (budgetRepository.existsByCategoryId(id)) {
            throw new ConflictException("このカテゴリには予算が設定されているため削除できません。");
        }
        categoryRepository.delete(category);
    }
}
