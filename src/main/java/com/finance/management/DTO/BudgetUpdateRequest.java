package com.finance.management.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class BudgetUpdateRequest {
    //BudgetRequest hiện có categoryId và yearMonth đều @NotNull/@NotBlank.
    //Nếu dùng lại nó cho PUT, client phải gửi cả hai field đó dù không
    //dùng, và body chỉ có amount sẽ bị 400. Một DTO riêng chỉ có amount
    //rõ ràng hơn, và khớp quy tắc "không cho đổi category/tháng".
    @NotNull
    @Positive
    private BigDecimal amount;

}
