function fillProductForm({
    id = '',
    name = '',
    price = '',
    category = '',
    stock = '',
    description = ''
}) {
    const form = document.getElementById('product-form');

    form.reset();

    document.getElementById('product_id').value = id;
    document.getElementById('product-name').value = name;
    document.getElementById('product-price').value = price;
    document.getElementById('product-category').value = category;
    document.getElementById('product-stock').value = stock;
    document.getElementById('product-description').value = description;

    document.getElementById('modal-product-title').textContent =
        id ? 'Editar Producto' : 'Nuevo Producto';

    document.getElementById('modal-product').showModal();
}

function handleCreateProduct() {
    fillProductForm({});
}

function handleEditProduct(button) {
    fillProductForm({
        id: button.dataset.id,
        name: button.dataset.name,
        price: button.dataset.price,
        category: button.dataset.category,
        stock: button.dataset.stock,
        description: button.dataset.description
    });
}

function handleDeleteProduct(button) {
    document.getElementById('delete_product_id').value = button.dataset.id;
    document.getElementById('modal-delete-product').showModal();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('create-product-btn')
        ?.addEventListener('click', handleCreateProduct);

    document.querySelectorAll('.edit-product-btn').forEach(button => {
        button.addEventListener('click', () => handleEditProduct(button));
    });

    document.querySelectorAll('.delete-product-btn').forEach(button => {
        button.addEventListener('click', () => handleDeleteProduct(button));
    });
});