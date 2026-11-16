package com.finance.management.Service;

import com.finance.management.DTO.CategoryRequest;
import com.finance.management.DTO.CategoryResponse;
import com.finance.management.Entity.Transaction;

import java.util.List;

public interface CategoryService {

    List<CategoryResponse> getCategories(Transaction.TransactionType type);

    CategoryResponse create(CategoryRequest categoryRequest);

    CategoryResponse update(Long id, CategoryRequest categoryRequest);

    void delete(Long id);

}
