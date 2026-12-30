const products = [
    {
        id: 1,
        name: "Áo khoác Linen cổ Vest - cream",
        category: "áo",
        price: 350000,
        image: "./hình ảnh/All Clothing.jpg",
        discount: 15,
        featured: true,
        createdAt: 16
    },
    {
        id: 2,
        name: "Quần tây nam ống đứng",
        category: "quần",
        price: 290000,
        image: "./hình ảnh/download.jpg",
        discount: 10,
        featured: true,
        createdAt: 15
    },
    {
        id: 3,
        name: "Basic T-Shirt",
        category: "áo",
        price: 150000,
        image: "./hình ảnh/Weekday │ Women's & Men's Clothing & Denim.jpg",
        discount: 20,
        featured: true,
        createdAt: 14
    },
    {
        id: 4,
        name: "Set áo và quần ống rộng",
        category: "set",
        price: 590000,
        image: "./hình ảnh/never been so comfortable.jpg",
        discount: 15,
        featured: true,
        createdAt: 13
    },
    {
        id: 5,
        name: "Áo khoác cổ cao",
        category: "áo",
        price: 490000,
        image: "./hình ảnh/download (1).jpg",
        discount: 25,
        featured: true,
        createdAt: 12
    },
    {
        id: 6,
        name: "Áo khoác sơ mi cổ lệch kẻ sọc",
        category: "áo",
        price: 499000,
        image: "./hình ảnh/Jackets & Coats - Men - JACQUEMUS _ Official website.jpg",
        discount: 10,
        featured: true,
        createdAt: 11
    },
    {
        id: 7,
        name: "Áo thun croton",
        category: "áo",
        price: 199000,
        image: "./hình ảnh/Monochrome white (1).jpg",
        discount: 20,
        featured: true,
        createdAt: 10
    },
    {
        id: 8,
        name: "Áo sơ mi xanh denim nhạt",
        category: "áo",
        price: 299000,
        image: "./hình ảnh/download (3).jpg",
        discount: 15,
        featured: true,
        createdAt: 9
    },
    {
        id: 9,
        name: "Quần short kaki basic",
        category: "quần",
        price: 249000,
        image: "./hình ảnh/download (2).jpg",
        discount: 10,
        createdAt: 8
    },
    {
        id: 10,
        name: "Quần jeans xanh form rộng",
        category: "quần",
        price: 399000,
        image: "./hình ảnh/download (4).jpg",
        discount: 20,
        createdAt: 7
    },
    {
        id: 11,
        name: "Áo sơ mi linen trắng",
        category: "áo",
        price: 329000,
        image: "./hình ảnh/download (5).jpg",
        discount: 15,
        createdAt: 6
    },
    {
        id: 12,
        name: "Quần ống suông màu be",
        category: "quần",
        price: 429000,
        image: "./hình ảnh/download (6).jpg",
        discount: 10,
        createdAt: 5
    },
    {
        id: 13,
        name: "Áo polo tối giản",
        category: "áo",
        price: 279000,
        image: "./hình ảnh/download (7).jpg",
        discount: 15,
        createdAt: 4
    },
    {
        id: 14,
        name: "Quần cargo phong cách",
        category: "quần",
        price: 459000,
        image: "./hình ảnh/download (8).jpg",
        discount: 20,
        createdAt: 3
    },
    {
        id: 15,
        name: "Áo len mỏng everyday",
        category: "áo",
        price: 369000,
        image: "./hình ảnh/look casual.jpg",
        discount: 10,
        createdAt: 2
    },
    {
        id: 16,
        name: "Áo khoác dạ dáng ngắn",
        category: "áo",
        price: 699000,
        image: "./hình ảnh/SAMSØE SAMSØE - Sagia jakke (Beech).jpg",
        discount: 25,
        createdAt: 1
    }
];

// Product overrides are saved by the frontend Admin page until a backend is added.
try {
    const savedNewProducts = JSON.parse(localStorage.getItem("dailywear_new_products") || "[]");
    if (Array.isArray(savedNewProducts)) products.push(...savedNewProducts);
    const deletedProductIds = JSON.parse(localStorage.getItem("dailywear_deleted_products") || "[]");
    if (Array.isArray(deletedProductIds) && deletedProductIds.length) {
        for (let index = products.length - 1; index >= 0; index--) {
            if (deletedProductIds.includes(products[index].id)) products.splice(index, 1);
        }
    }
    const savedOverrides = JSON.parse(localStorage.getItem("dailywear_product_overrides") || "{}");
    products.forEach(product => {
        if (savedOverrides[product.id]) Object.assign(product, savedOverrides[product.id]);
        product.code = product.code || `DW-${String(product.id).padStart(3, "0")}`;
    });
} catch {
    // Keep the default product data when saved Admin data is unavailable.
}
