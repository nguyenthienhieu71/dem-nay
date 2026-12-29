# Đêm Nay

Tối nay ở chỗ bạn nhìn thấy gì trên trời, nên ra sân lúc mấy giờ và nhìn về hướng nào.

**[Mở trên trình duyệt](https://nguyenthienhieu71.github.io/dem-nay/)** · Cài được lên điện thoại, dùng được khi mất mạng · Tiếng Việt và English

![Bản đồ sao và danh sách nên xem tối nay ở Hà Nội](docs/1.jpg)

## Có gì

- **Giờ trời tối hẳn**: tính cả hoàng hôn lẫn ánh trăng.
- **Danh sách nên xem** bằng mắt thường, ống nhòm và kính thiên văn, kèm giờ đẹp nhất, hướng và độ cao.
- **Bản đồ sao** xoay theo hướng bạn đứng. Trên điện thoại có thể xoay theo la bàn.
- **Sắp tới**: mưa sao băng, nhật thực, nguyệt thực, các hành tinh đứng gần nhau. Bấm để lưu vào lịch.
- **Đèn đỏ** để mắt không mất độ nhạy trong bóng tối.

## Riêng tư

Mọi phép tính chạy trên máy bạn. Chỉ khi bạn bấm **Xem mây**, trang mới gửi tọa độ đã làm tròn tới 0,1 độ (khoảng 11 km) cho [Open-Meteo](https://open-meteo.com/) để hỏi dự báo mây.

## Tính thế nào, đúng tới đâu

| Tệp | Việc |
|---|---|
| `src/astro.ts` | Vị trí Mặt Trời và Mặt Trăng (Meeus), hành tinh (Standish, JPL), pha trăng, nhật nguyệt thực |
| `src/night.ts` | Ghép thành một đêm: khi nào tối, xem gì, lúc nào |
| `src/dome.ts` | Vẽ bản đồ sao |
| `src/astro.test.ts` | So với số liệu của [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) |

Độ chính xác đủ để tìm bằng mắt và ống nhòm. Đừng dùng để điều khiển kính thiên văn hay dẫn đường. Giờ mọc và lặn tính cho chân trời phẳng, nên có núi hay nhà cao thì sẽ lệch. Số sao băng mỗi giờ là ước tính cho trời thật tối.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test
npm run build    # ra thư mục dist, chỉ gồm tệp tĩnh
```

Cần Node 22.18 trở lên. Mỗi lần đẩy lên `main`, GitHub Actions chạy test, build rồi đưa lên GitHub Pages.

## Dữ liệu

- Sao từ [HYG Database](https://github.com/astronexus/HYG-Database) v4.1, giấy phép CC BY-SA 4.0. `src/sky.json` được làm từ đây nên cũng theo giấy phép này.
- Đường nối và tên chòm sao từ [d3-celestial](https://github.com/ofrohn/d3-celestial), giấy phép BSD 3-Clause.
- Dự báo mây từ [Open-Meteo](https://open-meteo.com/), giấy phép CC BY 4.0.
- Phông chữ Anybody và Be Vietnam Pro theo giấy phép SIL Open Font License.

Mã nguồn theo giấy phép [MIT](LICENSE).
