package com.ecomarket.api.config;

import com.ecomarket.api.model.Product;
import com.ecomarket.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final ProductRepository productRepository;

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> products = List.of(
                new Product(null, "Bolsa reutilizable de algodón orgánico",
                        "Bolsa ecológica de algodón 100% orgánico, ideal para compras diarias.", new BigDecimal("4500.00"), 50),
                new Product(null, "Botella de acero inoxidable",
                        "Botella térmica reutilizable de 750ml, libre de BPA.", new BigDecimal("8900.00"), 30),
                new Product(null, "Cepillo de bambú",
                        "Cepillo de dientes biodegradable con cerdas de nylon suave.", new BigDecimal("2200.00"), 100),
                new Product(null, "Jabón artesanal de lavanda",
                        "Jabón natural elaborado con aceites esenciales y sin químicos agresivos.", new BigDecimal("3500.00"), 40),
                new Product(null, "Compostera doméstica",
                        "Compostera compacta para convertir residuos orgánicos en abono.", new BigDecimal("25000.00"), 15),
                new Product(null, "Set de cubiertos de bambú",
                        "Kit portátil de cubiertos reutilizables para evitar plásticos de un solo uso.", new BigDecimal("5800.00"), 60)
        );

        productRepository.saveAll(products);
    }
}
