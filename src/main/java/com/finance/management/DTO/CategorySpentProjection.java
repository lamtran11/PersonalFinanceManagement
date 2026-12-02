package com.finance.management.DTO;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

public interface CategorySpentProjection {
    Long getCategoryId();

    BigDecimal getTotalSpent();
}
