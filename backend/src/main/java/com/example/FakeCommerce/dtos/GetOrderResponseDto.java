package com.example.FakeCommerce.dtos;

import java.time.LocalDateTime;
import java.util.List;
//
import com.example.FakeCommerce.enums.OrderStatus;
//
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;


@Getter
@Setter
@NoArgsConstructor 
@Builder 
@AllArgsConstructor 
public class GetOrderResponseDto {
    private Long id;
    private  OrderStatus status;
    private List<OrderItemResponseDto> items;
    private  LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
