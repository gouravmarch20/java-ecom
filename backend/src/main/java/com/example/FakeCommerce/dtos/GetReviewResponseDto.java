package com.example.FakeCommerce.dtos;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class GetReviewResponseDto {

    private Long id;

    private Long orderId;

    private Long productId;

    private String productName;

    private String userId;

    private BigDecimal rating;

    private String comment;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
