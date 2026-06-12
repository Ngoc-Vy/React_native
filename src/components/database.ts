import * as SQLiteActual from 'expo-sqlite';

// --- ĐỊNH NGHĨA KIỂU DỮ LIỆU (TYPES) ---

// Kiểu dữ liệu cho Danh mục sản phẩm (Category)
export type Category = {
  id: number;     // Mã danh mục (Khóa chính)
  name: string;   // Tên danh mục (Ví dụ: Áo, Giày...)
  img?: string;   // URI từ thư viện ảnh hoặc null
};

// Kiểu dữ liệu cho Sản phẩm (Product)
export type Product = {
  id: number;          // Mã sản phẩm (Khóa chính, tự động tăng)
  name: string;        // Tên sản phẩm
  price: number;       // Giá sản phẩm
  img: string;         // Đường dẫn ảnh (tên ảnh tĩnh hoặc uri ảnh từ thư viện)
  categoryId: number;  // Mã danh mục liên kết (Khóa ngoại nối sang categories)
  description?: string; // Mô tả sản phẩm
};

// Kiểu dữ liệu cho Người dùng (User) - phục vụ đăng nhập/quản trị
export type User = {
  id: number;        // Mã người dùng (Khóa chính)
  email: string;     // Email đăng nhập (Duy nhất)
  password: string;  // Mật khẩu dạng văn bản thô
  name: string;      // Họ tên người dùng
  role: string;      // Vai trò (Ví dụ: admin, user)
};

// Kiểu dữ liệu cho Đơn hàng (Order)
export type Order = {
  id: number;
  userId: number;
  customerName: string;
  phone: string;
  address: string;
  totalAmount: number;
  orderDate: string;
  status: string;    // 'Pending' | 'Processing' | 'Shipping' | 'Completed' | 'Cancelled'
};

// Kiểu dữ liệu cho Chi tiết đơn hàng (OrderItem)
export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
  productName?: string; // Thuộc tính hiển thị kết hợp (join)
  productImg?: string;  // Thuộc tính hiển thị kết hợp (join)
};

// Kiểu dữ liệu cho Cart Item
export type CartItem = {
  productId: number;
  name: string;
  img: string;
  price: number;
  quantity: number;
  categoryId: number;
};

// --- QUẢN LÝ KẾT NỐI DATABASE ---

let db: SQLiteActual.SQLiteDatabase | null = null;

// Hàm kết nối/mở cơ sở dữ liệu SQLite
const getDb = async (): Promise<SQLiteActual.SQLiteDatabase> => {
  if (db) return db;
  db = await SQLiteActual.openDatabaseAsync('velvy.db');
  return db;
};

