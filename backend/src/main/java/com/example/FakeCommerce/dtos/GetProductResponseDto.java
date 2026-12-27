package com.example.FakeCommerce.dtos;

import java.math.BigDecimal;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@EqualsAndHashCode(callSuper = false)
@SuperBuilder
// @SuperBuilder + @NoArgsConstructor together without @AllArgsConstructor causes a Lombok compile error — because SuperBuilder internally expects an all-args constructor to exist when you manually add a no-args one. So both are required together.


@NoArgsConstructor // gives Jackson → new GetProductResponseDto()
@AllArgsConstructor // needed by SuperBuilder internally when both are present
public class GetProductResponseDto {

    private Long id;

    private String title;

    private String description;

    private BigDecimal price;

    private String image;

    private BigDecimal rating;
}
