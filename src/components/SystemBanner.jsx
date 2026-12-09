import { useEffect, useState } from 'react';

const messagesByCategory = {
    All: ['Discover standout finds across every category.', 'Shop trusted essentials with secure checkout.', 'Fresh picks and real savings, all in one place.'],
    Fashion: ['Discover fresh, feel-good styles for every day.', 'Explore new looks for work, weekends, and special plans.', 'Find wardrobe favourites at prices worth a second look.'],
    Electronics: ['Explore useful technology for work, home, and play.', 'Find electronics with clear product details.', 'Upgrade your setup with selected electronics offers.'],
    Accessories: ['Finish your look with practical, polished accessories.', 'Discover details that make everyday style yours.', 'Explore accessories picked for workdays and weekends.'],
    Footwear: ['Find comfortable pairs for every step of your day.', 'Explore footwear for everyday wear and special occasions.', 'Discover new pairs across casual and formal styles.'],
    Offers: ['See eligible savings reflected in your cart automatically.', 'Browse selected deals with clear prices and no codes.', 'Shop current offers across the catalogue.']
};

const SystemBanner = ({ category = 'All' }) => {
    const [index, setIndex] = useState(0);
    const messages = messagesByCategory[category] || messagesByCategory.All;

    useEffect(() => {
        const interval = window.setInterval(() => {
            setIndex((previous) => (previous + 1) % messages.length);
        }, 10000);
        return () => window.clearInterval(interval);
    }, [category, messages.length]);

    return (
        <div className={`system-banner system-banner-${category.toLowerCase()}`} aria-live="off">
            <p key={`${category}-${index}`}>{messages[index]}</p>
        </div>
    );
};

export default SystemBanner;
