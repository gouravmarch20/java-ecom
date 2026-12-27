package com.example.FakeCommerce.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.FakeCommerce.schema.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
    
    List<Product> findByCategory_Name(String categoryName);

    long countByCategory_Id(Long categoryId);

    @Query(nativeQuery = true, value = "SELECT DISTINCT c.name FROM categories c JOIN products p ON p.category_id = c.id")
    List<String> getAllLinkedCategories();

    @Query("SELECT p FROM Product p JOIN FETCH p.category WHERE p.id = :id")
    java.util.Optional<Product> findProductWithDetailsById(Long id);

    @Query("SELECT p FROM Product p WHERE LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Product> searchByTitleOrDescription(String query);
}
