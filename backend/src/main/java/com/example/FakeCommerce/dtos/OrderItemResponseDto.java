package com.example.FakeCommerce.dtos;

import java.math.BigDecimal;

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
public class OrderItemResponseDto {
    
    private Long productId;

    private String productName;

    private BigDecimal productPrice;
    
    private String productImage;

    private Integer quantity;

    private BigDecimal subTotal;
    
}
