/* =====================
   Product Management App
   CRUD Operations with Fetch API
   ===================== */

// API Configuration
const API_URL = 'https://fakestoreapi.com/products';

// DOM Elements
const productForm = document.getElementById('productForm');
const productsContainer = document.getElementById('productsContainer');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');
const searchInput = document.getElementById('searchInput');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Input Elements
const titleInput = document.getElementById('title');
const priceInput = document.getElementById('price');
const categoryInput = document.getElementById('category');
const descriptionInput = document.getElementById('description');
const imageInput = document.getElementById('image');

// Application State
let products = [];
let filteredProducts = [];
let isEditing = false;
let editingProductId = null;

// =====================
// Initialize App
// =====================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Product Management App Initialized');
    fetchAllProducts();
    
    // Event Listeners
    productForm.addEventListener('submit', handleFormSubmit);
    cancelBtn.addEventListener('click', resetForm);
    searchInput.addEventListener('input', handleSearch);
});

// =====================
// FETCH - Get All Products
// =====================

async function fetchAllProducts() {
    try {
        showLoading(true);
        hideError();

        console.log('📥 Fetching all products...');
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        products = await response.json();
        filteredProducts = [...products];
        
        console.log(`✅ Successfully fetched ${products.length} products`);
        displayProducts(filteredProducts);
        
    } catch (error) {
        console.error('❌ Error fetching products:', error);
        showError(`Failed to load products: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// =====================
// FETCH - Get Single Product
// =====================

async function fetchProductById(productId) {
    try {
        console.log(`📥 Fetching product with ID: ${productId}`);
        
        const response = await fetch(`${API_URL}/${productId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const product = await response.json();
        console.log(`✅ Successfully fetched product:`, product);
        
        return product;
        
    } catch (error) {
        console.error(`❌ Error fetching product ${productId}:`, error);
        showError(`Failed to fetch product: ${error.message}`);
        return null;
    }
}

// =====================
// CREATE - Add New Product
// =====================

async function createProduct(productData) {
    try {
        showLoading(true);
        hideError();
        
        console.log('📤 Creating new product:', productData);
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const newProduct = await response.json();
        console.log('✅ Product created successfully:', newProduct);
        
        // Add to local products array
        newProduct.id = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.unshift(newProduct);
        filteredProducts = [...products];
        
        displayProducts(filteredProducts);
        resetForm();
        showSuccess('✅ Product added successfully!');
        
    } catch (error) {
        console.error('❌ Error creating product:', error);
        showError(`Failed to add product: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// =====================
// UPDATE - Modify Product
// =====================

async function updateProduct(productId, productData) {
    try {
        showLoading(true);
        hideError();
        
        console.log(`📤 Updating product ${productId}:`, productData);
        
        const response = await fetch(`${API_URL}/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const updatedProduct = await response.json();
        console.log('✅ Product updated successfully:', updatedProduct);
        
        // Update in local products array
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products[index] = { ...products[index], ...productData };
            filteredProducts = [...products];
        }
        
        displayProducts(filteredProducts);
        resetForm();
        showSuccess('✅ Product updated successfully!');
        
    } catch (error) {
        console.error(`❌ Error updating product ${productId}:`, error);
        showError(`Failed to update product: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// =====================
// DELETE - Remove Product
// =====================

async function deleteProduct(productId) {
    try {
        // Confirm deletion
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }
        
        showLoading(true);
        hideError();
        
        console.log(`🗑️ Deleting product ${productId}`);
        
        const response = await fetch(`${API_URL}/${productId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        console.log('✅ Product deleted successfully');
        
        // Remove from local products array
        products = products.filter(p => p.id !== productId);
        filteredProducts = filteredProducts.filter(p => p.id !== productId);
        
        displayProducts(filteredProducts);
        showSuccess('✅ Product deleted successfully!');
        
    } catch (error) {
        console.error(`❌ Error deleting product ${productId}:`, error);
        showError(`Failed to delete product: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

// =====================
// Form Handling
// =====================

async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate form
    if (!productForm.checkValidity()) {
        showError('Please fill in all required fields correctly');
        return;
    }
    
    // Prepare product data
    const productData = {
        title: titleInput.value.trim(),
        price: parseFloat(priceInput.value),
        category: categoryInput.value.trim(),
        description: descriptionInput.value.trim(),
        image: imageInput.value.trim() || 'https://via.placeholder.com/300?text=No+Image'
    };
    
    // Validate data
    if (!productData.title || !productData.price || !productData.category) {
        showError('Please fill in all required fields');
        return;
    }
    
    console.log('📝 Form submitted with data:', productData);
    
    if (isEditing && editingProductId) {
        // Update existing product
        await updateProduct(editingProductId, productData);
    } else {
        // Create new product
        await createProduct(productData);
    }
}

function resetForm() {
    productForm.reset();
    isEditing = false;
    editingProductId = null;
    formTitle.textContent = '➕ Add New Product';
    submitBtn.textContent = '➕ Add Product';
    submitBtn.style.background = 'linear-gradient(135deg, #4f46e5, #667eea)';
    cancelBtn.style.display = 'none';
    titleInput.focus();
    console.log('🔄 Form reset');
}

// =====================
// Load Product for Editing
// =====================

async function loadProductForEdit(productId) {
    try {
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            showError('Product not found');
            return;
        }
        
        console.log('✏️ Loading product for edit:', product);
        
        // Populate form with product data
        titleInput.value = product.title;
        priceInput.value = product.price;
        categoryInput.value = product.category;
        descriptionInput.value = product.description || '';
        imageInput.value = product.image || '';
        
        // Update form state
        isEditing = true;
        editingProductId = productId;
        formTitle.textContent = '✏️ Edit Product';
        submitBtn.textContent = '💾 Update Product';
        submitBtn.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
        cancelBtn.style.display = 'inline-block';
        
        // Scroll to form
        productForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        titleInput.focus();
        
    } catch (error) {
        console.error('❌ Error loading product for edit:', error);
        showError('Failed to load product for editing');
    }
}

// =====================
// Search & Filter
// =====================

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
    
    console.log(`🔍 Search: "${searchTerm}" - Found ${filteredProducts.length} products`);
    displayProducts(filteredProducts);
}

// =====================
// Display Products
// =====================

function displayProducts(productsToDisplay) {
    console.log('🎨 Rendering products...');
    
    // Clear container
    productsContainer.innerHTML = '';
    
    if (productsToDisplay.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">📭</div>
                <h3>No Products Found</h3>
                <p>
                    ${searchInput.value ? 'Try searching with different keywords' : 'Create your first product using the form above'}
                </p>
            </div>
        `;
        return;
    }
    
    // Create product cards
    productsToDisplay.forEach(product => {
        const card = createProductCard(product);
        productsContainer.appendChild(card);
    });
    
    console.log(`✅ Rendered ${productsToDisplay.length} products`);
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-product-id', product.id);
    
    card.innerHTML = `
        <div class="product-image">
            <img 
                src="${product.image || 'https://via.placeholder.com/300?text=No+Image'}" 
                alt="${product.title}"
                onerror="this.src='https://via.placeholder.com/300?text=Image+Error'"
            >
        </div>
        
        <div class="product-body">
            <span class="product-category">${product.category}</span>
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description || 'No description available'}</p>
            <div class="product-price">
                <span>$</span>${parseFloat(product.price).toFixed(2)}
            </div>
            
            <div class="product-actions">
                <button class="btn btn-edit btn-small" onclick="loadProductForEdit(${product.id})">
                    ✏️ Edit
                </button>
                <button class="btn btn-delete btn-small" onclick="deleteProduct(${product.id})">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// =====================
// UI Helper Functions
// =====================

function showLoading(show) {
    if (show) {
        loadingMessage.style.display = 'flex';
        console.log('⏳ Loading...');
    } else {
        loadingMessage.style.display = 'none';
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    console.error('❌ Error:', message);
    
    // Auto-hide error after 8 seconds
    setTimeout(() => {
        hideError();
    }, 8000);
}

function hideError() {
    errorMessage.style.display = 'none';
}

function showSuccess(message) {
    // Create success message element
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.textContent = message;
    document.body.appendChild(successMsg);
    
    console.log(message);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        successMsg.classList.add('removing');
        setTimeout(() => {
            successMsg.remove();
        }, 300);
    }, 4000);
}

// =====================
// Error Event Listeners
// =====================

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

console.log('✅ Product Management App Script Loaded');
