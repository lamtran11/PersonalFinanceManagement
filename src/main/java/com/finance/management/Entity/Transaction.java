package com.finance.management.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Getter
@Setter
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    public enum TransactionType {
        INCOME,
        EXPENSE
    }

    //Java biết, nhưng PostgreSQL thì phải lưu giá trị cụ thể.
    @NotNull
    @Enumerated(EnumType.STRING)
    private TransactionType type;

    @NotNull
    @Positive
    private BigDecimal amount;

    @NotNull
    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    private String description;

    @NotNull
    private LocalDate transactionDate;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    //"Trước khi JPA INSERT object này vào database, chạy hàm onCreate()."
    //Java object
    //    ↓
    //repository.save()
    //    ↓
    //JPA chuẩn bị INSERT
    //    ↓
    //@PrePersist
    //    ↓
    //createdAt = 2026-09-28 21:30
    //updatedAt = 2026-09-28 21:30
    //    ↓
    //INSERT PostgreSQL
    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected  void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}












