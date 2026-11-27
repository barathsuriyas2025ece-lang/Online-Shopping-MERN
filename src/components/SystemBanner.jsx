import React, { useEffect, useState } from 'react';


const SystemBanner = () => {

    const messages = [
        "🔥 Special Offer! Get 20% OFF on selected products.",
        "🚚 Free Delivery on orders above ₹999.",
        "🎉 New Collections Available Now!",
        "💎 Discover Premium Products at Best Prices."
    ];

    const [index, setIndex] = useState(0);

    useEffect(() => {

        const interval = setInterval(() => {

            setIndex((previous) =>
                (previous + 1) % messages.length
            );

        }, 3000);

        return () => clearInterval(interval);

    }, []);

    return (

        <div className="system-banner">

            <p>{messages[index]}</p>

        </div>

    );
};

export default SystemBanner;