// Dữ liệu danh mục mặc định để tự động thêm vào khi khởi tạo database lần đầu
const initialCategories: Category[] = [
  { id: 1,  name: 'Thời trang nam',   img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=200&h=200&fit=crop' },
  { id: 2,  name: 'Thời trang nữ',    img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200&h=200&fit=crop' },
  { id: 3,  name: 'Điện thoại',       img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&h=200&fit=crop' },
  { id: 4,  name: 'Laptop & PC',      img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200&h=200&fit=crop' },
  { id: 5,  name: 'Điện tử',          img: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200&h=200&fit=crop' },
  { id: 6,  name: 'Giày dép',         img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop' },
  { id: 7,  name: 'Túi xách',         img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&h=200&fit=crop' },
  { id: 8,  name: 'Đồng hồ',          img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop' },
  { id: 9,  name: 'Sách',             img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=200&fit=crop' },
  { id: 10, name: 'Mỹ phẩm',          img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&h=200&fit=crop' },
  { id: 11, name: 'Thể thao',         img: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=200&h=200&fit=crop' },
  { id: 12, name: 'Nhà cửa & Bếp',   img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=200&fit=crop' },
  { id: 13, name: 'Đồ chơi & Trẻ em',img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop' },
  { id: 14, name: 'Thực phẩm',        img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop' },
  { id: 15, name: 'Sức khỏe',         img: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=200&h=200&fit=crop' },
];

// Dữ liệu sản phẩm mẫu để tự động thêm vào khi khởi tạo database lần đầu
const initialProducts: Product[] = [
  // ── Thời trang nam (categoryId: 1) ──────────────────────────────────────
  { id: 1,  name: 'Áo Polo Nam Cotton Premium',        price: 299000,  img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',  categoryId: 1, description: 'Áo polo nam chất liệu cotton cao cấp, thoáng mát, phù hợp nhiều dịp.' },
  { id: 2,  name: 'Áo Thun Nam Basic Oversize',        price: 189000,  img: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400&h=400&fit=crop',  categoryId: 1, description: 'Áo thun nam dáng rộng, chất cotton co giãn 4 chiều.' },
  { id: 3,  name: 'Quần Jeans Nam Slim Fit',           price: 459000,  img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',  categoryId: 1, description: 'Quần jeans slim fit, co giãn tốt, màu xanh trẻ trung.' },
  { id: 4,  name: 'Áo Khoác Nam Bomber',              price: 690000,  img: 'https://images.unsplash.com/photo-1544441892-794166f1e3be?w=400&h=400&fit=crop',  categoryId: 1, description: 'Áo khoác bomber nam phong cách streetwear.' },
  { id: 5,  name: 'Áo Sơ Mi Nam Oxford',              price: 349000,  img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=400&h=400&fit=crop',  categoryId: 1, description: 'Áo sơ mi Oxford nam tay dài, phù hợp công sở.' },
  { id: 6,  name: 'Quần Short Nam Kaki',              price: 249000,  img: 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=400&h=400&fit=crop',  categoryId: 1, description: 'Quần short nam chất kaki bền đẹp, thoáng mát.' },

  // ── Thời trang nữ (categoryId: 2) ──────────────────────────────────────
  { id: 7,  name: 'Váy Maxi Hoa Nhí',                 price: 389000,  img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=400&fit=crop',  categoryId: 2, description: 'Váy maxi hoa nhí nhẹ nhàng, phù hợp đi biển, dạo phố.' },
  { id: 8,  name: 'Áo Croptop Nữ Trắng',             price: 159000,  img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=400&h=400&fit=crop',  categoryId: 2, description: 'Áo croptop nữ trắng basic, mix đồ đa dạng.' },
  { id: 9,  name: 'Quần Tây Nữ Ống Suông',           price: 429000,  img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4057?w=400&h=400&fit=crop',  categoryId: 2, description: 'Quần tây nữ ống suông thanh lịch, phù hợp công sở.' },
  { id: 10, name: 'Đầm Bodycon Nữ',                  price: 499000,  img: 'https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=400&h=400&fit=crop',  categoryId: 2, description: 'Đầm bodycon ôm dáng, tôn vóc dáng phụ nữ.' },
  { id: 11, name: 'Áo Khoác Nữ Denim',               price: 590000,  img: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=400&fit=crop',  categoryId: 2, description: 'Áo khoác denim nữ phong cách vintage.' },
  { id: 12, name: 'Chân Váy Chữ A Xếp Ly',           price: 329000,  img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=400&fit=crop',  categoryId: 2, description: 'Chân váy chữ A xếp ly nhẹ nhàng, nữ tính.' },

  // ── Điện thoại (categoryId: 3) ─────────────────────────────────────────
  { id: 13, name: 'iPhone 15 Pro Max 256GB',          price: 34990000, img: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop', categoryId: 3, description: 'iPhone 15 Pro Max chip A17 Pro, camera 48MP, titan.' },
  { id: 14, name: 'Samsung Galaxy S24 Ultra',         price: 29990000, img: 'https://images.unsplash.com/photo-1711343186696-f62ff1c48099?w=400&h=400&fit=crop', categoryId: 3, description: 'Samsung Galaxy S24 Ultra bút S-Pen, RAM 12GB.' },
  { id: 15, name: 'Xiaomi 14 Ultra',                  price: 19990000, img: 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=400&h=400&fit=crop', categoryId: 3, description: 'Xiaomi 14 Ultra camera Leica, Snapdragon 8 Gen 3.' },
  { id: 16, name: 'OPPO Find X7 Pro',                 price: 22990000, img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=400&fit=crop', categoryId: 3, description: 'OPPO Find X7 Pro camera Hasselblad, sạc 100W.' },
  { id: 17, name: 'Vivo V30 Pro 5G',                  price: 10990000, img: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&h=400&fit=crop', categoryId: 3, description: 'Vivo V30 Pro 5G camera selfie 50MP, màn AMOLED.' },
  { id: 18, name: 'Realme GT6 256GB',                 price: 9490000,  img: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop', categoryId: 3, description: 'Realme GT6 Snapdragon 8s Gen 3, sạc 120W.' },

  // ── Laptop & PC (categoryId: 4) ────────────────────────────────────────
  { id: 19, name: 'MacBook Air M3 13"',               price: 28990000, img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop', categoryId: 4, description: 'MacBook Air chip M3, 8GB RAM, 256GB SSD, siêu mỏng.' },
  { id: 20, name: 'Dell XPS 15 OLED',                 price: 42990000, img: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop', categoryId: 4, description: 'Dell XPS 15 màn OLED 3.5K, Core i7-13700H.' },
  { id: 21, name: 'ASUS ROG Strix G16',               price: 35990000, img: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=400&fit=crop', categoryId: 4, description: 'ASUS ROG gaming laptop RTX 4070, 16GB RAM.' },
  { id: 22, name: 'Lenovo ThinkPad X1 Carbon',        price: 39990000, img: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=400&fit=crop', categoryId: 4, description: 'ThinkPad X1 Carbon siêu nhẹ 1.12kg, bảo mật cao.' },
  { id: 23, name: 'HP Pavilion 15 Core i5',           price: 14990000, img: 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=400&h=400&fit=crop', categoryId: 4, description: 'HP Pavilion 15 Core i5-1335U, 16GB, 512GB SSD.' },
  { id: 24, name: 'Acer Nitro V15 RTX 4060',         price: 22990000, img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop', categoryId: 4, description: 'Acer Nitro V gaming RTX 4060, 144Hz, 16GB RAM.' },

  // ── Điện tử (categoryId: 5) ────────────────────────────────────────────
  { id: 25, name: 'Tai Nghe Sony WH-1000XM5',        price: 7990000,  img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', categoryId: 5, description: 'Tai nghe chống ồn hàng đầu thế giới, 30h pin.' },
  { id: 26, name: 'Loa JBL Charge 5',                 price: 3490000,  img: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop', categoryId: 5, description: 'Loa bluetooth chống nước IP67, 20h pin, âm thanh mạnh.' },
  { id: 27, name: 'Sạc Dự Phòng Anker 20000mAh',     price: 790000,   img: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop', categoryId: 5, description: 'Sạc dự phòng 20000mAh, sạc nhanh PD 65W.' },
  { id: 28, name: 'Màn Hình LG 27" 4K IPS',          price: 8490000,  img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop', categoryId: 5, description: 'Màn hình 27 inch 4K IPS, 99% sRGB, USB-C.' },
  { id: 29, name: 'Bàn Phím Cơ Keychron K8',         price: 2490000,  img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop', categoryId: 5, description: 'Bàn phím cơ không dây Keychron K8, switch Gateron.' },
  { id: 30, name: 'Chuột Logitech MX Master 3S',     price: 2190000,  img: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop', categoryId: 5, description: 'Chuột không dây MX Master 3S, 8000 DPI, im lặng.' },

  // ── Giày dép (categoryId: 6) ───────────────────────────────────────────
  { id: 31, name: 'Nike Air Max 270',                 price: 2890000,  img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', categoryId: 6, description: 'Nike Air Max 270 đệm khí lớn, thoải mái cả ngày.' },
  { id: 32, name: 'Adidas Stan Smith Trắng',         price: 2490000,  img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop', categoryId: 6, description: 'Adidas Stan Smith classic trắng xanh lá.' },
  { id: 33, name: 'Converse Chuck Taylor All Star',  price: 1490000,  img: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=400&h=400&fit=crop', categoryId: 6, description: 'Converse Chuck Taylor cổ cao, phong cách retro.' },
  { id: 34, name: 'Sandal Nam Da Bò',                price: 590000,   img: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=400&h=400&fit=crop', categoryId: 6, description: 'Sandal nam da bò thật, thoáng mát đi biển.' },
  { id: 35, name: 'Giày Tây Nam Oxford Đen',        price: 890000,   img: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=400&h=400&fit=crop', categoryId: 6, description: 'Giày tây Oxford đen, phù hợp công sở.' },
  { id: 36, name: 'Dép Thể Thao Adidas Adilette',   price: 590000,   img: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=400&h=400&fit=crop', categoryId: 6, description: 'Dép Adilette êm chân, phù hợp đi hồ bơi, nhà.' },

  // ── Túi xách (categoryId: 7) ───────────────────────────────────────────
  { id: 37, name: 'Balo Laptop Samsonite 15.6"',     price: 1890000,  img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop', categoryId: 7, description: 'Balo laptop Samsonite, ngăn riêng 15.6", chống sốc.' },
  { id: 38, name: 'Túi Xách Nữ Da PU Cao Cấp',      price: 790000,   img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop', categoryId: 7, description: 'Túi xách nữ da PU cao cấp, dây đeo vai điều chỉnh.' },
  { id: 39, name: 'Balo Du Lịch The North Face 40L', price: 2990000,  img: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=400&h=400&fit=crop', categoryId: 7, description: 'Balo The North Face 40L, chống nước, đi phượt.' },
  { id: 40, name: 'Túi Đeo Chéo Nam Vải Canvas',    price: 290000,   img: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400&h=400&fit=crop', categoryId: 7, description: 'Túi đeo chéo canvas, nhỏ gọn, năng động.' },
  { id: 41, name: 'Ví Da Nam Bifold RFID',           price: 490000,   img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=400&fit=crop', categoryId: 7, description: 'Ví da nam RFID blocking, nhiều ngăn thẻ.' },
  { id: 42, name: 'Clutch Nữ Dạ Tiệc',              price: 390000,   img: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&h=400&fit=crop', categoryId: 7, description: 'Clutch nữ đính đá lấp lánh, phù hợp dạ tiệc.' },

  // ── Đồng hồ (categoryId: 8) ────────────────────────────────────────────
  { id: 43, name: 'Casio G-Shock GA-2100',           price: 3490000,  img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', categoryId: 8, description: 'G-Shock chống va đập, chống nước 200m, pin 2 năm.' },
  { id: 44, name: 'Seiko Automatic Cocktail Time',   price: 7490000,  img: 'https://images.unsplash.com/photo-1548169874-53e85f753f1e?w=400&h=400&fit=crop', categoryId: 8, description: 'Seiko tự động lên cót, kính sapphire, dây thép.' },
  { id: 45, name: 'Apple Watch Series 9 GPS',        price: 10990000, img: 'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=400&h=400&fit=crop', categoryId: 8, description: 'Apple Watch S9 chip S9, đo SpO2, ECG, 18h pin.' },
  { id: 46, name: 'Samsung Galaxy Watch 6',          price: 6990000,  img: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&h=400&fit=crop', categoryId: 8, description: 'Galaxy Watch 6 theo dõi giấc ngủ, thể thao đa năng.' },
  { id: 47, name: 'Citizen Eco-Drive BM8550',        price: 4490000,  img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop', categoryId: 8, description: 'Citizen Eco-Drive nạp pin bằng ánh sáng, pin vĩnh cửu.' },
  { id: 48, name: 'Orient Bambino Open Heart',       price: 5990000,  img: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=400&h=400&fit=crop', categoryId: 8, description: 'Orient Bambino lộ máy, tự động, dây da nâu.' },

  // ── Sách (categoryId: 9) ───────────────────────────────────────────────
  { id: 49, name: 'Đắc Nhân Tâm',                   price: 86000,    img: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop', categoryId: 9, description: 'Sách kỹ năng sống kinh điển của Dale Carnegie.' },
  { id: 50, name: 'Nhà Giả Kim - Paulo Coelho',      price: 79000,    img: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop', categoryId: 9, description: 'Tiểu thuyết triết lý truyền cảm hứng toàn cầu.' },
  { id: 51, name: 'Atomic Habits - James Clear',     price: 109000,   img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop', categoryId: 9, description: 'Xây dựng thói quen tốt, phá bỏ thói quen xấu.' },
  { id: 52, name: 'Sapiens: Lược Sử Loài Người',    price: 149000,   img: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop', categoryId: 9, description: 'Yuval Noah Harari - lịch sử nhân loại hấp dẫn.' },
  { id: 53, name: 'Người Giàu Có Nhất Babylon',     price: 69000,    img: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=400&fit=crop', categoryId: 9, description: 'Bí quyết làm giàu qua những câu chuyện cổ đại.' },
  { id: 54, name: 'Tư Duy Nhanh & Chậm',            price: 125000,   img: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&h=400&fit=crop', categoryId: 9, description: 'Daniel Kahneman - khoa học tư duy và quyết định.' },

  // ── Mỹ phẩm (categoryId: 10) ──────────────────────────────────────────
  { id: 55, name: 'Son MAC Lipstick Ruby Woo',       price: 690000,   img: 'https://images.unsplash.com/photo-1586495777744-4e6232bf2655?w=400&h=400&fit=crop', categoryId: 10, description: 'Son MAC màu đỏ Ruby Woo huyền thoại, lì mịn.' },
  { id: 56, name: 'Kem Chống Nắng Anessa SPF50+',   price: 490000,   img: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop', categoryId: 10, description: 'Kem chống nắng Anessa SPF50+ PA++++, kiềm dầu.' },
  { id: 57, name: 'Serum Vitamin C Klairs 35ml',     price: 595000,   img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop', categoryId: 10, description: 'Serum làm sáng da Klairs 5% Vitamin C, dịu nhẹ.' },
  { id: 58, name: 'Toner Hada Labo Gokujyun 170ml',  price: 185000,   img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop', categoryId: 10, description: 'Toner cấp ẩm sâu Hada Labo, HA dưỡng ẩm 24h.' },
  { id: 59, name: 'Phấn Nền Maybelline Fit Me',      price: 245000,   img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop', categoryId: 10, description: 'Phấn nền Maybelline Fit Me che phủ tốt, 18h.' },
  { id: 60, name: 'Nước Hoa Chanel Coco Mademoiselle', price: 3490000, img: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400&h=400&fit=crop', categoryId: 10, description: 'Nước hoa Chanel Coco Mademoiselle 50ml EDP.' },

  // ── Thể thao (categoryId: 11) ─────────────────────────────────────────
  { id: 61, name: 'Tạ Đơn Dumbbell 10kg',           price: 590000,   img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&h=400&fit=crop', categoryId: 11, description: 'Tạ đơn 10kg bọc cao su, không gây tiếng ồn.' },
  { id: 62, name: 'Thảm Yoga TPE 6mm',              price: 390000,   img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop', categoryId: 11, description: 'Thảm yoga TPE dày 6mm, chống trượt, kháng khuẩn.' },
  { id: 63, name: 'Bình Nước Thể Thao 1L',          price: 199000,   img: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop', categoryId: 11, description: 'Bình nước thể thao 1L không BPA, chịu nhiệt.' },
  { id: 64, name: 'Găng Tay Boxing Everlast 12oz',  price: 890000,   img: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=400&h=400&fit=crop', categoryId: 11, description: 'Găng tay boxing Everlast 12oz da tổng hợp cao cấp.' },
  { id: 65, name: 'Xe Đạp Tập Giant ARX 26"',       price: 5990000,  img: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&h=400&fit=crop', categoryId: 11, description: 'Xe đạp thể thao Giant ARX khung nhôm 26 inch.' },
  { id: 66, name: 'Máy Chạy Bộ Elip Titan 750W',   price: 8990000,  img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop', categoryId: 11, description: 'Máy chạy bộ gấp gọn 750W, 12 chương trình luyện.' },

  // ── Nhà cửa & Bếp (categoryId: 12) ───────────────────────────────────
  { id: 67, name: 'Nồi Chiên Không Dầu Philips 4.1L', price: 2490000, img: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop', categoryId: 12, description: 'Nồi chiên không dầu Philips 4.1L, nấu chín đều, ít dầu mỡ.' },
  { id: 68, name: 'Máy Xay Sinh Tố Sunhouse 1000W',  price: 890000,   img: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400&h=400&fit=crop', categoryId: 12, description: 'Máy xay sinh tố Sunhouse 1000W, 6 lưỡi dao, yên tĩnh.' },
  { id: 69, name: 'Bộ Nồi Inox 5 Chiếc Fivestar',   price: 1290000,  img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop', categoryId: 12, description: 'Bộ nồi inox 5 chiếc Fivestar, đáy 3 lớp bền bỉ.' },
  { id: 70, name: 'Đèn Ngủ LED Cảm Ứng Thông Minh', price: 290000,   img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop', categoryId: 12, description: 'Đèn ngủ LED cảm ứng, điều chỉnh độ sáng, 3 màu.' },
  { id: 71, name: 'Chăn Lông Vũ Everon 2.0x2.2m',   price: 1490000,  img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=400&fit=crop', categoryId: 12, description: 'Chăn lông vũ Everon ấm mềm, nhẹ thoáng, 200x220cm.' },
  { id: 72, name: 'Máy Lọc Không Khí Xiaomi 4 Lite', price: 1990000, img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop', categoryId: 12, description: 'Máy lọc không khí Xiaomi 4 Lite, lọc bụi mịn PM2.5.' },

  // ── Đồ chơi & Trẻ em (categoryId: 13) ────────────────────────────────
  { id: 73, name: 'LEGO Classic 11023 Xanh Lá',     price: 990000,   img: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&h=400&fit=crop', categoryId: 13, description: 'LEGO Classic 11023 hộp màu xanh, 900 mảnh ghép.' },
  { id: 74, name: 'Xe Điều Khiển 4WD Off-road',     price: 590000,   img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', categoryId: 13, description: 'Xe điều khiển 4WD địa hình, pin sạc, tốc độ cao.' },
  { id: 75, name: 'Búp Bê Barbie Fashionista',       price: 390000,   img: 'https://images.unsplash.com/photo-1616598832483-79a63c05a46a?w=400&h=400&fit=crop', categoryId: 13, description: 'Búp bê Barbie Fashionista đầy màu sắc thời trang.' },
  { id: 76, name: 'Bộ Xếp Hình Gỗ Montessori',      price: 290000,   img: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&h=400&fit=crop', categoryId: 13, description: 'Bộ xếp hình gỗ an toàn, phát triển tư duy cho bé.' },
  { id: 77, name: 'Cầu Trượt Nhà Banh Cho Bé',      price: 2490000,  img: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=400&fit=crop', categoryId: 13, description: 'Nhà bóng cầu trượt nhựa an toàn, màu sắc tươi sáng.' },
  { id: 78, name: 'Đồ Chơi Khối Xây Dựng Mega Bloks', price: 490000, img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', categoryId: 13, description: 'Mega Bloks 80 khối lớn, an toàn cho bé từ 1 tuổi.' },

  // ── Thực phẩm (categoryId: 14) ────────────────────────────────────────
  { id: 79, name: 'Cà Phê Trung Nguyên Legend 500g', price: 129000,   img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&h=400&fit=crop', categoryId: 14, description: 'Cà phê Trung Nguyên Legend rang xay đặc biệt 500g.' },
  { id: 80, name: 'Trà Ô Long Cao Sơn Đài Loan 150g', price: 280000,  img: 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=400&h=400&fit=crop', categoryId: 14, description: 'Trà ô long cao sơn Đài Loan thơm ngon, hộp 150g.' },
  { id: 81, name: 'Mật Ong Rừng Tây Nguyên 500ml',  price: 199000,   img: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop', categoryId: 14, description: 'Mật ong rừng nguyên chất Tây Nguyên, không pha trộn.' },
  { id: 82, name: 'Hạt Điều Rang Muối W240 500g',    price: 175000,   img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop', categoryId: 14, description: 'Hạt điều rang muối W240 Bình Phước, giòn thơm.' },
  { id: 83, name: 'Yến Mạch Quaker Rolled Oats 1kg', price: 185000,   img: 'https://images.unsplash.com/photo-1517093602195-b40af9688f4a?w=400&h=400&fit=crop', categoryId: 14, description: 'Yến mạch nguyên chất Quaker 1kg, ăn sáng dinh dưỡng.' },
  { id: 84, name: 'Dầu Ô Liu Extra Virgin Borges 1L', price: 299000,  img: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop', categoryId: 14, description: 'Dầu ô liu nguyên chất Borges Tây Ban Nha 1 lít.' },

  // ── Sức khỏe (categoryId: 15) ─────────────────────────────────────────
  { id: 85, name: 'Máy Đo Huyết Áp Omron HEM-7121', price: 890000,   img: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=400&fit=crop', categoryId: 15, description: 'Máy đo huyết áp bắp tay Omron tự động, nhớ 30 lần đo.' },
  { id: 86, name: 'Nhiệt Kế Điện Tử Hồng Ngoại',    price: 290000,   img: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=400&h=400&fit=crop', categoryId: 15, description: 'Nhiệt kế hồng ngoại đo trán, kết quả trong 1 giây.' },
  { id: 87, name: 'Viên Uống Vitamin C Blackmores 500mg', price: 285000, img: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=400&h=400&fit=crop', categoryId: 15, description: 'Vitamin C Blackmores 500mg 60 viên, tăng đề kháng.' },
  { id: 88, name: 'Collagen Shiseido The Kinari 50 Gói', price: 1290000, img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop', categoryId: 15, description: 'Collagen Shiseido dạng bột 5000mg/gói, 50 gói/hộp.' },
  { id: 89, name: 'Máy Massage Cổ Vai Gáy Xiaomi',   price: 990000,   img: 'https://images.unsplash.com/photo-1591311630200-ffa9120a540f?w=400&h=400&fit=crop', categoryId: 15, description: 'Máy massage cổ vai gáy Xiaomi, 6 đầu massage, sưởi ấm.' },
  { id: 90, name: 'Đai Lưng Hỗ Trợ Cột Sống',       price: 390000,   img: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=400&fit=crop', categoryId: 15, description: 'Đai lưng hỗ trợ cột sống, giảm đau lưng khi ngồi lâu.' },
];

// --- KHỞI TẠO CƠ SỞ DỮ LIỆU ---

export const initDatabase = async (onSuccess?: () => void): Promise<void> => {
  try {
    const database = await getDb();

    // XÓA VÀ LÀM MỚI: Xóa các bảng cũ để reset dữ liệu theo yêu cầu
    await database.execAsync('DROP TABLE IF EXISTS order_items;');
    await database.execAsync('DROP TABLE IF EXISTS orders;');
    await database.execAsync('DROP TABLE IF EXISTS products;');
    await database.execAsync('DROP TABLE IF EXISTS categories;');
    await database.execAsync('DROP TABLE IF EXISTS users;');

    // Tạo lại bảng categories
    await database.execAsync('CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, img TEXT);');
    
    for (const category of initialCategories) {
      await database.runAsync(
        'INSERT INTO categories (id, name, img) VALUES (?, ?, ?);',
        [category.id, category.name, category.img ?? null]
      );
    }

    // Tạo lại bảng products
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        img TEXT,
        categoryId INTEGER,
        description TEXT,
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      );
    `);
    
    for (const product of initialProducts) {
      await database.runAsync(
        'INSERT INTO products (id, name, price, img, categoryId, description) VALUES (?, ?, ?, ?, ?, ?);',
        [product.id, product.name, product.price, product.img, product.categoryId, product.description ?? null]
      );
    }

    // Tạo lại bảng users
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        name TEXT,
        role TEXT
      );
    `);

    await database.runAsync("INSERT INTO users (email, password, name, role) VALUES ('admin@velvy.com', '123456', 'Admin Velvy', 'admin');");
    await database.runAsync("INSERT INTO users (email, password, name, role) VALUES ('user@velvy.com', '123456', 'Người Dùng', 'user');");

    // Tạo lại bảng orders
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        customerName TEXT,
        phone TEXT,
        address TEXT,
        totalAmount REAL,
        orderDate TEXT,
        status TEXT,
        FOREIGN KEY (userId) REFERENCES users(id)
      );
    `);

    // Tạo lại bảng order_items
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId INTEGER,
        productId INTEGER,
        quantity INTEGER,
        price REAL,
        FOREIGN KEY (orderId) REFERENCES orders(id),
        FOREIGN KEY (productId) REFERENCES products(id)
      );
    `);

    console.log('✅ Velvy Database initialized successfully!');
    if (onSuccess) onSuccess();
  } catch (error) {
    console.error('❌ initDatabase error:', error);
  }
};

// --- CÁC HÀM TRUY VẤN DANH MỤC (CATEGORIES CRUD) ---

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Category>('SELECT * FROM categories;');
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    return [];
  }
};

export const addCategory = async (name: string, img?: string): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync('INSERT INTO categories (name, img) VALUES (?, ?);', [name, img ?? null]);
    console.log('✅ Category added');
    return true;
  } catch (error) {
    console.error('❌ Error adding category:', error);
    return false;
  }
};

export const updateCategory = async (id: number, name: string, img?: string): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync('UPDATE categories SET name = ?, img = ? WHERE id = ?;', [name, img ?? null, id]);
    console.log('✅ Category updated');
    return true;
  } catch (error) {
    console.error('❌ Error updating category:', error);
    return false;
  }
};

export const deleteCategory = async (id: number): Promise<{ success: boolean; message: string }> => {
  try {
    const database = await getDb();
    
    // Kiểm tra xem có sản phẩm nào đang thuộc danh mục này không
    const productsInCat = await database.getAllAsync<Product>('SELECT id FROM products WHERE categoryId = ?;', [id]);
    if (productsInCat.length > 0) {
      return { success: false, message: 'Không thể xóa danh mục đang có sản phẩm!' };
    }

    await database.runAsync('DELETE FROM categories WHERE id = ?;', [id]);
    console.log('✅ Category deleted');
    return { success: true, message: 'Xóa danh mục thành công.' };
  } catch (error) {
    console.error('❌ Error deleting category:', error);
    return { success: false, message: 'Lỗi cơ sở dữ liệu khi xóa danh mục.' };
  }
};

// --- CÁC HÀM TRUY VẤN SẢN PHẨM (PRODUCTS CRUD) ---

export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Product>('SELECT * FROM products;');
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    return [];
  }
};

export const fetchProductById = async (id: number): Promise<Product | null> => {
  try {
    const database = await getDb();
    return await database.getFirstAsync<Product>('SELECT * FROM products WHERE id = ?;', [id]);
  } catch (error) {
    console.error('❌ Error fetching product by id:', error);
    return null;
  }
};

export const addProduct = async (product: Omit<Product, 'id'>): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync(
      'INSERT INTO products (name, price, img, categoryId, description) VALUES (?, ?, ?, ?, ?);',
      [product.name, product.price, product.img, product.categoryId, product.description ?? null]
    );
    console.log('✅ Product added');
    return true;
  } catch (error) {
    console.error('❌ Error adding product:', error);
    return false;
  }
};

export const updateProduct = async (product: Product): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync(
      'UPDATE products SET name = ?, price = ?, categoryId = ?, img = ?, description = ? WHERE id = ?;',
      [product.name, product.price, product.categoryId, product.img, product.description ?? null, product.id]
    );
    console.log('✅ Product updated');
    return true;
  } catch (error) {
    console.error('❌ Error updating product:', error);
    return false;
  }
};

export const deleteProduct = async (id: number): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync('DELETE FROM products WHERE id = ?;', [id]);
    console.log('✅ Product deleted');
    return true;
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    return false;
  }
};

export const fetchProductsByCategory = async (categoryId: number): Promise<Product[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Product>(
      'SELECT * FROM products WHERE categoryId = ?;',
      [categoryId]
    );
  } catch (error) {
    console.error('❌ Error fetching products by category:', error);
    return [];
  }
};

export const searchProductsByNameOrCategory = async (keyword: string): Promise<Product[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Product>(
      `
      SELECT products.* FROM products
      LEFT JOIN categories ON products.categoryId = categories.id
      WHERE products.name LIKE ? OR categories.name LIKE ?
      ;`,
      [`%${keyword}%`, `%${keyword}%`]
    );
  } catch (error) {
    console.error('❌ Error searching by name or category:', error);
    return [];
  }
};

export const fetchFilteredProducts = async (
  minPrice?: number,
  maxPrice?: number,
  sortBy?: 'price-asc' | 'price-desc' | 'newest'
): Promise<Product[]> => {
  try {
    const database = await getDb();
    let query = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];

    if (minPrice !== undefined) {
      query += ' AND price >= ?';
      params.push(minPrice);
    }
    if (maxPrice !== undefined) {
      query += ' AND price <= ?';
      params.push(maxPrice);
    }

    if (sortBy === 'price-asc') {
      query += ' ORDER BY price ASC';
    } else if (sortBy === 'price-desc') {
      query += ' ORDER BY price DESC';
    } else {
      query += ' ORDER BY id DESC';
    }

    return await database.getAllAsync<Product>(query, params);
  } catch (error) {
    console.error('❌ Error fetching filtered products:', error);
    return [];
  }
};

// --- CÁC HÀM TRUY VẤN NGƯỜI DÙNG (USERS CRUD) ---

export const addUser = async (email: string, password: string, name: string, role: string = 'user'): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync(
      'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?);',
      [email, password, name, role]
    );
    console.log('✅ User added');
    return true;
  } catch (error) {
    console.error('❌ Error adding user:', error);
    return false;
  }
};

export const updateUser = async (user: User): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync(
      'UPDATE users SET email = ?, password = ?, name = ?, role = ? WHERE id = ?;',
      [user.email, user.password, user.name, user.role, user.id]
    );
    console.log('✅ User updated');
    return true;
  } catch (error) {
    console.error('❌ Error updating user:', error);
    return false;
  }
};

export const deleteUser = async (id: number): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync('DELETE FROM users WHERE id = ?;', [id]);
    console.log('✅ User deleted');
    return true;
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    return false;
  }
};

export const fetchUsers = async (): Promise<User[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<User>('SELECT * FROM users;');
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    return [];
  }
};

export const getUserByCredentials = async (email: string, password: string): Promise<User | null> => {
  try {
    const database = await getDb();
    return await database.getFirstAsync<User>(
      'SELECT * FROM users WHERE email = ? AND password = ?;',
      [email, password]
    );
  } catch (error) {
    console.error('❌ Error getting user by credentials:', error);
    return null;
  }
};

export const getUserById = async (id: number): Promise<User | null> => {
  try {
    const database = await getDb();
    return await database.getFirstAsync<User>(
      'SELECT * FROM users WHERE id = ?;',
      [id]
    );
  } catch (error) {
    console.error('❌ Error getting user by id:', error);
    return null;
  }
};

// --- CÁC HÀM XỬ LÝ ĐƠN HÀNG (ORDERS & ORDER_ITEMS CRUD) ---

export const createOrder = async (
  order: Omit<Order, 'id'>,
  items: Omit<OrderItem, 'id' | 'orderId'>[]
): Promise<number | null> => {
  const database = await getDb();
  try {
    await database.execAsync('BEGIN;');

    const result = await database.runAsync(
      `INSERT INTO orders (userId, customerName, phone, address, totalAmount, orderDate, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [order.userId, order.customerName, order.phone, order.address, order.totalAmount, order.orderDate, order.status]
    );

    const newOrderId = result.lastInsertRowId;

    for (const item of items) {
      await database.runAsync(
        `INSERT INTO order_items (orderId, productId, quantity, price) 
         VALUES (?, ?, ?, ?);`,
        [newOrderId, item.productId, item.quantity, item.price]
      );
    }

    await database.execAsync('COMMIT;');
    console.log('✅ Order created with ID:', newOrderId);
    return newOrderId;
  } catch (error) {
    try { await database.execAsync('ROLLBACK;'); } catch (_) {}
    console.error('❌ Error creating order in transaction:', error);
    return null;
  }
};

export const fetchOrdersByUser = async (userId: number): Promise<Order[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Order>(
      'SELECT * FROM orders WHERE userId = ? ORDER BY id DESC;',
      [userId]
    );
  } catch (error) {
    console.error('❌ Error fetching orders by user:', error);
    return [];
  }
};

export const fetchAllOrders = async (): Promise<Order[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<Order>('SELECT * FROM orders ORDER BY id DESC;');
  } catch (error) {
    console.error('❌ Error fetching all orders:', error);
    return [];
  }
};

export const fetchOrderItems = async (orderId: number): Promise<OrderItem[]> => {
  try {
    const database = await getDb();
    return await database.getAllAsync<OrderItem>(
      `
      SELECT order_items.*, products.name AS productName, products.img AS productImg 
      FROM order_items 
      LEFT JOIN products ON order_items.productId = products.id 
      WHERE order_items.orderId = ?;
      `,
      [orderId]
    );
  } catch (error) {
    console.error('❌ Error fetching order items:', error);
    return [];
  }
};

export const updateOrderStatus = async (orderId: number, status: string): Promise<boolean> => {
  try {
    const database = await getDb();
    await database.runAsync('UPDATE orders SET status = ? WHERE id = ?;', [status, orderId]);
    console.log('✅ Order status updated:', orderId, status);
    return true;
  } catch (error) {
    console.error('❌ Error updating order status:', error);
    return false;
  }
};

// --- HÀM THỐNG KÊ ADMIN ---

export type AdminStats = {
  totalUsers: number;
  totalCategories: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
};

export const fetchAdminStats = async (): Promise<AdminStats> => {
  try {
    const database = await getDb();
    
    const usersCount = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM users;');
    const categoriesCount = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM categories;');
    const productsCount = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM products;');
    const ordersCount = await database.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM orders;');
    
    const revenueSum = await database.getFirstAsync<{ sum: number }>(
      "SELECT SUM(totalAmount) AS sum FROM orders WHERE status != 'Cancelled';"
    );

    return {
      totalUsers: usersCount?.count || 0,
      totalCategories: categoriesCount?.count || 0,
      totalProducts: productsCount?.count || 0,
      totalOrders: ordersCount?.count || 0,
      totalRevenue: revenueSum?.sum || 0,
    };
  } catch (error) {
    console.error('❌ Error fetching admin stats:', error);
    return {
      totalUsers: 0,
      totalCategories: 0,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
    };
  }
};
