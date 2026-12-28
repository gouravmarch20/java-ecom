package com.example.FakeCommerce.dtos;

import java.util.List;

import com.example.FakeCommerce.enums.OrderStatus;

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
public class UpdateOrderRequestDto {
    private OrderStatus status;
    private List<OrderItemActionDto> orderItems;
}
