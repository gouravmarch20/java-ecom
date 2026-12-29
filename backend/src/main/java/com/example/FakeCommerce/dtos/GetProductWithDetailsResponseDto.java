package com.example.FakeCommerce.dtos;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;

@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class GetProductWithDetailsResponseDto extends GetProductResponseDto {

    private String category;
}
