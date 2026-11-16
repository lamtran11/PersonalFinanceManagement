package com.finance.management.Repository;

import com.finance.management.Entity.Category;
import com.finance.management.Entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByTypeOrderByNameAsc(Transaction.TransactionType type);

    List<Category> findAllByOrderByNameAsc();

    boolean existsByNameAndType(String name, Transaction.TransactionType type);

}
