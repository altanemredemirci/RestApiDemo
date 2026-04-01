const API_URL = '/api/products';
const productForm = document.getElementById('product-form');
const productList = document.getElementById('product-list');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const toastContainer = document.getElementById('toast-container');
const refreshBtn = document.getElementById('refresh-btn');

let isEditing = false;

// Initialize
document.addEventListener('DOMContentLoaded', fetchProducts);

// Fetch all products
async function fetchProducts() {
    productList.innerHTML = '<div class="loader">Refreshing inventory...</div>';
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch products');
        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        showToast(error.message, 'error');
        productList.innerHTML = '<div class="loader error">Failed to load inventory.</div>';
    }
}

// Render products to the grid
function renderProducts(products) {
    if (products.length === 0) {
        productList.innerHTML = '<div class="loader">Inventory is empty. Add a product to get started!</div>';
        return;
    }

    productList.innerHTML = products.map(product => `
        <div class="card product-card">
            <div class="product-info">
                <h3>${escapeHtml(product.name)}</h3>
                <div class="product-price">$${product.price.toFixed(2)}</div>
            </div>
            <div class="card-actions">
                <button class="btn-icon edit" onclick="editProduct(${product.id}, '${escapeHtml(product.name)}', ${product.price})" title="Edit">
                    ✎ Edit
                </button>
                <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="Delete">
                    🗑 Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Handle form submission (Create / Update)
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('product-id').value;
    const name = document.getElementById('product-name').value;
    const price = parseFloat(document.getElementById('product-price').value);

    const product = { name, price };

    try {
        let response;
        if (isEditing) {
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });
        }

        if (!response.ok) throw new Error(isEditing ? 'Failed to update product' : 'Failed to create product');

        showToast(isEditing ? 'Product updated successfully!' : 'Product added successfully!', 'success');
        resetForm();
        fetchProducts();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Delete a product
window.deleteProduct = async (id) => {
    console.log(`Attempting to delete product with ID: ${id}`);
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to delete product: ${response.status} ${errorText}`);
        }

        console.log(`Product ${id} deleted successfully`);
        showToast('Product removed from inventory.', 'success');
        fetchProducts();
    } catch (error) {
        console.error('Delete error:', error);
        showToast(error.message, 'error');
    }
};

// Set form to edit mode
window.editProduct = (id, name, price) => {
    isEditing = true;
    document.getElementById('product-id').value = id;
    document.getElementById('product-name').value = name;
    document.getElementById('product-price').value = price;

    formTitle.innerText = 'Edit Product';
    submitBtn.innerText = 'Update Product';
    cancelBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Cancel edit mode
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    isEditing = false;
    productForm.reset();
    document.getElementById('product-id').value = '';
    formTitle.innerText = 'Add New Product';
    submitBtn.innerText = 'Add Product';
    cancelBtn.classList.add('hidden');
}

refreshBtn.addEventListener('click', fetchProducts);

// Utility: Show toast notification
function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// Utility: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
