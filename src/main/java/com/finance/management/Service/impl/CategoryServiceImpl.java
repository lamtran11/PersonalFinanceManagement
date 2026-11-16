package com.finance.management.Service.impl;

import com.finance.management.DTO.CategoryRequest;
import com.finance.management.DTO.CategoryResponse;
import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import com.finance.management.Exception.ConflictException;
import com.finance.management.Exception.ResourceNotFoundException;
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

    public CategoryServiceImpl(CategoryRepository categoryRepository,
                               TransactionRepository transactionRepository) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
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
                    "Category '%s' already exists for type %s",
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
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        String name = categoryRequest.getName().trim();

        boolean nameChanged = !name.equals(category.getName());
        boolean typeChanged = categoryRequest.getType() != category.getType();

        if (typeChanged && transactionRepository.existsByCategoryId(id)) {
            throw new ConflictException(
                    "Cannot change the type of a category that is used by transactions");
        }

        if ((nameChanged || typeChanged)
                && categoryRepository.existsByNameAndType(name, categoryRequest.getType())) {
            throw new ConflictException(String.format(
                    "Category '%s' already exists for type %s",
                    name, categoryRequest.getType()));
        }

        category.setName(name);
        category.setType(categoryRequest.getType());

        return toResponse(categoryRepository.save(category));
    }

    @Override
    public void delete(Long id) {

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        if (transactionRepository.existsByCategoryId(id)) {
            throw new ConflictException(
                    "Cannot delete a category that is used by transactions");
        }

        categoryRepository.delete(category);
    }
}
