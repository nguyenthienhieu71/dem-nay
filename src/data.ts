import type { BodyId } from './astro';
type Pair = [string, string];
export type Tool = 'eye' | 'bino' | 'scope';
export interface Deep { id: string; ra: number; dec: number; mag: number; tool: Tool; name: Pair; about: Pair }

/** Things beyond the Solar System worth stepping outside for. J2000 positions, SIMBAD and Messier catalogue. */
export const DEEP: Deep[] = [
  { id: 'mw', ra: 266.4, dec: -29, mag: 4, tool: 'eye', name: ['Tâm Dải Ngân Hà', 'Heart of the Milky Way'], about: ['Vệt sáng dày nhất của Ngân Hà. Cần trời thật tối, xa đèn phố.', 'The thickest part of the Milky Way. Needs a really dark sky, far from street lights.'] },
  { id: 'm45', ra: 56.75, dec: 24.12, mag: 1.6, tool: 'eye', name: ['Tua Rua (Pleiades)', 'The Pleiades'], about: ['Mắt thường đếm được sáu bảy ngôi, ống nhòm thấy hàng chục.', 'Six or seven stars by eye, dozens in binoculars.'] },
  { id: 'hyades', ra: 66.75, dec: 15.87, mag: 0.5, tool: 'eye', name: ['Cụm sao Hyades', 'The Hyades'], about: ['Chữ V trên mặt Kim Ngưu, cụm sao gần chúng ta nhất.', 'The V in the face of Taurus, the nearest star cluster to us.'] },
  { id: 'm42', ra: 83.82, dec: -5.39, mag: 4, tool: 'eye', name: ['Tinh vân Lạp Hộ', 'Orion Nebula'], about: ['Đốm mờ dưới thắt lưng Lạp Hộ, nơi các ngôi sao đang ra đời.', 'The smudge below Orion’s belt, where stars are being born.'] },
  { id: 'crux', ra: 187.7, dec: -59.7, mag: 0.8, tool: 'eye', name: ['Nam Thập Tự', 'Southern Cross'], about: ['Ở Việt Nam nó nằm sát chân trời nam, nên cần chỗ trống trải.', 'Low in the south from the tropics, so find an open horizon.'] },
  { id: 'lmc', ra: 80.89, dec: -69.76, mag: 0.9, tool: 'eye', name: ['Đám mây Magellan Lớn', 'Large Magellanic Cloud'], about: ['Một thiên hà láng giềng, thấy được bằng mắt từ phía nam.', 'A neighbour galaxy you can see by eye from the south.'] },
  { id: 'm31', ra: 10.68, dec: 41.27, mag: 3.4, tool: 'bino', name: ['Thiên hà Tiên Nữ', 'Andromeda Galaxy'], about: ['Ánh sáng này đi 2,5 triệu năm mới tới mắt bạn.', 'This light took 2.5 million years to reach your eye.'] },
  { id: 'm44', ra: 130.1, dec: 19.67, mag: 3.7, tool: 'bino', name: ['Cụm Tổ Ong', 'Beehive Cluster'], about: ['Đốm sương nhỏ trong Cự Giải, qua ống nhòm hóa thành một đàn sao.', 'A patch of mist in Cancer that turns into a swarm in binoculars.'] },
  { id: 'm7', ra: 268.46, dec: -34.79, mag: 3.3, tool: 'bino', name: ['Cụm sao Ptolemy', 'Ptolemy’s Cluster'], about: ['Ngay trên ngòi của Bọ Cạp.', 'Just above the sting of the Scorpion.'] },
  { id: 'm8', ra: 270.92, dec: -24.38, mag: 6, tool: 'bino', name: ['Tinh vân Đầm Phá', 'Lagoon Nebula'], about: ['Đám mây khí nằm trên vòi của Ấm Trà, chòm Nhân Mã.', 'A cloud of gas above the spout of the Teapot in Sagittarius.'] },
  { id: 'ocen', ra: 201.7, dec: -47.48, mag: 3.9, tool: 'bino', name: ['Omega Centauri', 'Omega Centauri'], about: ['Mười triệu ngôi sao trong một quả cầu.', 'Ten million stars in a ball.'] },
  { id: 'dbl', ra: 34.75, dec: 57.13, mag: 3.7, tool: 'bino', name: ['Cụm sao Đôi', 'Double Cluster'], about: ['Hai cụm sao nằm cạnh nhau giữa Anh Tiên và Tiên Hậu.', 'Two clusters side by side between Perseus and Cassiopeia.'] },
  { id: 'carina', ra: 161.27, dec: -59.87, mag: 3, tool: 'bino', name: ['Tinh vân Thuyền Để', 'Carina Nebula'], about: ['Lớn và sáng hơn cả tinh vân Lạp Hộ, nhưng phải nhìn thật thấp về nam.', 'Bigger and brighter than Orion’s, but very low in the south.'] },
  { id: 'm41', ra: 101.5, dec: -20.75, mag: 4.5, tool: 'bino', name: ['Cụm sao M41', 'Cluster M41'], about: ['Ngay dưới Thiên Lang, ngôi sao sáng nhất trời đêm.', 'Just below Sirius, the brightest star in the night.'] },
  { id: 'm13', ra: 250.42, dec: 36.46, mag: 5.8, tool: 'bino', name: ['Cụm cầu Vũ Tiên', 'Hercules Cluster'], about: ['Năm 1974 người ta đã gửi một bức điện về phía này.', 'In 1974 people sent a radio message this way.'] },
  { id: 'm22', ra: 279.1, dec: -23.9, mag: 5.1, tool: 'bino', name: ['Cụm cầu M22', 'Globular M22'], about: ['Một trong những cụm cầu gần nhất.', 'One of the nearest globular clusters.'] },
  { id: 'albireo', ra: 292.68, dec: 27.96, mag: 3.1, tool: 'scope', name: ['Albireo', 'Albireo'], about: ['Một ngôi sao vàng, một ngôi sao xanh, sát cạnh nhau.', 'One golden star and one blue, side by side.'] },
  { id: 'm57', ra: 283.4, dec: 33.03, mag: 8.8, tool: 'scope', name: ['Tinh vân Chiếc Nhẫn', 'Ring Nebula'], about: ['Lớp vỏ một ngôi sao giống Mặt Trời bỏ lại khi chết.', 'The shell a star like the Sun left behind when it died.'] },
  { id: 'm27', ra: 299.9, dec: 22.72, mag: 7.4, tool: 'scope', name: ['Tinh vân Quả Tạ', 'Dumbbell Nebula'], about: ['Tinh vân hành tinh dễ thấy nhất.', 'The easiest planetary nebula to see.'] },
  { id: 'm81', ra: 148.9, dec: 69.07, mag: 6.9, tool: 'scope', name: ['Thiên hà Bode', 'Bode’s Galaxy'], about: ['Có người bạn M82 nằm cùng một trường nhìn.', 'With its companion M82 in the same view.'] },
  { id: 'm104', ra: 190, dec: -11.62, mag: 8, tool: 'scope', name: ['Thiên hà Vành Mũ', 'Sombrero Galaxy'], about: ['Nhìn gần như ngang cạnh, có một dải bụi cắt đôi.', 'Seen almost edge on, cut in two by a lane of dust.'] },
  { id: 'm51', ra: 202.47, dec: 47.2, mag: 8.4, tool: 'scope', name: ['Thiên hà Xoáy Nước', 'Whirlpool Galaxy'], about: ['Hai thiên hà đang kéo nhau.', 'Two galaxies pulling at each other.'] },
];
export const ABOUT: Record<Exclude<BodyId, 'sun'>, { name: Pair; about: Pair; tool: Tool; colour: string }> = {
  moon: { name: ['Mặt Trăng', 'The Moon'], about: ['Nhìn dọc đường ranh sáng tối, chỗ đó hố va chạm hiện rõ nhất.', 'Look along the line between light and dark: craters stand out most there.'], tool: 'eye', colour: '#f3ead2' },
  mercury: { name: ['Sao Thủy', 'Mercury'], about: ['Luôn nằm sát Mặt Trời, chỉ ló ra một lúc trong hoàng hôn hoặc bình minh.', 'Never far from the Sun: a short while at dusk or dawn is all you get.'], tool: 'eye', colour: '#c9b7a4' },
  venus: { name: ['Sao Kim', 'Venus'], about: ['Sao Hôm và sao Mai đều là nó. Sáng nhất bầu trời sau Mặt Trăng.', 'Both the evening star and the morning star. Brightest thing up there after the Moon.'], tool: 'eye', colour: '#fff0c9' },
  mars: { name: ['Sao Hỏa', 'Mars'], about: ['Chấm màu cam không nhấp nháy.', 'An orange dot that does not twinkle.'], tool: 'eye', colour: '#ff8a5c' },
  jupiter: { name: ['Sao Mộc', 'Jupiter'], about: ['Ống nhòm giữ thật vững là thấy bốn vệ tinh Galileo từng thấy.', 'Hold binoculars steady and you can see the four moons Galileo saw.'], tool: 'eye', colour: '#ffd9a8' },
  saturn: { name: ['Sao Thổ', 'Saturn'], about: ['Kính thiên văn nhỏ, phóng khoảng 30 lần, là thấy vành đai.', 'A small telescope at about 30 times shows the rings.'], tool: 'eye', colour: '#f0dca0' },
  uranus: { name: ['Sao Thiên Vương', 'Uranus'], about: ['Chấm xanh nhạt, cần ống nhòm và biết chính xác chỗ nhìn.', 'A pale blue-green dot. Take binoculars and know exactly where to look.'], tool: 'bino', colour: '#a8f0ee' },
  neptune: { name: ['Sao Hải Vương', 'Neptune'], about: ['Hành tinh duy nhất không bao giờ thấy được bằng mắt thường.', 'The one planet that is never visible to the naked eye.'], tool: 'scope', colour: '#8fb0ff' },
};
/** Peak dates are solar longitudes (J2000), as the International Meteor Organization lists them. */
export const SHOWERS: { id: string; at: number; ra: number; dec: number; zhr: number; name: Pair }[] = [
  { id: 'qua', at: 283.15, ra: 230, dec: 49, zhr: 80, name: ['Quadrantids', 'Quadrantids'] }, { id: 'lyr', at: 32.32, ra: 271, dec: 34, zhr: 18, name: ['Thiên Cầm (Lyrids)', 'Lyrids'] },
  { id: 'eta', at: 45.5, ra: 338, dec: -1, zhr: 50, name: ['Eta Bảo Bình', 'Eta Aquariids'] }, { id: 'sda', at: 127, ra: 340, dec: -16, zhr: 25, name: ['Nam Delta Bảo Bình', 'Southern Delta Aquariids'] },
  { id: 'per', at: 140, ra: 48, dec: 58, zhr: 100, name: ['Anh Tiên (Perseids)', 'Perseids'] }, { id: 'ori', at: 208, ra: 95, dec: 16, zhr: 20, name: ['Lạp Hộ (Orionids)', 'Orionids'] },
  { id: 'leo', at: 235.27, ra: 152, dec: 22, zhr: 10, name: ['Sư Tử (Leonids)', 'Leonids'] }, { id: 'gem', at: 262.2, ra: 112, dec: 33, zhr: 150, name: ['Song Tử (Geminids)', 'Geminids'] }, { id: 'urs', at: 270.7, ra: 217, dec: 76, zhr: 10, name: ['Tiểu Hùng (Ursids)', 'Ursids'] },
];
const VN = 'Asia/Ho_Chi_Minh';
export const CITIES: [string, number, number, string][] = [
  ['Hà Nội', 21.03, 105.85, VN], ['TP. Hồ Chí Minh', 10.78, 106.7, VN], ['Đà Nẵng', 16.06, 108.22, VN], ['Hải Phòng', 20.86, 106.68, VN], ['Cần Thơ', 10.04, 105.79, VN], ['Huế', 16.46, 107.59, VN], ['Nha Trang', 12.24, 109.19, VN], ['Đà Lạt', 11.94, 108.44, VN],
  ['Buôn Ma Thuột', 12.67, 108.04, VN], ['Pleiku', 13.98, 108, VN], ['Quy Nhơn', 13.78, 109.22, VN], ['Vinh', 18.68, 105.68, VN], ['Thanh Hóa', 19.81, 105.78, VN], ['Hạ Long', 20.95, 107.08, VN], ['Sa Pa', 22.34, 103.84, VN], ['Hà Giang', 22.82, 104.98, VN], ['Điện Biên Phủ', 21.39, 103.02, VN],
  ['Phan Thiết', 10.93, 108.1, VN], ['Vũng Tàu', 10.35, 107.08, VN], ['Phú Quốc', 10.22, 103.97, VN], ['Côn Đảo', 8.69, 106.61, VN], ['Cà Mau', 9.18, 105.15, VN],
  ['Bangkok', 13.76, 100.5, 'Asia/Bangkok'], ['Singapore', 1.35, 103.82, 'Asia/Singapore'], ['Tokyo', 35.68, 139.69, 'Asia/Tokyo'], ['Seoul', 37.57, 126.98, 'Asia/Seoul'], ['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Paris', 48.86, 2.35, 'Europe/Paris'], ['London', 51.51, -0.13, 'Europe/London'], ['New York', 40.71, -74.01, 'America/New_York'], ['San Francisco', 37.77, -122.42, 'America/Los_Angeles'],
];
/** the figures worth a name on the chart; Vietnamese names follow the usual Sino-Vietnamese ones */
export const FIGURES: Record<string, Pair> = {
  And: ['Tiên Nữ', 'Andromeda'], Aqr: ['Bảo Bình', 'Aquarius'], Aql: ['Thiên Ưng', 'Aquila'], Ari: ['Bạch Dương', 'Aries'], Aur: ['Ngự Phu', 'Auriga'], Boo: ['Mục Phu', 'Boötes'], Cnc: ['Cự Giải', 'Cancer'], CMa: ['Đại Khuyển', 'Canis Major'], CMi: ['Tiểu Khuyển', 'Canis Minor'], Cap: ['Ma Kết', 'Capricornus'],
  Car: ['Thuyền Để', 'Carina'], Cas: ['Tiên Hậu', 'Cassiopeia'], Cen: ['Bán Nhân Mã', 'Centaurus'], Cep: ['Tiên Vương', 'Cepheus'], Cet: ['Kình Ngư', 'Cetus'], CrB: ['Bắc Miện', 'Corona Borealis'], Crv: ['Ô Nha', 'Corvus'], Cru: ['Nam Thập Tự', 'Crux'], Cyg: ['Thiên Nga', 'Cygnus'], Dra: ['Thiên Long', 'Draco'],
  Eri: ['Ba Giang', 'Eridanus'], Gem: ['Song Tử', 'Gemini'], Her: ['Vũ Tiên', 'Hercules'], Hya: ['Trường Xà', 'Hydra'], Leo: ['Sư Tử', 'Leo'], Lib: ['Thiên Bình', 'Libra'], Lyr: ['Thiên Cầm', 'Lyra'], Oph: ['Xà Phu', 'Ophiuchus'], Ori: ['Lạp Hộ', 'Orion'], Pav: ['Khổng Tước', 'Pavo'],
  Peg: ['Phi Mã', 'Pegasus'], Per: ['Anh Tiên', 'Perseus'], Phe: ['Phượng Hoàng', 'Phoenix'], Psc: ['Song Ngư', 'Pisces'], PsA: ['Nam Ngư', 'Piscis Austrinus'], Pup: ['Thuyền Vĩ', 'Puppis'], Sgr: ['Nhân Mã', 'Sagittarius'], Sco: ['Bọ Cạp', 'Scorpius'], Tau: ['Kim Ngưu', 'Taurus'], UMa: ['Đại Hùng', 'Ursa Major'], UMi: ['Tiểu Hùng', 'Ursa Minor'], Vel: ['Thuyền Phàm', 'Vela'], Vir: ['Xử Nữ', 'Virgo'],
};
