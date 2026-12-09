const createProducts = (category, entries) => entries.map(
    ([name, price, rating, description, photo, offer, stock]) => ({
        name,
        category,
        price,
        rating,
        description,
        image: photo.startsWith('/')
            ? photo
            : `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=640&q=80`,
        offer,
        discountPercent: offer ? 15 : 0,
        stock
    })
);

module.exports = [
    ...createProducts('Fashion', [
        ['Linen Shirt', 1499, 4.5, 'A breathable linen shirt with a relaxed fit for warm days and smart-casual outfits.', 'photo-1523381210434-271e8be1f52b', false, 18],
        ['Classic Polo', 999, 4.3, 'A timeless short-sleeve polo that brings a neat, sporty finish to everyday wear.', 'photo-1503342217505-b0a15ec3261c', true, 24],
        ['Floral Blouse', 1199, 4.6, 'A light floral blouse that adds a bright, easygoing touch to casual outfits.', 'photo-1490481651871-ab68de25d43d', false, 15],
        ['Chino Trousers', 1799, 4.4, 'Versatile slim-fit chinos that work well for office days and weekend plans.', 'photo-1512436991641-6745cdb1723f', false, 20],
        ['Cotton Hoodie', 1899, 4.7, 'A soft cotton-blend hoodie with a comfortable fit for layering and relaxed days.', 'photo-1556821840-3a63f95609a7', true, 16],
        ['Pleated Skirt', 1399, 4.2, 'A graceful pleated skirt that pairs effortlessly with simple tops and shirts.', 'photo-1583496661160-fb5886a0aaaa', false, 13],
        ['Knit Sweater', 2199, 4.5, 'A cozy knit sweater designed for comfortable layering in cooler weather.', 'photo-1576566588028-4147f3842f27', true, 11],
        ['Formal Blazer', 3499, 4.6, 'A polished blazer that adds a tailored finish to workwear and special-occasion looks.', 'photo-1591047139829-d91aecb6caea', false, 9],
        ['Denim Jeans', 1699, 4.4, 'Everyday denim jeans with a versatile cut that pairs with tees, shirts, and sweaters.', 'photo-1542272604-787c3835535d', false, 22],
        ['Casual Shorts', 899, 4.1, 'Easy-wearing casual shorts for holidays, warm weather, and laid-back weekends.', 'photo-1591195853828-11db59a44f6b', true, 19],
        ['Printed Kurta', 1599, 4.7, 'A printed kurta with a comfortable silhouette for celebrations and everyday occasions.', '/images/printed-kurta.svg', false, 14],
        ['Lightweight Cardigan', 1999, 4.3, 'A lightweight cardigan that layers neatly over everyday outfits through changing seasons.', 'photo-1434389677669-e08b4cac3105', false, 12]
    ]),
    ...createProducts('Electronics', [
        ['Everyday Laptop', 54999, 4.7, 'A versatile laptop for study, work, video calls, and everyday browsing.', 'photo-1496181133206-80ce9b88a853', false, 8],
        ['Digital Camera', 32999, 4.6, 'A digital camera for capturing travel memories, portraits, and creative projects.', 'photo-1516035069371-29a1b244cc32', true, 7],
        ['Gaming Controller', 3999, 4.5, 'An ergonomic wireless controller for comfortable gaming at home.', 'photo-1593305841991-05c297ba4575', false, 15],
        ['Mechanical Keyboard', 4999, 4.4, 'A responsive mechanical keyboard for focused typing, work, and gaming.', 'photo-1587829741301-dc798b83add3', true, 13],
        ['Wireless Mouse', 1499, 4.3, 'A compact wireless mouse with a comfortable shape for desks and travel.', 'photo-1527814050087-3793815479db', false, 28],
        ['Fast-Charge Power Bank', 2299, 4.6, 'A portable power bank to keep compatible phones and devices charged on the go.', 'photo-1609091839311-d5365f9ff1c5', true, 21],
        ['Full HD Monitor', 14999, 4.5, 'A crisp desktop monitor for productivity, online learning, and home entertainment.', 'photo-1527443224154-c4a3942d3acf', false, 9],
        ['4K Smart TV', 42999, 4.7, 'A large-screen smart TV for streaming shows, films, sports, and more.', 'photo-1593359677879-a4bb92f829d1', true, 6],
        ['E-Reader', 11999, 4.4, 'A lightweight e-reader for keeping a library of books close at hand.', 'photo-1544716278-ca5e3f4abd8c', false, 12],
        ['HD Webcam', 3499, 4.2, 'A plug-and-play HD webcam for video calls, online classes, and streaming.', 'photo-1587826080692-f439cd0b70da', false, 17],
        ['Dual-Band Wi-Fi Router', 5999, 4.5, 'A home Wi-Fi router designed to keep everyday browsing and connected devices online.', 'photo-1544197150-b99a580bb7a8', true, 10],
        ['Portable SSD', 8999, 4.8, 'A compact solid-state drive for carrying and backing up your files.', 'photo-1597872200969-2b65d56bd16b', false, 14]
    ]),
    ...createProducts('Accessories', [
        ['Gold-Tone Necklace', 1299, 4.4, 'A delicate gold-tone necklace that adds a simple finishing touch to everyday looks.', 'photo-1611652022419-a9419f74343d', false, 18],
        ['Leather Belt', 999, 4.3, 'A classic leather belt for pairing with smart and casual outfits.', '/images/leather-belt.svg', true, 22],
        ['Travel Sunglasses', 1499, 4.5, 'Lightweight sunglasses with a versatile frame for sunny days and travel.', 'photo-1508296695146-257a814070b4', false, 16],
        ['Canvas Tote Bag', 799, 4.2, 'A reusable canvas tote with room for daily essentials, books, or shopping.', 'photo-1544816155-12df9643f363', false, 25],
        ['Slim Card Holder', 599, 4.1, 'A compact card holder to keep your essential cards organized on the go.', 'photo-1627123424574-724758594e93', true, 30],
        ['Minimalist Wrist Watch', 2499, 4.6, 'A clean, minimalist wrist watch that complements everyday and formal outfits.', 'photo-1523170335258-f5ed11844a49', false, 12],
        ['Silver Hoop Earrings', 899, 4.5, 'Classic silver-tone hoop earrings that transition easily from day to evening.', 'photo-1535632066927-ab7c9ab60908', false, 20],
        ['Everyday Baseball Cap', 699, 4.2, 'A comfortable adjustable cap for casual outings and sunny afternoons.', 'photo-1588850561407-ed78c282e89b', true, 17],
        ['Travel Organizer', 1199, 4.4, 'A practical organizer pouch for keeping travel accessories and small essentials together.', 'photo-1553062407-98eeb64c6a62', false, 15],
        ['Sport Watch Band', 499, 4.3, 'A lightweight replacement watch band designed for comfortable everyday wear.', 'photo-1617043786394-f977fa12eddf', false, 26],
        ['Crossbody Bag', 1899, 4.7, 'A hands-free crossbody bag with space for your daily essentials and small valuables.', 'photo-1590874103328-eac38a683ce7', true, 11],
        ['Stainless Steel Bottle', 899, 4.6, 'A reusable stainless steel bottle for carrying drinks to work, class, or the gym.', 'photo-1602143407151-7111542de6e8', false, 23]
    ]),
    ...createProducts('Footwear', [
        ['Trail Running Shoes', 3299, 4.6, 'Supportive trail shoes made for comfortable steps on outdoor paths and uneven ground.', 'photo-1552346154-21d32810aba3', true, 14],
        ['Leather Loafers', 2899, 4.5, 'Smart leather loafers that bring a polished finish to office and occasion outfits.', 'photo-1533867617858-e7b97e060509', false, 12],
        ['Canvas Slip-Ons', 1499, 4.3, 'Easy slip-on canvas shoes for relaxed weekends, travel, and everyday errands.', 'photo-1525966222134-fcfa99b8ae77', false, 20],
        ['Ankle Boots', 3599, 4.6, 'Versatile ankle boots that pair well with denim and cooler-weather outfits.', 'photo-1543163521-1bf539c55dd2', true, 9],
        ['Training Shoes', 2799, 4.4, 'Lightweight training shoes for gym sessions, movement, and everyday activity.', 'photo-1538805060514-97d9cc17730c', false, 18],
        ['Classic High-Tops', 2499, 4.5, 'High-top sneakers with a timeless casual style and comfortable everyday feel.', 'photo-1607522370275-f14206abe5d3', false, 13],
        ['Everyday Sandals', 999, 4.2, 'Comfortable everyday sandals for warm weather, holidays, and easy outings.', 'photo-1562273138-f46be4ebdf33', true, 24],
        ['Court Sneakers', 2199, 4.4, 'Clean court-style sneakers that complement casual outfits throughout the week.', 'photo-1600185365483-26d7a4cc7519', false, 16],
        ['Walking Shoes', 1999, 4.7, 'Cushioned walking shoes designed for comfortable daily strolls and busy days.', 'photo-1460353581641-37baddab0fa2', false, 21],
        ['Ballet Flats', 1699, 4.3, 'Lightweight ballet flats for a simple, comfortable option with everyday outfits.', 'photo-1543163521-1bf539c55dd2', true, 15],
        ['Hiking Boots', 4299, 4.6, 'Sturdy hiking boots for outdoor adventures, trails, and weekend exploring.', 'photo-1608256246200-53e635b5b65f', false, 8],
        ['Minimalist Trainers', 2399, 4.5, 'Streamlined trainers with a versatile look for workouts and casual everyday wear.', 'photo-1608231387042-66d1773070a5', false, 17]
    ])
];
