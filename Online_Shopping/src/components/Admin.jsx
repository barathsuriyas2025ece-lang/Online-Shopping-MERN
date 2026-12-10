import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { notifyProductCatalogUpdated } from '../utils/productCatalogEvents';
import './Admin.css';

const categories = ['Fashion', 'Electronics', 'Accessories', 'Footwear'];

const emptyProduct = {
    name: '',
    description: '',
    category: 'Fashion',
    price: '',
    rating: '4.5',
    image: '',
    offer: false,
    discountPercent: '15',
    stock: '0'
};

const Admin = () => {
    const [products, setProducts] = useState([]);
    const [productForm, setProductForm] = useState(emptyProduct);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isProductFormOpen, setIsProductFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [savingProduct, setSavingProduct] = useState(false);
    const [deletingProductId, setDeletingProductId] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest('/products', { cache: 'no-store' }).then((productResult) => {
            if (active) setProducts(productResult);
        }).catch((requestError) => {
            if (active) setError(requestError.message);
        }).finally(() => {
            if (active) setLoading(false);
        });
        return () => { active = false; };
    }, []);

    const resetProductForm = () => {
        setProductForm(emptyProduct);
        setEditingProduct(null);
        setIsProductFormOpen(false);
    };

    const editProduct = (product) => {
        setEditingProduct(product);
        setProductForm({
            name: product.name,
            description: product.description || '',
            category: product.category,
            price: String(product.price),
            rating: String(product.rating),
            image: product.image,
            offer: product.offer,
            discountPercent: String(product.discountPercent || 15),
            stock: String(product.stock)
        });
        setIsProductFormOpen(true);
    };

    const saveProduct = async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        setSavingProduct(true);

        const body = {
            ...productForm,
            name: productForm.name.trim(),
            price: Number(productForm.price),
            rating: Number(productForm.rating),
            image: productForm.image.trim(),
            discountPercent: productForm.offer ? Number(productForm.discountPercent) : 0,
            stock: Number(productForm.stock)
        };

        try {
            if (editingProduct) {
                const updated = await apiRequest(`/products/${editingProduct.id}`, {
                    method: 'PUT',
                    body
                });
                setProducts((current) => current.map((product) =>
                    product.id === updated.id ? updated : product
                ));
                notifyProductCatalogUpdated();
                setMessage(`${updated.name} updated.`);
            } else {
                const created = await apiRequest('/products', {
                    method: 'POST',
                    body
                });
                setProducts((current) => [created, ...current]);
                notifyProductCatalogUpdated();
                setMessage(`${created.name} added.`);
            }
            resetProductForm();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSavingProduct(false);
        }
    };

    const deleteProduct = async (product) => {
        if (!window.confirm(`Delete ${product.name}?`)) return;
        setError('');
        setMessage('');
        setDeletingProductId(product.id);
        try {
            await apiRequest(`/products/${product.id}`, { method: 'DELETE' });
            setProducts((current) => current.filter((item) => item.id !== product.id));
            notifyProductCatalogUpdated();
            if (editingProduct?.id === product.id) resetProductForm();
            setMessage(`${product.name} deleted.`);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDeletingProductId(null);
        }
    };

    return (
        <div className="admin-content">
            {message && <p className="admin-message" role="status">{message}</p>}
            {error && <p className="admin-error" role="alert">{error}</p>}
            {loading && <p role="status">Loading products...</p>}

            <section className="admin-section">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Products</h2>
                            <p>{products.length} items in the catalogue</p>
                        </div>
                        <button
                            type="button"
                            className="admin-primary-button"
                            onClick={() => {
                                setEditingProduct(null);
                                setProductForm(emptyProduct);
                                setIsProductFormOpen((open) => !open);
                            }}
                        >
                            {isProductFormOpen && !editingProduct ? 'Close form' : 'Add product'}
                        </button>
                    </div>

                    {isProductFormOpen && (
                        <form className="admin-product-form" onSubmit={saveProduct}>
                            <h3>{editingProduct ? 'Edit product' : 'Add a product'}</h3>
                            <div className="admin-form-grid">
                                <label>
                                    Product name
                                    <input
                                        value={productForm.name}
                                        onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                                        required
                                        maxLength="120"
                                    />
                                </label>
                                <label className="admin-form-wide">
                                    Description
                                    <textarea
                                        value={productForm.description}
                                        onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                                        rows="3"
                                        maxLength="1000"
                                        required
                                    />
                                </label>
                                <label>
                                    Category
                                    <select
                                        value={productForm.category}
                                        onChange={(event) => setProductForm({ ...productForm, category: event.target.value })}
                                    >
                                        {categories.map((category) => <option key={category}>{category}</option>)}
                                    </select>
                                </label>
                                <label>
                                    Price (₹)
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={productForm.price}
                                        onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                                        required
                                    />
                                </label>
                                <label>
                                    Rating
                                    <input
                                        type="number"
                                        min="0"
                                        max="5"
                                        step="0.1"
                                        value={productForm.rating}
                                        onChange={(event) => setProductForm({ ...productForm, rating: event.target.value })}
                                        required
                                    />
                                </label>
                                <label className="admin-form-wide">
                                    Image URL
                                    <input
                                        type="url"
                                        value={productForm.image}
                                        onChange={(event) => setProductForm({ ...productForm, image: event.target.value })}
                                        placeholder="https://example.com/product.jpg"
                                        required
                                    />
                                </label>
                                <label>
                                    Stock
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={productForm.stock}
                                        onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
                                        required
                                    />
                                </label>
                                <label>
                                    Discount (%)
                                    <input
                                        type="number"
                                        min="1"
                                        max="90"
                                        step="1"
                                        value={productForm.discountPercent}
                                        onChange={(event) => setProductForm({ ...productForm, discountPercent: event.target.value })}
                                        disabled={!productForm.offer}
                                        required={productForm.offer}
                                    />
                                </label>
                                <label className="admin-offer-field">
                                    <input
                                        type="checkbox"
                                        checked={productForm.offer}
                                        onChange={(event) => setProductForm({ ...productForm, offer: event.target.checked })}
                                    />
                                    Apply a discount offer
                                </label>
                            </div>
                            <div className="admin-form-actions">
                                <button className="admin-primary-button" type="submit" disabled={savingProduct}>
                                    {savingProduct ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}
                                </button>
                                <button className="admin-secondary-button" type="button" onClick={resetProductForm}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="admin-product-list">
                        {products.map((product) => (
                            <article className="admin-product-row" key={product.id}>
                                <img src={product.image} alt={product.name} />
                                <div className="admin-product-details">
                                    <strong>{product.name}</strong>
                                    <span>{product.description}</span>
                                    <span>{product.category} · ₹{product.price}{product.discountPercent > 0 ? ` · ${product.discountPercent}% off` : ''} · {product.stock} in stock</span>
                                </div>
                                <div className="admin-row-actions">
                                    <button className="admin-secondary-button" type="button" onClick={() => editProduct(product)}>
                                        Edit
                                    </button>
                                    <button
                                        className="admin-danger-button"
                                        type="button"
                                        disabled={deletingProductId === product.id}
                                        onClick={() => deleteProduct(product)}
                                    >
                                        {deletingProductId === product.id ? 'Deleting...' : 'Delete'}
                                    </button>
                                </div>
                            </article>
                        ))}
                        {!loading && products.length === 0 && <p>No products found.</p>}
                    </div>
            </section>
        </div>
    );
};

export default Admin;
