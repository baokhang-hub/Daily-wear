// Chỉ chứa 10 sản phẩm nền của cửa hàng.
// Các sản phẩm được thêm từ Admin sẽ được lưu riêng trong localStorage.
const initialProducts = [
    {
        id: 1,
        code: "DW-001",
        name: "Áo dài đỏ lụa truyền thống",
        category: "áo dài",
        price: 690000,
        discount: 0,
        image: "./Áo dài/download.jpg",
        images: ["./Áo dài/download.jpg", "./Áo dài/download (1).jpg"],
        colors: [{ name: "Đỏ", value: "#a3262b" }, { name: "Trắng", value: "#ffffff" }, { name: "Đen", value: "#171717" }],
        sizes: ["S", "M", "L"],
        createdAt: 8
    },
    {
        id: 2,
        code: "DW-002",
        name: "Áo dài xanh ánh kim",
        category: "áo dài",
        price: 790000,
        discount: 10,
        image: "./Áo dài/Nola Eclipse Vietnam.jpg",
        images: ["./Áo dài/Nola Eclipse Vietnam.jpg", "./Áo dài/Nola Eclipse Vietnam (1).jpg"],
        colors: [{ name: "Xanh", value: "#5c789d" }, { name: "Trắng", value: "#ffffff" }, { name: "Be", value: "#c8ad8a" }],
        sizes: ["S", "M", "L"],
        createdAt: 7
    },
    {
        id: 3,
        code: "DW-003",
        name: "Áo dài hồng xanh thanh lịch",
        category: "áo dài",
        price: 750000,
        discount: 15,
        image: "./Áo dài/IMG_4066.JPG",
        images: ["./Áo dài/IMG_4066.JPG", "./Áo dài/IMG_4072.JPG"],
        colors: [{ name: "Hồng", value: "#eab6bc" }, { name: "Xanh", value: "#a9c8b7" }, { name: "Trắng", value: "#ffffff" }],
        sizes: ["S", "M", "L"],
        createdAt: 6
    },
    {
        id: 4,
        code: "DW-004",
        name: "Áo dài trắng kem phối quần đỏ",
        category: "áo dài",
        price: 720000,
        discount: 0,
        image: "./Áo dài/IMG_4058.JPG",
        images: ["./Áo dài/IMG_4058.JPG", "./Áo dài/IMG_4059.JPG", "./Áo dài/IMG_4055.JPG"],
        colors: [{ name: "Trắng kem", value: "#f5eee3" }, { name: "Đỏ rượu", value: "#8b1e2d" }],
        sizes: ["S", "M", "L"],
        createdAt: 5
    },
    {
        id: 5,
        code: "DW-005",
        name: "Quần ống rộng basic",
        category: "quần",
        price: 249000,
        discount: 10,
        image: "./hình ảnh/17968081448556061.webp",
        images: ["./hình ảnh/17968081448556061.webp", "./hình ảnh/17968082212438514.webp"],
        colors: [{ name: "Đen", value: "#171717" }, { name: "Trắng kem", value: "#eee8d8" }],
        colorImages: ["./hình ảnh/17968081448556061.webp", "./hình ảnh/17968082212438514.webp"],
        sizes: ["S", "M", "L"],
        createdAt: 4
    },
    {
        id: 6,
        code: "DW-006",
        name: "Quần suông ống rộng basic",
        category: "quần",
        price: 399000,
        discount: 0,
        image: "./Other/(8).jpg",
        images: [
            "./Other/(8).jpg",
            "./Other/(10).jpg",
            "./Other/(11).jpg"
        ],
        colors: [{ name: "Trắng", value: "#ffffff" }, { name: "Đen", value: "#171717" }, { name: "Xám", value: "#555861" }],
        colorImages: [
            "./Other/(8).jpg",
            "./Other/(10).jpg",
            "./Other/(11).jpg"
        ],
        sizes: ["S", "M", "L"],
        createdAt: 3
    },
    {
        id: 7,
        code: "DW-007",
        name: "Áo cardigan len cổ tròn basic",
        category: "áo",
        price: 329000,
        discount: 15,
        image: "./Other/(2).jpg",
        images: [
            "./Other/(2).jpg",
            "./Other/(3).jpg",
            "./Other/(4).jpg"
        ],
        colors: [{ name: "Đỏ", value: "#d71936" }, { name: "Xanh dương", value: "#1f4db8" }, { name: "Vàng kem", value: "#f2d99a" }],
        colorImages: [
            "./Other/(2).jpg",
            "./Other/(3).jpg",
            "./Other/(4).jpg"
        ],
        sizes: ["S", "M", "L"],
        createdAt: 2
    },
    {
        id: 8,
        code: "DW-008",
        name: "Áo khoác dáng rộng basic",
        category: "áo",
        price: 279000,
        discount: 0,
        image: "./hình ảnh/1798688525355_2840705090042136464_2840705090042136464_ee60fb3d50afccde9bfd73f739f45149.jpg",
        images: [
            "./hình ảnh/1798688525355_2840705090042136464_2840705090042136464_ee60fb3d50afccde9bfd73f739f45149.jpg",
            "./hình ảnh/1798688525354_2840705090042136464_2840705090042136464_68080cb49cdbe17b9a6ed18d704b2219.jpg",
            "./hình ảnh/1798688525353_2840705090042136464_2840705090042136464_57c4fe2f1714465bb15973ffd9f74f48.jpg"
        ],
        colors: [{ name: "Xanh rêu", value: "#565638" }, { name: "Trắng kem", value: "#f4efe6" }, { name: "Nâu be", value: "#b99b7a" }],
        colorImages: [
            "./hình ảnh/1798688525355_2840705090042136464_2840705090042136464_ee60fb3d50afccde9bfd73f739f45149.jpg",
            "./hình ảnh/1798688525354_2840705090042136464_2840705090042136464_68080cb49cdbe17b9a6ed18d704b2219.jpg",
            "./hình ảnh/1798688525353_2840705090042136464_2840705090042136464_57c4fe2f1714465bb15973ffd9f74f48.jpg"
        ],
        sizes: ["S", "M", "L"],
        createdAt: 1
    },
    {
        id: 9,
        code: "DW-009",
        name: "Bộ bà ba lụa hồng thanh lịch",
        category: "set",
        price: 459000,
        discount: 10,
        image: "./Bà ba/1798602777955_4697015217383572929_g6691371321467267890_996dfaf3827d13f6b88facc7f82dd37f.jpg",
        images: [
            "./Bà ba/1798602777955_4697015217383572929_g6691371321467267890_996dfaf3827d13f6b88facc7f82dd37f.jpg",
            "./Bà ba/1798602777931_4697015217383572929_g6691371321467267890_025a8a8bd3cce0537eb13f394ba98a5c.jpg"
        ],
        colors: [{ name: "Hồng phấn", value: "#e8b6b0" }],
        colorImages: ["./Bà ba/1798602777955_4697015217383572929_g6691371321467267890_996dfaf3827d13f6b88facc7f82dd37f.jpg"],
        sizes: ["S", "M", "L"],
        createdAt: 9
    },
    {
        id: 10,
        code: "DW-010",
        name: "Bộ bà ba lụa trắng truyền thống",
        category: "set",
        price: 529000,
        discount: 15,
        image: "./Bà ba/IMG_4064.JPG",
        images: [
            "./Bà ba/IMG_4064.JPG",
            "./Bà ba/IMG_4065.JPG"
        ],
        colors: [{ name: "Trắng kem", value: "#f5eee3" }],
        colorImages: ["./Bà ba/IMG_4064.JPG"],
        sizes: ["S", "M", "L"],
        createdAt: 10
    },
    {
        id: 11,
        code: "DW-011",
        name: "Váy mini thắt đai thanh lịch",
        category: "váy",
        price: 429000,
        discount: 0,
        image: "./Other/(15).jpg",
        images: ["./Other/(15).jpg", "./Other/(16).jpg", "./Other/(17).jpg"],
        colors: [{ name: "Vàng kem", value: "#f4e8b8" }, { name: "Nâu", value: "#4b2d20" }, { name: "Nâu camel", value: "#9a6038" }],
        colorImages: ["./Other/(15).jpg", "./Other/(16).jpg", "./Other/(17).jpg"],
        sizes: ["S", "M", "L"],
        createdAt: 11
    },
    {
        id: 12,
        code: "DW-012",
        name: "Váy satin cổ yếm quyến rũ",
        category: "váy",
        price: 459000,
        discount: 0,
        image: "./Other/(18).jpg",
        images: ["./Other/(18).jpg", "./Other/(19).jpg", "./Other/(20).jpg"],
        colors: [{ name: "Đen", value: "#171717" }, { name: "Đỏ", value: "#d71936" }, { name: "Trắng", value: "#ffffff" }],
        colorImages: ["./Other/(18).jpg", "./Other/(19).jpg", "./Other/(20).jpg"],
        sizes: ["S", "M", "L"],
        createdAt: 12
    }
];
