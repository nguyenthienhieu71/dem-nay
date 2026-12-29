export type Lang = 'vi' | 'en';
type Pair = [string, string];
const W = {
  title: ['Đêm Nay', 'Tonight'], lang: ['Switch to English', 'Chuyển sang tiếng Việt'], sub: ['Nhìn gì trên trời, lúc nào, hướng nào', 'What to look at, when, and which way'],
  tonight: ['Tối nay', 'Tonight'], night: ['Đêm {d}', 'Night of {d}'], prev: ['Đêm trước', 'Night before'], next: ['Đêm sau', 'Night after'], red: ['Đèn đỏ', 'Red light'], 'red.why': ['Ánh sáng đỏ giữ cho mắt bạn quen với bóng tối', 'Red light keeps your eyes used to the dark'],
  'v.dark1': ['Trời tối hẳn từ {a} đến {b}.', 'Properly dark from {a} to {b}.'], 'v.dark2': ['Trời tối hẳn từ {a} đến {b}, rồi lại từ {c} đến {d}.', 'Properly dark from {a} to {b}, then again from {c} to {d}.'],
  'v.bright': ['Trăng sáng suốt đêm. Hợp để ngắm Trăng và hành tinh.', 'Moonlight all night. Good for the Moon and planets.'], 'v.never': ['Đêm nay trời không tối hẳn.', 'It never gets properly dark tonight.'],
  'm.new': ['Không có Trăng.', 'No Moon.'], 'm.rise': ['Trăng sáng {p}, mọc lúc {t}.', 'The Moon is {p} lit and rises at {t}.'], 'm.set': ['Trăng sáng {p}, lặn lúc {t}.', 'The Moon is {p} lit and sets at {t}.'], 'm.all': ['Trăng sáng {p}, ở trên trời cả đêm.', 'The Moon is {p} lit and up all night.'], 'm.none': ['Trăng sáng {p} nhưng nằm dưới chân trời cả đêm.', 'The Moon is {p} lit but below the horizon all night.'],
  first: ['Nên xem trước: {n}, {w}.', 'First up: {n}, {w}.'],
  sun: ['Mặt Trời lặn {a}, mọc {b}.', 'Sunset {a}, sunrise {b}.'], cloud: ['Xem mây', 'Check clouds'], 'cloud.why': ['Hỏi Open-Meteo, chỉ gửi tọa độ làm tròn khoảng 10 km', 'Asks Open-Meteo, sending only your position rounded to about 10 km'], 'cloud.wait': ['Đang hỏi…', 'Asking…'], 'cloud.is': ['Mây che {p} trong đêm', '{p} cloud overnight'], 'cloud.far': ['Chưa có dự báo mây cho đêm này', 'No cloud forecast for this night yet'], 'cloud.fail': ['Không hỏi được. Thử lại', 'No answer. Try again'],
  strip: ['Độ cao qua đêm. Kéo để đổi giờ.', 'Height through the night. Drag to change the time.'], 'strip.aria': ['Giờ trong đêm', 'Time of night'], 'strip.cloud': ['mây', 'cloud'],
  eye: ['Bằng mắt thường', 'With your eyes'], bino: ['Có ống nhòm', 'With binoculars'], scope: ['Có kính thiên văn', 'With a telescope'], none: ['Đêm nay không có gì ở mục này.', 'Nothing here tonight.'],
  best: ['{t}, hướng {d}, cao {a}°', '{t}, {d}, {a}° up'], top: ['{t}, gần đỉnh đầu', '{t}, almost overhead'], washed: ['Trăng làm mờ', 'Dimmed by the Moon'], mag: ['cấp {m}', 'mag {m}'], lit: ['sáng {p}', '{p} lit'],
  soon: ['Sắp tới', 'Coming up'], add: ['Thêm vào lịch', 'Add to calendar'],
  'q.0': ['Trăng mới', 'New Moon'], 'q.1': ['Trăng thượng huyền', 'First quarter'], 'q.2': ['Trăng tròn', 'Full Moon'], 'q.3': ['Trăng hạ huyền', 'Last quarter'],
  'q.0.p': ['Những đêm tối nhất trong tháng.', 'The darkest nights of the month.'], 'q.1.p': ['Hợp nhất để xem hố va chạm bằng kính nhỏ.', 'The best time to see craters in a small telescope.'], 'q.2.p': ['Mọc đúng lúc Mặt Trời lặn.', 'Rises just as the Sun sets.'], 'q.3.p': ['Mọc khoảng nửa đêm, nên chập tối trời tối.', 'Rises around midnight, so evenings are dark.'],
  shower: ['Mưa sao băng {n}', '{n} meteor shower'], 'shower.p': ['Ở chỗ bạn, trời thật tối thì khoảng {r} vệt mỗi giờ lúc cao điểm.', 'From where you are, about {r} an hour at the peak under a truly dark sky.'], 'shower.moon': [' Trăng sáng {p} sẽ làm khó.', ' A {p} lit Moon will get in the way.'],
  pair: ['{a} gần {b}', '{a} near {b}'], 'pair.p': ['Cách nhau {s}, nhìn về hướng {d}.', '{s} apart, looking {d}.'],
  'e.moon-total': ['Nguyệt thực toàn phần', 'Total lunar eclipse'], 'e.moon-partial': ['Nguyệt thực một phần', 'Partial lunar eclipse'], 'e.sun-total': ['Nhật thực toàn phần', 'Total solar eclipse'], 'e.sun-annular': ['Nhật thực hình khuyên', 'Annular solar eclipse'], 'e.sun-partial': ['Nhật thực một phần', 'Partial solar eclipse'],
  'e.p': ['Từ {a} đến {b}, cực đại lúc {t}, che {p} đường kính.', 'From {a} to {b}, greatest at {t}, {p} of the diameter covered.'], 'e.total': ['Từ {a} đến {b}, giữa kỳ lúc {t}. Mặt Trăng sẽ ngả đỏ.', 'From {a} to {b}, middle at {t}. The Moon will turn red.'], 'e.sun': [' Phải có kính lọc chuyên dụng.', ' Use proper eclipse glasses.'],
  facing: ['Đang nhìn về {d}', 'Facing {d}'], 'dome.aria': ['Bản đồ sao. Kéo để xoay, chạm vào một điểm sáng để xem đó là gì.', 'Star chart. Drag to turn it, touch a light to see what it is.'], compass: ['Xoay theo điện thoại', 'Follow my phone'], now: ['Bây giờ', 'Now'],
  place: ['Chọn nơi ngắm', 'Choose a place'], here: ['Dùng vị trí của tôi', 'Use my position'], 'here.no': ['Trình duyệt không cho biết vị trí. Bạn chọn một thành phố nhé.', 'The browser would not give a position. Please pick a city.'], mine: ['Chỗ của tôi', 'My place'], lat: ['Vĩ độ', 'Latitude'], lon: ['Kinh độ', 'Longitude'], use: ['Dùng tọa độ này', 'Use these'], close: ['Đóng', 'Close'], private: ['Vị trí chỉ lưu trên máy bạn.', 'Your position stays on this device.'],
  foot: ['Mọi vị trí được tính ngay trên máy bạn và đã đối chiếu với JPL Horizons. Chạy được khi mất mạng.', 'Every position is worked out on your own device and checked against JPL Horizons. Works offline.'],
} satisfies Record<string, Pair>;
export type Key = keyof typeof W;
let lang: Lang = 'en';
try { const l = localStorage.getItem('lang'); if (l === 'vi') lang = l; } catch { /* storage can be blocked */ }
export const current = () => lang;
/** the big title, in its two colours */
export const heading = () => (lang === 'vi' ? ['Đêm ', 'Nay'] : ['To', 'night']);
export function setLang(l: Lang) { lang = l; try { localStorage.setItem('lang', l); } catch { /* fine */ } }
export const of = (p: readonly [string, string]) => p[lang === 'vi' ? 0 : 1];
export const t = (k: Key, vars: Record<string, string | number> = {}) => of(W[k] as Pair).replace(/\{(\w+)\}/g, (_, n: string) => String(vars[n] ?? ''));
export const locale = () => (lang === 'vi' ? 'vi-VN' : 'en-GB');
export const num = (v: number, d = 0) => v.toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (v: number) => `${num(Math.round(v * 100))}%`;
const WAYS: Pair[] = [['bắc', 'north'], ['đông bắc', 'north-east'], ['đông', 'east'], ['đông nam', 'south-east'], ['nam', 'south'], ['tây nam', 'south-west'], ['tây', 'west'], ['tây bắc', 'north-west']];
export const way = (az: number) => of(WAYS[Math.round(az / 45) % 8]);
