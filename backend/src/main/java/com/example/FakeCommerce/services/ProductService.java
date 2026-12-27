package com.example.FakeCommerce.services;

import java.util.List;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import com.example.FakeCommerce.cache.CategoryCacheNames;
import com.example.FakeCommerce.cache.ProductCacheNames;
import com.example.FakeCommerce.dtos.CreateProductRequestDto;
import com.example.FakeCommerce.dtos.GetProductResponseDto;
import com.example.FakeCommerce.dtos.GetProductWithDetailsResponseDto;
import com.example.FakeCommerce.exceptions.ResourceNotFoundException;
import com.example.FakeCommerce.repositories.CategoryRepository;
import com.example.FakeCommerce.repositories.ProductRepository;
import com.example.FakeCommerce.schema.Category;
import com.example.FakeCommerce.schema.Product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    private GetProductResponseDto toResponseDto(Product p) {
        return GetProductResponseDto.builder()
                .id(p.getId())
                .title(p.getTitle())
                .description(p.getDescription())
                .price(p.getPrice())
                .image(p.getImage())
                .rating(p.getRating())
                .build();
    }

    @Cacheable(cacheNames = ProductCacheNames.PRODUCTS, key = "'all'")
    public List<GetProductResponseDto> getAllProducts() {
        log.info("DB HIT --- loading all products from database");
        return productRepository.findAll().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Cacheable(cacheNames = ProductCacheNames.PRODUCT_BY_ID, key = "#id")
    public GetProductResponseDto getProductById(Long id) {
        log.info("DB HIT --- loading product id={} from database", id);
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + id + " not found"));
        return toResponseDto(product);
    }

    @Cacheable(cacheNames = ProductCacheNames.PRODUCT_WITH_DETAILS_BY_ID, key = "#id")
    public GetProductWithDetailsResponseDto getProductWithDetailsById(Long id) {
        log.info("DB HIT --- loading product+details id={} from database", id);
        Product product = productRepository.findProductWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + id + " not found"));
        return GetProductWithDetailsResponseDto.builder()
                .id(product.getId())
                .title(product.getTitle())
                .description(product.getDescription())
                .price(product.getPrice())
                .image(product.getImage())
                .rating(product.getRating())
                .category(product.getCategory().getName())
                .build();
    }

    @Caching(evict = {
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCTS, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCTS_BY_CATEGORY, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.LINKED_CATEGORIES, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCT_SEARCH, allEntries = true),
            @CacheEvict(cacheNames = CategoryCacheNames.CATEGORY_PRODUCT_COUNT, key = "#requestDto.categoryId")
    })
    public GetProductWithDetailsResponseDto createProduct(CreateProductRequestDto requestDto) {
        Category category = categoryRepository.findById(requestDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category with id " + requestDto.getCategoryId() + " not found"));
        Product product = Product.builder()
                .title(requestDto.getTitle())
                .description(requestDto.getDescription())
                .price(requestDto.getPrice())
                .image(requestDto.getImage())
                .rating(requestDto.getRating())
                .category(category)
                .build();
        Product saved = productRepository.save(product);
        return GetProductWithDetailsResponseDto.builder()
                .id(saved.getId())
                .title(saved.getTitle())
                .description(saved.getDescription())
                .price(saved.getPrice())
                .image(saved.getImage())
                .rating(saved.getRating())
                .category(category.getName())
                .build();
    }

    @Caching(evict = {
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCTS, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCT_BY_ID, key = "#id"),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCT_WITH_DETAILS_BY_ID, key = "#id"),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCTS_BY_CATEGORY, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.LINKED_CATEGORIES, allEntries = true),
            @CacheEvict(cacheNames = ProductCacheNames.PRODUCT_SEARCH, allEntries = true),
            @CacheEvict(cacheNames = CategoryCacheNames.CATEGORY_PRODUCT_COUNT, allEntries = true)
    })
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + id + " not found"));
        productRepository.delete(product);
    }

    @Cacheable(cacheNames = ProductCacheNames.PRODUCTS_BY_CATEGORY, key = "#categoryName")
    public List<GetProductResponseDto> getProductsByCategory(String categoryName) {
        log.info("DB HIT --- loading products for category='{}' from database", categoryName);
        return productRepository.findByCategory_Name(categoryName).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Cacheable(cacheNames = ProductCacheNames.LINKED_CATEGORIES, key = "'all'")
    public List<String> getAllCategories() {
        log.info("DB HIT --- loading linked category names from database");
        return productRepository.getAllLinkedCategories();
    }

    @Cacheable(cacheNames = ProductCacheNames.PRODUCT_SEARCH, key = "#query.toLowerCase()")
    public List<GetProductResponseDto> searchProducts(String query) {
        log.info("DB HIT --- searching products for query='{}'", query);
        return productRepository.searchByTitleOrDescription(query).stream()
                .map(this::toResponseDto)
                .toList();
    }
}
