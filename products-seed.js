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
        name: "Quần short kaki basic",
        category: "quần",
        price: 399000,
        discount: 0,
        image: "./hình ảnh/quan-sooc-lung-cap-cao__16__29e6d297d3bc452ea649f2e35adbf4e8_master.webp",
        images: [
            "./hình ảnh/quan-sooc-lung-cap-cao__16__29e6d297d3bc452ea649f2e35adbf4e8_master.webp",
            "./hình ảnh/quan-sooc-lung-cap-cao__5__2ef4deab82f1451ca8d16246e0dbcfe5_master.webp",
            "./hình ảnh/quan-sooc-lung-cap-cao__8__7b1ab74f62294b7daaf396bd650cc55f_master.webp"
        ],
        colors: [{ name: "Đen", value: "#171717" }, { name: "Nâu", value: "#795548" }, { name: "Trắng", value: "#ffffff" }],
        colorImages: [
            "./hình ảnh/quan-sooc-lung-cap-cao__16__29e6d297d3bc452ea649f2e35adbf4e8_master.webp",
            "./hình ảnh/quan-sooc-lung-cap-cao__5__2ef4deab82f1451ca8d16246e0dbcfe5_master.webp",
            "./hình ảnh/quan-sooc-lung-cap-cao__8__7b1ab74f62294b7daaf396bd650cc55f_master.webp"
        ],
        sizes: ["S", "M", "L"],
        createdAt: 3
    },
    {
        id: 7,
        code: "DW-007",
        name: "Áo cardigan cổ sen dịu dàng",
        category: "áo",
        price: 329000,
        discount: 15,
        image: "./hình ảnh/wtsa040s6-1-b001__4__08a3f8aaf1d14608ada276f61f22f25c.webp",
        images: [
            "./hình ảnh/wtsa040s6-1-b001__4__08a3f8aaf1d14608ada276f61f22f25c.webp",
            "./hình ảnh/wtsa040s6-1-k001__3__5f6cbe71e2c44affa5c164f102ec3aa1.webp",
            "./hình ảnh/wtsa040s6-1-p004_4a8230878d0748f8a02d10e4f37080c8.webp"
        ],
        colors: [{ name: "Xanh nhạt", value: "#dbeaf7" }, { name: "Đen", value: "#171717" }, { name: "Hồng", value: "#efc5d2" }],
        colorImages: [
            "./hình ảnh/wtsa040s6-1-b001__4__08a3f8aaf1d14608ada276f61f22f25c.webp",
            "./hình ảnh/wtsa040s6-1-k001__3__5f6cbe71e2c44affa5c164f102ec3aa1.webp",
            "./hình ảnh/wtsa040s6-1-p004_4a8230878d0748f8a02d10e4f37080c8.webp"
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
        name: "Set áo sơ mi và quần trắng",
        category: "set",
        price: 459000,
        discount: 10,
        image: "./hình ảnh/O1CN016SxrBJ1GCtci236Fv_!!2417950587-0-cib.jpg_960x960q90.jpg",
        images: [
            "./hình ảnh/O1CN016SxrBJ1GCtci236Fv_!!2417950587-0-cib.jpg_960x960q90.jpg",
            "./hình ảnh/O1CN01XKRkjG1GCtch6NZSG_!!2417950587-0-cib.jpg_960x960q90.jpg"
        ],
        colors: [{ name: "Trắng", value: "#ffffff" }, { name: "Xanh nhạt", value: "#b8cddd" }],
        colorImages: [
            "./hình ảnh/O1CN016SxrBJ1GCtci236Fv_!!2417950587-0-cib.jpg_960x960q90.jpg",
            "./hình ảnh/O1CN01XKRkjG1GCtch6NZSG_!!2417950587-0-cib.jpg_960x960q90.jpg"
        ],
        sizes: ["S", "M", "L"],
        createdAt: 9
    },
    {
        id: 10,
        code: "DW-010",
        name: "Set áo đen và chân váy trắng",
        category: "set",
        price: 529000,
        discount: 15,
        image: "./hình ảnh/o1cn013gcerk28vcsswh9kv1611117.webp",
        images: [
            "./hình ảnh/o1cn013gcerk28vcsswh9kv1611117.webp",
            "./hình ảnh/o1cn01cikn6328vcp2oqdj61611117.webp"
        ],
        colors: [{ name: "Đen", value: "#171717" }, { name: "Trắng", value: "#ffffff" }],
        sizes: ["S", "M", "L"],
        createdAt: 10
    }
];
