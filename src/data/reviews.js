const daysAgo = (n, hour = 15) => {
  const d = new Date(Date.now() - n * 86_400_000)
  d.setHours(hour, 12, 0, 0)
  return d.toISOString()
}

const review = (id, gameId, userId, rating, comment, days, hidden = false) => ({
  id,
  gameId,
  userId,
  rating,
  comment,
  hidden,
  createdAt: daysAgo(days),
  updatedAt: daysAgo(days),
})

// Every reviewer owns the game through a Success transaction (BR-07, BR-09).
export const reviews = [
  review('r-001', 'call-of-duty-modern-warfare-4', 'u-002', 5, 'Kampanye ceritanya sinematik banget dan misi malamnya bikin tegang dari awal sampai akhir. Gunplay terasa solid dan responsif.', 160),
  review('r-002', 'call-of-duty-modern-warfare-4', 'u-006', 4, 'Kustomisasi Gunsmith-nya detail banget dan mode multiplayer seru dimainkan bareng teman. Ukuran instalasinya lumayan besar, tapi sepadan dengan kualitasnya.', 130),
  review('r-003', 'fc-25', 'u-002', 5, 'FC IQ membuat taktik tim terasa jauh lebih hidup. Pertandingan terasa lebih strategis dan seru dimainkan berjam-jam.', 150),
  review('r-004', 'fc-25', 'u-003', 5, 'Graphics-nya halus dan detail pemainnya sangat bagus. Mode Career juga terasa lebih menarik dibanding sebelumnya.', 25),
  review('r-005', 'fc-25', 'u-006', 4, 'Gameplay multiplayer-nya responsif dan matchmaking cukup stabil. Perlu PC yang lumayan untuk grafik tertinggi.', 120),
  review('r-006', 'ac-bf-resynced', 'u-004', 5, 'Pertempuran laut dan eksplorasi Karibia tetap jadi daya tarik utama. Remake ini terasa jauh lebih mulus.', 140),
  review('r-007', 'ac-bf-resynced', 'u-007', 5, 'Edward Kenway kembali dengan visual yang memukau. Cerita tambahan untuk Blackbeard jadi bonus yang menarik.', 6),
  review('r-011', 'stardew-valley', 'u-001', 5, 'Sudah ratusan jam dan masih belum bosan. Co-op bareng teman bikin makin seru, wajib punya!', 90),
  review('r-012', 'stardew-valley', 'u-003', 5, 'Game santai terbaik. Cocok dimainkan sebelum tidur, festivalnya selalu ditunggu.', 150),
  review('r-013', 'stardew-valley', 'u-007', 5, 'Harga terjangkau, kontennya luar biasa banyak. Pixel art-nya hangat dan nyaman dilihat.', 120),
  review('r-014', 'forza-horizon-6', 'u-004', 5, 'Jepangnya terasa hidup, dari Tokyo sampai jalan pegunungan. Koleksi mobil JDM-nya sangat lengkap.', 70),
  review('r-015', 'forza-horizon-6', 'u-002', 4, 'Handling mobil terasa responsif dan CoLab membuka banyak kemungkinan event bersama teman.', 40),
  review('r-016', 'control-resonant', 'u-003', 5, 'Aberrant-nya terasa kuat dan perubahan bentuk senjata sangat dinamis saat bertarung.', 105),
  review('r-017', 'control-resonant', 'u-006', 5, 'Manhattan yang terdistorsi benar-benar mendukung atmosfer supernatural Remedy.', 60),
  review('r-018', 'control-resonant', 'u-007', 4, 'Build kemampuan dan progresinya menarik. Pertempuran melawan Hissnya sangat intens.', 7),
  review('r-019', 'hollow-depths', 'u-005', 4, 'Main pakai headphone di malam hari = keputusan yang salah (tapi seru). Atmosfernya mencekam sekali.', 80),
]

export default reviews
