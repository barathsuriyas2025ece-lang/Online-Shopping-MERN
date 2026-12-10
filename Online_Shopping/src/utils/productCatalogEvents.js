export const PRODUCT_CATALOG_UPDATED_EVENT = 'product-catalog-updated';
export const PRODUCT_CATALOG_UPDATED_STORAGE_KEY = 'product-catalog-updated';

export const notifyProductCatalogUpdated = () => {
    try {
        window.localStorage.setItem(PRODUCT_CATALOG_UPDATED_STORAGE_KEY, `${Date.now()}-${Math.random()}`);
    } catch (error) {
        console.error('Could not notify other tabs that the product catalogue changed.', error);
    }

    window.dispatchEvent(new Event(PRODUCT_CATALOG_UPDATED_EVENT));
};
