# Ứng Dụng Đọc Báo cho BlackBerry Passport

Ứng dụng web đơn giản để đọc tin tức từ các báo Việt Nam và quốc tế, được tối ưu hóa cho BlackBerry Passport chạy BB10 OS.

## Tính năng

- ✅ **Hiển thị toàn bộ nội dung bài báo** - Sử dụng serverless function để extract full content
- ✅ Chỉ hiển thị văn bản, không có hình ảnh
- ✅ Tối ưu cho màn hình vuông BlackBerry Passport (1440x1440px)
- ✅ Giao diện tối (Dark theme) dễ đọc
- ✅ Hỗ trợ nhiều nguồn tin: Dân Trí, VOV, Hacker News, TechCrunch, Reuters, v.v.
- ✅ Tải nhanh với serverless architecture
- ✅ Hoàn toàn responsive và tương thích với BB10 WebKit

## Cấu trúc File

```
.
├── index.html          # Trang chính
├── styles.css          # CSS tối ưu cho BB Passport
├── app.js              # Logic ứng dụng client-side
├── package.json        # Dependencies cho serverless function
├── api/
│   └── extract.js      # Serverless function để extract nội dung
├── vercel.json         # Cấu hình Vercel
└── README.md           # Hướng dẫn
```

## Cách Deploy lên Vercel

### Bước 1: Chuẩn bị

1. Tạo tài khoản tại [vercel.com](https://vercel.com)
2. Cài đặt Vercel CLI (khuyến nghị):
```bash
npm install -g vercel
```

### Bước 2: Deploy qua Vercel CLI

1. Mở terminal và di chuyển đến thư mục chứa code:
```bash
cd /path/to/your/project
```

2. Đăng nhập Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Deploy production:
```bash
vercel --prod
```

### Bước 3: Deploy qua GitHub (Cách thay thế)

1. Tạo repository mới trên GitHub
2. Upload TẤT CẢ các file:
   - `index.html`, `styles.css`, `app.js`
   - `package.json`
   - `vercel.json`
   - Folder `api/` với file `extract.js`
3. Vào [vercel.com/dashboard](https://vercel.com/dashboard)
4. Click "Add New" → "Project"
5. Import repository GitHub của bạn
6. Click "Deploy"

**QUAN TRỌNG**: Vercel sẽ tự động cài đặt dependencies từ `package.json` và deploy serverless function trong folder `api/`.

## Cách hoạt động

1. **RSS Feeds**: Lấy danh sách tin tức từ các nguồn RSS
2. **Click vào tin**: Khi người dùng click vào bài báo
3. **Serverless Function**: Gọi `/api/extract` để lấy toàn bộ nội dung
4. **Extract Content**: Function sẽ fetch trang gốc và trích xuất nội dung text
5. **Display**: Hiển thị toàn bộ nội dung (chỉ text, không hình)

## Nguồn tin tức

**Tiếng Việt:**
- 🇻🇳 Dân Trí
- 🇻🇳 VOV (Đài Tiếng nói Việt Nam)

**Tiếng Anh:**
- 💻 Hacker News - Tech community
- 💻 TechCrunch - Tech news
- 💻 The Verge - Tech & culture
- 📰 Reuters - World news
- 📰 Al Jazeera - International news
- 🗨️ Lobsters - Tech discussions
- 🗨️ Reddit News

## Tùy chỉnh

### Thêm nguồn tin mới

Chỉnh sửa trong `app.js`:

```javascript
const RSS_FEEDS = {
    // Thêm nguồn mới
    ten_nguon: 'https://example.com/rss',
};

const SOURCE_NAMES = {
    ten_nguon: 'Tên Hiển Thị',
};
```

### Thêm selector cho nguồn mới

Chỉnh sửa trong `api/extract.js`:

```javascript
case 'ten_nguon':
    const content = doc.querySelector('.article-content');
    if (content) {
        paragraphs = Array.from(content.querySelectorAll('p'));
    }
    break;
```

## Giới hạn

- Serverless functions trên Vercel free tier có giới hạn:
  - 100GB bandwidth/tháng
  - 100 giờ execution time/tháng
- Một số trang báo có anti-scraping protection
- RSS feeds có thể bị giới hạn rate limit

## Sử dụng trên BlackBerry Passport

1. Mở BlackBerry Browser
2. Truy cập URL Vercel của bạn (vd: `https://your-app.vercel.app`)
3. Thêm vào bookmark để truy cập nhanh
4. (Tùy chọn) Add to home screen

## Xử lý sự cố

**Lỗi "Content not found":**
- Nguồn tin đã thay đổi cấu trúc HTML
- Cần update selector trong `api/extract.js`

**Tải chậm:**
- Serverless function cold start có thể mất 2-3 giây
- Sau lần đầu sẽ nhanh hơn (warm state)

**Không tải được tin:**
- Kiểm tra RSS feed URL còn hoạt động
- Kiểm tra CORS policy
- Xem logs trên Vercel dashboard

## License

MIT License - Tự do sử dụng và chỉnh sửa
