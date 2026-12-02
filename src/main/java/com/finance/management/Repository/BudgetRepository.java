package com.finance.management.Repository;

import com.finance.management.Entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BudgetRepository extends JpaRepository<Budget,Long> {
    //Method cần có
    //Tìm tất cả budget của một tháng, sắp xếp theo tên category tăng dần	List<Budget>	GET /api/budgets?yearMonth=2026-11
    //Kiểm tra đã có budget cho cặp category + tháng chưa	boolean	Tạo mới: nếu đã có thì trả 409
    //Kiểm tra category có đang được budget nào dùng không	boolean	Xóa category: nếu đang dùng thì chặn

    List<Budget> findByYearMonthOrderByCategoryNameAsc(String yearMonth);

    boolean existsByCategoryIdAndYearMonth(Long categoryId, String yearMonth);

    boolean existsByCategoryId(Long categoryId);


}