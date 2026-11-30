
import './Sidebar.css';

const Sidebar = ({ activeCategory, onCategoryChange }) => {
    const categories = [
        ['All', '🛍️ All Products'],
        ['Fashion', '👕 Fashion'],
        ['Electronics', '📱 Electronics'],
        ['Accessories', '⌚ Accessories'],
        ['Footwear', '👟 Footwear'],
        ['Offers', '🔥 Special Offers']
    ];

    return (
        <aside className="shop-sidebar">
            <h3>Shop Categories</h3>
            {categories.map(([category, label]) => (
                <button
                    key={category}
                    type="button"
                    className={activeCategory === category ? 'active' : ''}
                    onClick={() => onCategoryChange(category)}
                >
                    {label}
                </button>
            ))}
        </aside>
    );
};

export default Sidebar;
