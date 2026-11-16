package com.finance.management.DTO;

import java.math.BigDecimal;

public interface TransactionSummaryProjection {

    //Trong project Personal Finance của m, Projection tồn tại để nhận đúng phần dữ liệu mà
    //Repository truy vấn, thay vì phải lấy cả một Entity không cần thiết.
    //Projection là cách lấy một phần dữ liệu từ kết quả truy vấn và biểu diễn phần đó bằng một kiểu dữ liệu phù hợp.3
    BigDecimal getTotalIncome();

    BigDecimal getTotalExpense();

}
