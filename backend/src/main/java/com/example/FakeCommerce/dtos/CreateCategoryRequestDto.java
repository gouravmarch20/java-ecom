package com.example.FakeCommerce.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CreateCategoryRequestDto {

    @NotBlank(message = "Category name is required")
    private String name;
}
