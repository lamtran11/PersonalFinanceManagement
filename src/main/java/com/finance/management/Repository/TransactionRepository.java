package com.finance.management.Repository;

import com.finance.management.DTO.CategorySpentProjection;
import com.finance.management.DTO.TransactionSummaryProjection;
import com.finance.management.Entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    //@Param("type") giúp Spring Data JPA biết tham số Java type tương ứng với :type trong truy vấn.
    //Hãy nhớ quy tắc này:
    //- :type → tên tham số trong JPQL.
    //- @Param("type") → liên kết tham số method với JPQL.
    @Query("""
            SELECT t
            FROM Transaction t
            WHERE (:type IS NULL OR t.type = :type)
            AND (CAST(:startDate AS date) IS NULL OR t.transactionDate >= :startDate)
            AND (CAST(:endDate AS date) IS NULL OR t.transactionDate <= :endDate)
            """)
    Page<Transaction> findByFilters(
            @Param("type") Transaction.TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            Pageable pageable
    );

    @Query(value = """
            SELECT
                COALESCE(SUM(
                    CASE
                        WHEN t.type = 'INCOME' THEN t.amount
                        ELSE 0
                    END
                ), 0) AS "totalIncome",
                COALESCE(SUM(
                    CASE
                        WHEN t.type = 'EXPENSE' THEN t.amount
                        ELSE 0
                    END
                ), 0) AS "totalExpense"
            FROM transactions t
            WHERE (
                CAST(:startDate AS date) IS NULL
                OR t.transaction_date >= CAST(:startDate AS date)
            )
            AND (
                CAST(:endDate AS date) IS NULL
                OR t.transaction_date <= CAST(:endDate AS date)
            )
            """, nativeQuery = true)
    TransactionSummaryProjection getSummary(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    boolean existsByCategoryId(Long categoryId);

    @Query(value = """
                SELECT t.category.id AS categoryId, SUM(t.amount) AS totalSpent
                FROM Transaction t
                 WHERE t.transactionDate >= :startDate AND t.transactionDate <= :endDate
                GROUP BY t.category.id
            """)
    List<CategorySpentProjection> getSpentByCategory(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

}
