package com.example.FakeCommerce.dtos;

import com.example.FakeCommerce.enums.OrderItemAction;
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
public class OrderItemActionDto {
    
    private Long productId;

    private Integer quantity;

    private OrderItemAction action;
}
