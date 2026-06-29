package com.ecomarket.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateOrderRequest {

    private String customerMessage;

    @NotEmpty
    @Valid
    private List<OrderItemRequest> items;
}
