/* CBT-AI - Proyek Akhir Dasar Pemrograman
 * Alur mengikuti flowchart Mahasiswa, Dosen, dan Admin Keuangan.
 * Browser tidak boleh menulis berkas langsung, jadi data disimpan di localStorage.
 * Struktur tabelnya sama dengan berkas contoh pada folder data/.
 */
(function () {
'use strict';

/* ============ 1. SKEMA & DATA AWAL (data fiktif) ============ */
const STORE_KEY = 'cbtai_db_v1';
const TABLES = {
  akun_dosen:   ['id_dosen', 'nama', 'pin'],
  akun_admin:   ['id_admin', 'nama', 'pin'],
  bank_soal:    ['id_soal', 'id_dosen', 'jenis', 'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'kunci', 'bobot'],
  ujian:        ['token', 'id_dosen', 'nama_ujian', 'status'],
  pembayaran:   ['nim', 'nama', 'nominal', 'kode_bukti', 'status', 'waktu_konfirmasi'],
  jawaban_esai: ['token', 'nim', 'id_soal', 'jawaban', 'skor', 'catatan'],
  rekap_nilai:  ['token', 'nim', 'nama', 'poin_pg', 'poin_esai', 'total_bobot', 'nilai_akhir', 'predikat', 'status_nilai', 'waktu_selesai']
};

function seed() {
  const soal = (id, d, j, q, a, b, c, dd, k, w) => ({ id_soal: String(id), id_dosen: d, jenis: j, pertanyaan: q, opsi_a: a, opsi_b: b, opsi_c: c, opsi_d: dd, kunci: k, bobot: String(w) });
  return {
    akun_dosen: [{ id_dosen: 'D01', nama: 'Bu Rina', pin: '4821' }, { id_dosen: 'D02', nama: 'Pak Hadi', pin: '7390' }],
    akun_admin: [{ id_admin: 'A01', nama: 'Admin Keuangan', pin: '9001' }],
    bank_soal: [
      soal(1, 'D01', 'PG', 'Fungsi bawaan Python untuk membaca input dari pengguna?', 'print()', 'input()', 'len()', 'int()', 'B', 10),
      soal(2, 'D01', 'PG', 'Tipe data untuk bilangan desimal adalah?', 'int', 'str', 'float', 'bool', 'C', 10),
      soal(3, 'D01', 'PG', 'Kata kunci perulangan dengan jumlah iterasi yang diketahui?', 'for', 'if', 'def', 'try', 'A', 10),
      soal(4, 'D01', 'ESAI', 'Jelaskan perbedaan perulangan for dan while!', '', '', '', '', '', 20),
      soal(5, 'D02', 'PG', 'Struktur data yang menyimpan pasangan kunci dan nilai?', 'list', 'tuple', 'dictionary', 'set', 'C', 10),
      soal(6, 'D02', 'PG', 'Modul bawaan Python untuk membaca berkas CSV?', 'csv', 'json', 'math', 'random', 'A', 10),
      soal(7, 'D02', 'ESAI', 'Mengapa exception handling penting dalam sebuah program?', '', '', '', '', '', 20)
    ],
    ujian: [
      { token: 'DPUTS01', id_dosen: 'D01', nama_ujian: 'UTS Dasar Pemrograman', status: 'AKTIF' },
      { token: 'DPQUIZ2', id_dosen: 'D02', nama_ujian: 'Kuis Struktur Data', status: 'AKTIF' }
    ],
    pembayaran: [
      { nim: '6725301045', nama: 'Ani Puspita', nominal: '50000', kode_bukti: 'TRX-0001', status: 'LUNAS', waktu_konfirmasi: '2026-11-20 10:00:00' },
      { nim: '6725301050', nama: 'Dimas', nominal: '50000', kode_bukti: '', status: 'BELUM', waktu_konfirmasi: '' },
      { nim: '6725301051', nama: 'Budi Santoso', nominal: '50000', kode_bukti: 'TRX-0003', status: 'MENUNGGU', waktu_konfirmasi: '2026-11-28 14:20:00' },
      { nim: '6725301052', nama: 'Citra Lestari', nominal: '50000', kode_bukti: 'TRX-0004', status: 'DITOLAK', waktu_konfirmasi: '2026-11-27 09:15:00' }
    ],
    jawaban_esai: [],
    rekap_nilai: []
  };
}

let DB = loadDB();
function loadDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (Object.keys(TABLES).every(k => Array.isArray(d[k]))) return d;
    }
  } catch (e) { /* data rusak: pakai data awal */ }
  return seed();
}
function muatUlang() {
  try { if (localStorage.getItem(STORE_KEY)) DB = loadDB(); } catch (e) { /* tetap pakai data di memori */ }
}
function saveDB() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
  catch (e) { toast('Gagal menyimpan data di peramban.', 'bad'); }
}

/* ============ 3. UTIL ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><circle cx="16" cy="15" r="1"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/><path d="M12 6v14"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chart: '<path d="M4 20V4M4 20h16"/><rect x="8" y="12" width="3" height="5"/><rect x="13" y="8" width="3" height="9"/>',
  logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  power: '<path d="M12 3v9"/><path d="M7 6.5a8 8 0 1010 0"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'
};
const ic = n => '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[n] + '</svg>';

function toast(msg, type) {
  const m = $('#modal');
  if (m.open) { /* dialog menutupi notifikasi, jadi pesan ditampilkan di dalamnya */
    let g = m.querySelector('.galat');
    if (!g) { g = document.createElement('div'); g.className = 'galat'; g.setAttribute('role', 'alert'); m.prepend(g); }
    g.textContent = msg; m.scrollTop = 0; return;
  }
  const t = $('#toast'), el = document.createElement('div');
  if (type === 'bad') el.className = 'merah';
  el.innerHTML = ic(type === 'bad' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
  t.innerHTML = ''; t.appendChild(el);
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.innerHTML = ''; }, 3200);
}
function openModal(html) { const m = $('#modal'); m.innerHTML = html; if (!m.open) m.showModal(); }
function closeModal() { const m = $('#modal'); if (m.open) m.close(); m.innerHTML = ''; }
function now() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
const fmt = n => Number(n).toFixed(2).replace('.', ',');
const rupiah = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const BADGE = { LUNAS: 'ya', AKTIF: 'ya', FINAL: 'ya', MENUNGGU: 'tunggu', 'MENUNGGU KOREKSI': 'tunggu', DITOLAK: 'tidak', BELUM: '', NONAKTIF: '', PG: '', ESAI: '' };
const badge = t => '<span class="lencana ' + (BADGE[t] || '') + '">' + esc(t) + '</span>';
const alertBox = (type, ico, msg) => '<div class="' + ({ ok: 'pesan ya', warn: 'pesan tunggu', bad: 'galat', info: 'pesan' }[type]) + '">' + ic(ico) + '<div>' + msg + '</div></div>';
const empty = msg => '<div class="kosong">' + ic('file') + '<p>' + esc(msg) + '</p></div>';
const panel = (isi, kelas) => '<section class="panel kaca ' + (kelas || '') + '">' + isi + '</section>';
const angka = list => '<div class="angka">' + list.map(x => '<div class="kaca"><span class="redup">' + x[0] + '</span><strong>' + x[1] + '</strong></div>').join('') + '</div>';
const medan = (label, input) => '<label class="medan"><span>' + label + '</span>' + input + '</label>';

/* ============ 4. LOGIKA BISNIS (sesuai buku panduan) ============ */
function tentukanPredikat(n) { return n >= 85 ? 'Sangat Baik' : n >= 70 ? 'Baik' : n >= 60 ? 'Cukup' : 'Perlu Perbaikan'; }
function hitungNilaiAkhir(poinPg, poinEsai, totalBobot) { return totalBobot > 0 ? (poinPg + poinEsai) / totalBobot * 100 : 0; }
function buatIdSoalBaru() { return DB.bank_soal.length === 0 ? 1 : Math.max.apply(null, DB.bank_soal.map(s => Number(s.id_soal))) + 1; }
function soalMilikDosen(id) { return DB.bank_soal.filter(s => s.id_dosen === id); }
function validBobot(t) { return /^\d+$/.test(t) && Number(t) >= 1 && Number(t) <= 100; }
function validToken(t) { return /^[A-Za-z0-9]{6,10}$/.test(t); }
function cekIzinUjian(nim) {
  const p = DB.pembayaran.find(r => r.nim === nim);
  if (!p) return [false, 'NIM belum terdaftar. Hubungi admin keuangan.'];
  const st = String(p.status).trim().toUpperCase();
  if (st === 'LUNAS') return [true, 'Pembayaran terverifikasi. Silakan lanjut ke token ujian.'];
  if (st === 'MENUNGGU') return [false, 'Konfirmasi pembayaran Anda sedang diverifikasi admin.'];
  if (st === 'DITOLAK') return [false, 'Bukti pembayaran ditolak. Silakan konfirmasi ulang.'];
  return [false, 'Anda belum membayar biaya ujian.'];
}
/* Data soal pada saat dijawab: tetap bisa dikoreksi walau soal diubah / dihapus */
function infoSoalEsai(j) {
  if (j.bobot) return { bobot: Number(j.bobot), pertanyaan: j.pertanyaan };
  const s = DB.bank_soal.find(x => x.id_soal === j.id_soal);
  return { bobot: s ? Number(s.bobot) : 0, pertanyaan: s ? s.pertanyaan : '' };
}
function tokenMilikDosen(id) { return DB.ujian.filter(u => u.id_dosen === id).map(u => u.token); }

/* Hitung ulang rekap bila semua esai satu mahasiswa pada satu token sudah dinilai */
function finalisasiBilaLengkap(token, nim) {
  const es = DB.jawaban_esai.filter(j => j.token === token && j.nim === nim);
  if (es.some(j => j.skor === '')) return false;
  const rk = DB.rekap_nilai.find(r => r.token === token && r.nim === nim);
  if (!rk) return false;
  const poinEsai = es.reduce((a, j) => a + Number(j.skor), 0);
  const nilai = hitungNilaiAkhir(Number(rk.poin_pg), poinEsai, Number(rk.total_bobot));
  rk.poin_esai = String(poinEsai);
  rk.nilai_akhir = nilai.toFixed(2);
  rk.predikat = tentukanPredikat(nilai);
  rk.status_nilai = 'FINAL';
  return true;
}

/* ============ 5. STATE ============ */
const S = { role: null, user: null, view: '', exam: null, result: null, tokenFails: 0, tokenMsg: '', percobaan: 0 };

const NAV = {
  mahasiswa: [['home', 'Beranda', 'home'], ['bayar', 'Bayar', 'wallet'], ['ujian', 'Ujian', 'book'], ['nilai', 'Nilai', 'chart']],
  dosen: [['home', 'Menu Utama', 'home'], ['soal', 'Bank Soal Saya', 'book'], ['token', 'Token Ujian', 'key'], ['koreksi', 'Koreksi Esai', 'edit'], ['stat', 'Statistik Kelas', 'chart']],
  admin: [['home', 'Menu', 'home'], ['daftar', 'Daftarkan', 'plus'], ['data', 'Data', 'list'], ['verif', 'Verifikasi', 'shield']]
};
const JUDUL = { mahasiswa: { home: 'Beranda', bayar: 'Konfirmasi Pembayaran', ujian: 'Mulai Ujian', nilai: 'Lihat Nilai' }, dosen: { home: 'Menu Utama', soal: 'Bank Soal Saya', token: 'Token Ujian', koreksi: 'Koreksi Jawaban Esai', stat: 'Statistik Kelas' }, admin: { home: 'Menu Admin Keuangan', daftar: 'Daftarkan Peserta', data: 'Data Pembayaran', verif: 'Verifikasi Pembayaran' } };
/* Tombol aksi melayang: jalan pintas tiap peran */
const AKSI = {
  mahasiswa: [['ujian', 'Mulai ujian', 'book'], ['bayar', 'Konfirmasi pembayaran', 'wallet'], ['nilai', 'Lihat nilai', 'chart']],
  dosen: [['tambah', 'Tambah soal', 'plus'], ['token', 'Buat token ujian', 'key'], ['koreksi', 'Koreksi esai', 'edit']],
  admin: [['daftar', 'Daftarkan peserta', 'plus'], ['verif', 'Verifikasi pembayaran', 'shield'], ['data', 'Lihat data pembayaran', 'list']]
};
/* Nomor menu sama dengan flowchart. [tujuan, judul, ikon, keterangan] */
const MENU = {
  mahasiswa: [['bayar', 'Konfirmasi pembayaran', 'wallet', 'Kirim kode bukti bayar.'], ['ujian', 'Mulai ujian', 'book', 'Masukkan token dari dosen.'], ['nilai', 'Lihat nilai', 'chart', 'Nilai, predikat, dan catatan dosen.']],
  dosen: [['tambah', 'Tambah soal', 'plus', 'Pilihan ganda atau esai.'], ['soal', 'Lihat soal saya', 'eye', 'Daftar soal beserta kunci.'], ['soal', 'Ubah soal', 'edit', 'Perbarui isi atau bobot.'], ['soal', 'Hapus soal', 'trash', 'Dengan konfirmasi.'],
    ['token', 'Buat token ujian', 'key', 'Token 6-10 karakter.'], ['token', 'Aktif / nonaktifkan ujian', 'power', 'Buka atau tutup ujian.'], ['koreksi', 'Koreksi jawaban esai', 'check', 'Identitas peserta disembunyikan.'], ['stat', 'Statistik kelas', 'chart', 'Rata-rata dan predikat.']],
  admin: [['daftar', 'Daftarkan peserta', 'plus', 'Status awal BELUM.'], ['data', 'Lihat data pembayaran', 'list', 'Seluruh peserta ujian.'], ['verif', 'Verifikasi pembayaran', 'shield', 'Tetapkan LUNAS atau DITOLAK.']]
};
function menuHTML(role) {
  const kartu = (no, ico, judul, ket, tombol) => '<article class="panel kaca"><span class="lambang">' + ic(ico) + '</span><span class="lencana">Menu ' + no + '</span><h3>' + judul + '</h3><p class="redup">' + ket + '</p>' + tombol + '</article>';
  return '<div class="petak">' + MENU[role].map((m, i) => kartu(i + 1, m[2], m[1], m[3],
    '<button class="tombol" data-act="menu" data-id="' + m[0] + '" data-menu="' + (i + 1) + '">Buka ' + ic('arrow') + '</button>')).join('') +
    kartu(MENU[role].length + 1, 'logout', 'Kembali', 'Keluar ke portal utama.', '<button class="tombol halus" data-act="logout">' + ic('back') + 'Kembali</button>') + '</div>';
}
const ROLE_LABEL = { mahasiswa: 'Mahasiswa', dosen: 'Dosen', admin: 'Admin Keuangan' };

/* ============ 6. PORTAL LOGIN & LOADING ============ */
const HINTS = {
  mahasiswa: 'Akun uji: NIM <b>6725301045</b> (LUNAS) atau <b>6725301050</b> (BELUM).',
  dosen: 'Akun uji: <b>D01</b> / <b>4821</b> atau <b>D02</b> / <b>7390</b>.',
  admin: 'Akun uji: <b>A01</b> / <b>9001</b>.'
};
const MEREK = '<div class="merek"><span class="lambang">' + ic('cap') + '</span><span>CBT-AI<small>Computer Based Test</small></span></div>';
function formMasuk(r) {
  const isi = r === 'mahasiswa'
    ? medan('NIM', '<input type="text" name="nim" inputmode="numeric" maxlength="10" placeholder="10 digit NIM">')
    : medan(r === 'dosen' ? 'ID Dosen' : 'ID Admin', '<input type="text" name="uid" placeholder="' + (r === 'dosen' ? 'Contoh: D01' : 'Contoh: A01') + '">') +
      '<div class="medan"><label for="pin">PIN</label><div class="sandi"><input type="password" id="pin" name="pin" placeholder="PIN"><button type="button" data-act="lihat-pin" aria-label="Tampilkan PIN">' + ic('eye') + '</button></div></div>';
  return '<form class="formulir" data-form="login" autocomplete="off" novalidate><div id="login-err" class="galat" role="alert" hidden></div>' + isi +
    '<button class="tombol penuh" type="submit">Masuk ' + ic('arrow') + '</button><p class="redup">' + HINTS[r] + '</p></form>';
}
function renderPortal() {
  const r = S.role, box = $('#screen-login');
  if (!r) {
    const peran = [['mahasiswa', 'user', 'Konfirmasi pembayaran, kerjakan ujian dengan token, lalu lihat nilai dan predikat.'], ['dosen', 'book', 'Susun soal, buat token ujian, koreksi esai, dan lihat statistik kelas.'], ['admin', 'wallet', 'Daftarkan peserta dan verifikasi pembayaran ujian.']];
    box.innerHTML = '<header class="kepala wadah">' + MEREK + '<span class="tanggal">' + new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</span></header>' +
      '<div class="wadah"><div class="pita"><h1>Ujian Dasar Pemrograman berbasis komputer</h1><p>Pilih pintu masuk sesuai peran Anda.</p></div></div>' +
      '<div class="pintu">' + peran.map(x => '<button type="button" class="kartu-peran kaca" data-act="role" data-id="' + x[0] + '"><span class="lambang">' + ic(x[1]) + '</span><h2>' + ROLE_LABEL[x[0]] + '</h2><span class="redup">' + x[2] + '</span><span class="masuk">Masuk ' + ic('arrow') + '</span></button>').join('') + '</div>' +
      '<div id="login-err" class="galat wadah" role="alert" style="margin-top:20px" hidden></div>' +
      '<ol class="alur wadah">' + [['Bayar', 'Kirim kode bukti fiktif.'], ['Verifikasi', 'Admin menetapkan status LUNAS.'], ['Ujian', 'Masukkan token dari dosen.'], ['Nilai', 'Nilai tampil setelah berstatus FINAL.']].map(x => '<li><h3>' + x[0] + '</h3><p class="redup">' + x[1] + '</p></li>').join('') + '</ol>' +
      '<p class="kaki">Program Studi Sistem Informasi &middot; Universitas Pancasakti Tegal</p>';
    return;
  }
  const kembali = '<div class="kembali"><button type="button" class="tombol halus kecil" data-act="portal">' + ic('back') + 'Menu utama</button></div>';
  const lambang = ico => '<span class="lambang">' + ic(ico) + '</span>';
  if (r === 'mahasiswa') box.innerHTML = '<div class="masuk-hal m-mahasiswa">' + kembali + '<main class="masuk-kartu kaca">' + lambang('user') + '<h2>Masuk Mahasiswa</h2><p class="redup">Masukkan NIM 10 digit Anda.</p>' + formMasuk(r) + '</main></div>';
  else if (r === 'dosen') box.innerHTML = '<div class="masuk-hal m-dosen">' + kembali + '<div class="sisi"><h1>Ruang Dosen</h1><p>Susun soal, buka ujian, dan nilai jawaban esai tanpa melihat identitas peserta.</p></div><div class="tengah"><main class="masuk-kartu kaca">' + lambang('book') + '<h2>Masuk Dosen</h2><p class="redup">Masukkan ID dan PIN Anda.</p>' + formMasuk(r) + '</main></div></div>';
  else box.innerHTML = '<div class="masuk-hal m-admin">' + kembali + '<main class="masuk-kartu kaca"><div>' + lambang('wallet') + '<h2>Admin Keuangan</h2><p class="redup">Kelola pendaftaran dan verifikasi pembayaran peserta ujian.</p></div>' + formMasuk(r) + '</main></div>';
  box.querySelector('input').focus();
}
function loginErr(msg) { const e = $('#login-err'); e.innerHTML = ic('alert') + '<div>' + esc(msg) + '</div>'; e.hidden = false; }
/* Flowchart: pesan tampil, lalu kembali ke menu utama */
function tolakKeMenu(msg) { S.role = null; renderPortal(); loginErr(msg); }

function doLogin(form) {
  const r = S.role;
  if (r === 'mahasiswa') {
    const nim = form.elements.nim.value.trim();
    if (!/^\d{10}$/.test(nim)) return tolakKeMenu('NIM harus 10 digit angka.');
    const p = DB.pembayaran.find(x => x.nim === nim);
    if (!p) return tolakKeMenu('NIM belum terdaftar. Hubungi admin keuangan.');
    return masuk({ role: r, id: nim, nama: p.nama });
  }
  const id = form.elements.uid.value.trim().toUpperCase(), pin = form.elements.pin.value.trim();
  const tbl = r === 'dosen' ? DB.akun_dosen : DB.akun_admin, key = r === 'dosen' ? 'id_dosen' : 'id_admin';
  const acc = tbl.find(a => a[key] === id && a.pin === pin);
  if (acc) return masuk({ role: r, id: id, nama: acc.nama });
  S.percobaan++;
  if (S.percobaan >= 3) return tolakKeMenu('Akses ditolak: ID atau PIN salah 3 kali.');
  form.elements.pin.value = '';
  loginErr('ID atau PIN salah. Sisa percobaan: ' + (3 - S.percobaan));
}

function masuk(user) {
  S.user = user; S.exam = null; S.result = null; S.tokenFails = 0;
  try { sessionStorage.setItem('cbtai_user', JSON.stringify(user)); } catch (e) { /* abaikan */ }
  const splash = $('#screen-loading'), txt = $('#loading-text');
  splash.classList.remove('selesai');
  $('#screen-login').hidden = true; $('#screen-login').innerHTML = '';
  window.scrollTo(0, 0);
  const steps = ['Menyiapkan data...', 'Memuat bank soal...', 'Menyiapkan menu ' + ROLE_LABEL[user.role] + '...'];
  txt.textContent = steps[0];
  setTimeout(() => { txt.textContent = steps[1]; }, 600);
  setTimeout(() => { txt.textContent = steps[2]; }, 1200);
  setTimeout(() => { splash.classList.add('selesai'); S.view = 'home'; renderApp(); toast('Selamat datang, ' + user.nama, 'ok'); }, 1800);
}
function keluar() {
  if (S.exam) return toast('Selesaikan ujian terlebih dahulu.', 'bad');
  S.user = null; S.result = null; closeModal(); $('#toast').innerHTML = '';
  try { sessionStorage.removeItem('cbtai_user'); sessionStorage.removeItem('cbtai_exam'); } catch (e) { /* abaikan */ }
  $('#screen-app').hidden = true; $('#screen-app').innerHTML = '';
  $('#screen-login').hidden = false; S.role = null; renderPortal(); window.scrollTo(0, 0);
}

/* ============ 7. KERANGKA APLIKASI ============ */
const tombolNav = (role, teks) => NAV[role].map(n => '<button data-act="nav" data-id="' + n[0] + '">' + ic(n[2]) + (teks ? '<span>' + n[1] + '</span>' : n[1]) + '</button>').join('');
function renderApp() {
  const u = S.user, box = $('#screen-app');
  const siapa = '<div class="merek"><span class="lambang">' + ic('cap') + '</span><span>' + esc(u.nama) + '<small>' + ROLE_LABEL[u.role] + ' &middot; ' + esc(u.id) + '</small></span></div>';
  const bilah = '<header class="bilah kaca">' + siapa + '<button class="tombol halus kecil keluar-btn" data-act="logout">' + ic('logout') + 'Keluar</button></header>';
  const judul = '<h2 id="title"></h2>';
  if (u.role === 'dosen') {
    box.innerHTML = '<div class="d-kerangka"><aside class="samping" id="nav">' + MEREK + tombolNav('dosen', true) + '<button class="akhir keluar-btn" data-act="logout">' + ic('logout') + '<span>Keluar</span></button></aside>' +
      '<main class="isi">' + '<div class="judul-baris">' + judul + '<span class="lencana">' + esc(u.nama) + ' &middot; ' + esc(u.id) + '</span></div><div id="content" class="isi" style="padding:0"></div></main></div>';
  } else if (u.role === 'admin') {
    box.innerHTML = bilah + '<main class="wadah isi"><nav class="segmen kaca" id="nav">' + tombolNav('admin', true) + '</nav>' + judul + '<div id="content" class="isi" style="padding:0"></div></main>';
  } else {
    box.innerHTML = bilah + '<main class="wadah isi">' + judul + '<div id="content" class="isi" style="padding:0"></div></main><nav class="tabbar kaca" id="nav">' + tombolNav('mahasiswa', true) + '</nav>';
  }
  box.hidden = false;
  box.insertAdjacentHTML('beforeend', '<div class="aksi" id="aksi"></div>');
  render();
}
function renderAksi(buka) {
  const a = $('#aksi'); if (!a) return;
  a.hidden = !!S.exam;
  a.innerHTML = (buka ? '<div class="aksi-menu kaca">' + AKSI[S.user.role].map(x => '<button data-act="menu" data-id="' + x[0] + '">' + ic(x[2]) + x[1] + '</button>').join('') + '<button data-act="logout">' + ic('logout') + 'Keluar</button></div>' : '') +
    '<button class="aksi-utama" data-act="aksi" aria-expanded="' + !!buka + '" aria-label="Tombol aksi">' + ic('plus') + '</button>';
}
function render() {
  const nav = NAV[S.user.role].find(n => n[0] === S.view) || NAV[S.user.role][0];
  S.view = nav[0];
  $('#title').textContent = S.exam ? 'Sesi Ujian' : JUDUL[S.user.role][S.view];
  document.querySelectorAll('#nav [data-act=nav]').forEach(b => { if (b.dataset.id === S.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const tab = document.querySelector('.tabbar'); if (tab) tab.hidden = !!S.exam;
  renderAksi(false);
  const fn = VIEWS[S.user.role][S.view];
  $('#content').innerHTML = fn();
  simpanSesiUjian();
}
function simpanSesiUjian() {
  try {
    if (S.exam) sessionStorage.setItem('cbtai_exam', JSON.stringify(S.exam));
    else sessionStorage.removeItem('cbtai_exam');
  } catch (e) { /* abaikan */ }
}
function go(view) {
  if (S.exam) return toast('Selesaikan ujian terlebih dahulu.', 'bad');
  S.view = view; S.result = null; S.tokenFails = 0; S.tokenMsg = '';
  render(); window.scrollTo(0, 0);
}

/* ============ 8. TAMPILAN MAHASISWA (F3 + sesi ujian + F2 lihat nilai) ============ */
function statusPembayaran() { return DB.pembayaran.find(r => r.nim === S.user.id); }

function vMhsHome() {
  const p = statusPembayaran(), [ok, msg] = cekIzinUjian(S.user.id);
  const nilai = DB.rekap_nilai.filter(r => r.nim === S.user.id);
  return '<div class="sambut"><h2>Halo, ' + esc(S.user.nama) + '</h2><p>' + esc(msg) + '</p></div>' +
    angka([['Status pembayaran', badge(p.status)], ['Ujian dikerjakan', nilai.length], ['Nilai FINAL', nilai.filter(r => r.status_nilai === 'FINAL').length]]) + menuHTML('mahasiswa');
}
function vMhsBayar() {
  const p = statusPembayaran(), st = String(p.status).toUpperCase();
  let body;
  if (st === 'LUNAS') body = alertBox('ok', 'check', 'Pembayaran Anda sudah LUNAS. Anda dapat langsung mulai ujian.');
  else if (st === 'MENUNGGU') body = alertBox('info', 'info', 'Kode bukti <b>' + esc(p.kode_bukti) + '</b> sudah dikirim dan sedang diverifikasi admin.');
  else body = (st === 'DITOLAK' ? alertBox('bad', 'alert', 'Bukti sebelumnya ditolak. Silakan konfirmasi ulang.') : '') +
    '<form class="formulir" data-form="bayar">' + medan('Kode bukti bayar (fiktif)', '<input type="text" name="kode" maxlength="20" placeholder="Contoh: TRX-0002">') +
    '<button class="tombol" type="submit">' + ic('check') + 'Kirim konfirmasi</button></form>' +
    alertBox('warn', 'shield', 'Pembayaran hanya simulasi. Jangan memasukkan nomor rekening, nomor kartu, atau PIN bank.');
  return panel('<h3>Pembayaran biaya ujian</h3><dl class="kv"><dt>Nominal</dt><dd>' + rupiah(p.nominal) + '</dd><dt>Status</dt><dd>' + badge(p.status) + '</dd><dt>Waktu konfirmasi</dt><dd>' + esc(p.waktu_konfirmasi || '-') + '</dd></dl>' + body, 'sempit');
}
function vMhsUjian() {
  if (S.exam) return examHTML();
  if (S.result) return resultHTML();
  const [ok, msg] = cekIzinUjian(S.user.id);
  if (!ok) return panel('<h3>Belum dapat memulai ujian</h3>' + alertBox('warn', 'alert', esc(msg)) + '<button class="tombol halus" data-act="nav" data-id="bayar">' + ic('wallet') + 'Ke konfirmasi pembayaran</button>', 'sempit');
  if (S.tokenFails >= 3) return panel('<h3>Akses ditolak</h3>' + alertBox('bad', 'alert', 'Token salah 3 kali. Sesi ujian tidak dimulai.') + '<button class="tombol halus" data-act="nav" data-id="home">' + ic('back') + 'Kembali ke menu</button>', 'sempit');
  return panel('<h3>Masukkan token ujian</h3>' + alertBox('ok', 'check', esc(msg)) + (S.tokenMsg ? alertBox('bad', 'alert', esc(S.tokenMsg)) : '') +
    '<form class="formulir" data-form="token">' + medan('Token ujian', '<input type="text" name="token" maxlength="10" placeholder="Token dari dosen">') +
    '<button class="tombol" type="submit">Mulai ujian ' + ic('arrow') + '</button></form>', 'sempit');
}
function startExam(token) {
  const u = DB.ujian.find(x => x.token === token);
  const soal = soalMilikDosen(u.id_dosen);
  S.exam = { token: token, nim: S.user.id, nama: u.nama_ujian, soal: soal.map(s => Object.assign({}, s)), idx: 0, ans: {} };
  render();
}
function examHTML() {
  const e = S.exam, q = e.soal[e.idx], n = e.soal.length;
  const terjawab = s => String(e.ans[s.id_soal] || '').trim() !== '';
  const body = q.jenis === 'PG'
    ? '<div class="opsi">' + ['A', 'B', 'C', 'D'].map(k => '<label><input type="radio" name="pg" value="' + k + '"' + (e.ans[q.id_soal] === k ? ' checked' : '') + '><b>' + k + '</b><span>' + esc(q['opsi_' + k.toLowerCase()]) + '</span></label>').join('') + '</div>'
    : '<textarea data-essay="' + q.id_soal + '" aria-label="Jawaban esai" placeholder="Tulis jawaban Anda di sini...">' + esc(e.ans[q.id_soal] || '') + '</textarea>';
  return '<div class="ujian"><div class="kemajuan">' + e.soal.map((s, i) => '<i class="' + (i === e.idx ? 'kini' : terjawab(s) ? 'lewat' : '') + '"></i>').join('') + '</div>' +
    panel('<div class="judul-baris"><div><h3>' + esc(e.nama) + '</h3><span class="redup">Soal ' + (e.idx + 1) + ' dari ' + n + ' &middot; bobot ' + q.bobot + '</span></div>' + badge(q.jenis) + '</div>' +
      '<div class="soal-teks">' + esc(q.pertanyaan) + '</div>' + body +
      '<div class="judul-baris"><button class="tombol halus" data-act="prevq"' + (e.idx === 0 ? ' disabled style="opacity:.5"' : '') + '>' + ic('back') + 'Sebelumnya</button>' +
      (e.idx < n - 1 ? '<button class="tombol" data-act="nextq">Berikutnya ' + ic('arrow') + '</button>' : '<button class="tombol" data-act="finish">' + ic('check') + 'Selesai dan kirim</button>') + '</div>' +
      '<div class="baris-tombol nomor-soal">' + e.soal.map((s, i) => '<button class="tombol halus kecil ' + (i === e.idx ? 'kini' : terjawab(s) ? 'lewat' : '') + '" data-act="goq" data-id="' + i + '">' + (i + 1) + '</button>').join('') + '</div>') + '</div>';
}
function finishExam() {
  const e = S.exam;
  if (!e) return;
  const kosongEsai = e.soal.findIndex(s => s.jenis === 'ESAI' && !(e.ans[s.id_soal] || '').trim());
  if (kosongEsai >= 0) { e.idx = kosongEsai; render(); return toast('Jawaban esai tidak boleh kosong.', 'bad'); }
  const kosongPg = e.soal.filter(s => s.jenis === 'PG' && !e.ans[s.id_soal]).length;
  if (kosongPg > 0 && !e.konfirmasi) {
    return openModal('<h2>Ada soal belum dijawab</h2><p>Masih ada ' + kosongPg + ' soal pilihan ganda yang kosong (dihitung salah). Kirim sekarang?</p>' +
      '<div class="baris-tombol" style="margin-top:18px"><button class="tombol halus" data-act="close">Periksa lagi</button><button class="tombol" data-act="finish-ok">Kirim</button></div>');
  }
  submitExam();
}
function submitExam() {
  closeModal();
  const e = S.exam, u = S.user;
  if (!e) return;
  if (DB.rekap_nilai.some(r => r.token === e.token && r.nim === u.id)) { S.exam = null; render(); return toast('Anda sudah mengerjakan ujian dengan token ini.', 'bad'); }
  let poinPg = 0, total = 0, adaEsai = false;
  e.soal.forEach(s => {
    total += Number(s.bobot);
    if (s.jenis === 'PG') { if (e.ans[s.id_soal] === s.kunci) poinPg += Number(s.bobot); }
    else { adaEsai = true; DB.jawaban_esai.push({ token: e.token, nim: u.id, id_soal: s.id_soal, jawaban: e.ans[s.id_soal].trim(), skor: '', catatan: '', bobot: s.bobot, pertanyaan: s.pertanyaan }); }
  });
  const row = { token: e.token, nim: u.id, nama: u.nama, poin_pg: String(poinPg), poin_esai: '', total_bobot: String(total), nilai_akhir: '', predikat: '', status_nilai: 'MENUNGGU KOREKSI', waktu_selesai: now() };
  if (!adaEsai) {
    const n = hitungNilaiAkhir(poinPg, 0, total);
    row.poin_esai = '0'; row.nilai_akhir = n.toFixed(2); row.predikat = tentukanPredikat(n); row.status_nilai = 'FINAL';
  }
  DB.rekap_nilai.push(row);
  saveDB();
  S.result = row; S.exam = null; render();
}
function resultHTML() {
  const r = S.result, final = r.status_nilai === 'FINAL';
  return panel('<h3>Ujian selesai</h3>' + (final ? '<div class="nilai-besar">' + fmt(r.nilai_akhir) + '</div><p>Predikat: <b>' + esc(r.predikat) + '</b></p>'
    : '<div class="nilai-besar">' + r.poin_pg + '</div><p class="redup">poin PG sementara</p>' + alertBox('info', 'info', 'Nilai esai sedang dikoreksi dosen. Nilai akhir tampil di menu Lihat Nilai setelah berstatus FINAL.')) +
    '<button class="tombol halus" data-act="nav" data-id="nilai">Lihat nilai</button>', 'sempit');
}
function vMhsNilai() {
  const rows = DB.rekap_nilai.filter(r => r.nim === S.user.id);
  if (!rows.length) return panel(empty('Belum ada ujian yang dikerjakan.'));
  return rows.map(r => {
    const u = DB.ujian.find(x => x.token === r.token);
    const head = '<div class="judul-baris"><h3>' + esc(u ? u.nama_ujian : r.token) + '</h3>' + badge(r.status_nilai) + '</div>';
    if (r.status_nilai !== 'FINAL')
      return panel(head + '<dl class="kv"><dt>Skor PG sementara</dt><dd>' + r.poin_pg + '</dd><dt>Selesai</dt><dd>' + esc(r.waktu_selesai) + '</dd></dl>' + alertBox('info', 'info', 'Nilai esai sedang dikoreksi dosen.'));
    const cat = DB.jawaban_esai.filter(j => j.token === r.token && j.nim === r.nim && j.catatan);
    return panel(head + '<div class="nilai-besar">' + fmt(r.nilai_akhir) + '</div><p>Predikat: <b>' + esc(r.predikat) + '</b></p>' +
      '<dl class="kv"><dt>Poin PG</dt><dd>' + r.poin_pg + '</dd><dt>Poin esai</dt><dd>' + r.poin_esai + '</dd><dt>Total bobot</dt><dd>' + r.total_bobot + '</dd><dt>Selesai</dt><dd>' + esc(r.waktu_selesai) + '</dd>' +
      (cat.length ? '<dt>Catatan dosen</dt><dd>' + cat.map(c => esc(c.catatan)).join('<br>') + '</dd>' : '') + '</dl>');
  }).join('');
}

/* ============ 9. TAMPILAN DOSEN (F1 + F2) ============ */
function vDosenHome() { return menuHTML('dosen'); }
function vDosenSoal() {
  const list = soalMilikDosen(S.user.id);
  return panel('<div class="judul-baris"><h3>Soal milik saya (' + list.length + ')</h3><button class="tombol" data-act="soal-add">' + ic('plus') + 'Tambah soal</button></div>' +
    (list.length ? list.map(s => '<article class="butir"><div class="judul-baris"><div class="baris-tombol"><span class="lencana">ID ' + esc(s.id_soal) + '</span>' + badge(s.jenis) + '<span class="lencana">Bobot ' + esc(s.bobot) + '</span>' + (s.kunci ? '<span class="lencana ya">Kunci ' + esc(s.kunci) + '</span>' : '') + '</div>' +
      '<div class="baris-tombol"><button class="tombol halus kecil" data-act="soal-edit" data-id="' + esc(s.id_soal) + '">' + ic('edit') + 'Ubah</button><button class="tombol bahaya kecil" data-act="soal-del" data-id="' + esc(s.id_soal) + '">' + ic('trash') + 'Hapus</button></div></div>' +
      '<p><b>' + esc(s.pertanyaan) + '</b></p>' + (s.jenis === 'PG' ? '<ul class="pilihan-soal">' + ['a', 'b', 'c', 'd'].map(k => '<li class="' + (s.kunci === k.toUpperCase() ? 'benar' : '') + '">' + k.toUpperCase() + '. ' + esc(s['opsi_' + k]) + '</li>').join('') + '</ul>' : '') + '</article>').join('') : empty('Belum ada soal. Klik "Tambah soal".')));
}
function soalForm(s) {
  const edit = !!s; s = s || { jenis: 'PG', pertanyaan: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci: 'A', bobot: '10' };
  return '<h2>' + (edit ? 'Ubah soal ' + esc(s.id_soal) : 'Tambah soal') + '</h2><form class="formulir" data-form="soal-save" data-id="' + (edit ? esc(s.id_soal) : '') + '">' +
    '<div class="dua">' + medan('Jenis soal', '<select name="jenis" data-jenis><option value="PG"' + (s.jenis === 'PG' ? ' selected' : '') + '>Pilihan ganda</option><option value="ESAI"' + (s.jenis === 'ESAI' ? ' selected' : '') + '>Esai</option></select>') +
    medan('Bobot (1-100)', '<input type="text" name="bobot" value="' + esc(s.bobot) + '" inputmode="numeric">') + '</div>' +
    medan('Pertanyaan', '<textarea name="pertanyaan">' + esc(s.pertanyaan) + '</textarea>') +
    '<div id="pg-fields" class="formulir"' + (s.jenis === 'ESAI' ? ' hidden' : '') + '><div class="dua">' +
    ['a', 'b', 'c', 'd'].map(k => medan('Opsi ' + k.toUpperCase(), '<input type="text" name="opsi_' + k + '" value="' + esc(s['opsi_' + k]) + '">')).join('') + '</div>' +
    medan('Kunci jawaban', '<select name="kunci">' + ['A', 'B', 'C', 'D'].map(k => '<option' + (s.kunci === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select>') + '</div>' +
    '<div class="baris-tombol"><button type="button" class="tombol halus" data-act="close">Batal</button><button class="tombol" type="submit">Simpan</button></div></form>';
}
function simpanSoal(form) {
  const id = form.dataset.id, f = form.elements;
  const jenis = f.jenis.value, q = f.pertanyaan.value.trim(), bobot = f.bobot.value.trim();
  if (!q) return toast('Pertanyaan tidak boleh kosong.', 'bad');
  if (!validBobot(bobot)) return toast('Bobot harus bilangan bulat 1-100.', 'bad');
  const data = { jenis: jenis, pertanyaan: q, bobot: String(Number(bobot)), opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci: '' };
  if (jenis === 'PG') {
    for (const k of ['a', 'b', 'c', 'd']) { const v = f['opsi_' + k].value.trim(); if (!v) return toast('Soal PG wajib punya 4 opsi.', 'bad'); data['opsi_' + k] = v; }
    if (!/^[ABCD]$/.test(f.kunci.value)) return toast('Kunci harus A, B, C, atau D.', 'bad');
    data.kunci = f.kunci.value;
  }
  if (id) {
    const s = soalMilikDosen(S.user.id).find(x => x.id_soal === id);
    if (!s) { closeModal(); return toast('Soal tidak ditemukan.', 'bad'); }
    Object.assign(s, data);
  } else {
    DB.bank_soal.push(Object.assign({ id_soal: String(buatIdSoalBaru()), id_dosen: S.user.id }, data));
  }
  saveDB(); closeModal(); render(); toast(id ? 'Soal diperbarui.' : 'Soal tersimpan.', 'ok');
}

function vDosenToken() {
  const list = DB.ujian.filter(u => u.id_dosen === S.user.id);
  const form = soalMilikDosen(S.user.id).length
    ? '<form class="dua-angka" data-form="token-new">' + medan('Nama ujian', '<input type="text" name="nama" placeholder="Contoh: UAS Dasar Pemrograman">') +
      medan('Token (6-10 huruf/angka)', '<input type="text" name="token" maxlength="10" placeholder="Contoh: DPUAS01">') +
      '<button class="tombol" type="submit">' + ic('plus') + 'Buat token</button></form>'
    : alertBox('warn', 'alert', 'Buat minimal satu soal terlebih dahulu.');
  return panel('<h3>Buat token ujian</h3>' + form) + panel('<h3>Aktif / nonaktifkan ujian</h3>' + (list.length ? list.map(u =>
    '<article class="butir"><div class="judul-baris"><div><span class="kode">' + esc(u.token) + '</span><p class="redup">' + esc(u.nama_ujian) + '</p></div><div class="baris-tombol">' + badge(u.status) +
    '<button class="tombol halus kecil" data-act="ujian-toggle" data-id="' + esc(u.token) + '">' + ic('power') + (u.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan') + '</button></div></div></article>').join('') : empty('Anda belum punya token ujian.')));
}

function anonMap() {
  const m = {}; let n = 0;
  DB.jawaban_esai.forEach(j => { const k = j.token + '|' + j.nim; if (!(k in m)) m[k] = ++n; });
  return m;
}
function vDosenKoreksi() {
  const mine = tokenMilikDosen(S.user.id);
  const pend = DB.jawaban_esai.filter(j => mine.includes(j.token) && j.skor === '');
  const done = DB.jawaban_esai.filter(j => mine.includes(j.token) && j.skor !== '').length;
  const am = anonMap();
  const cards = pend.map(j => {
    const s = infoSoalEsai(j), bobot = s.bobot;
    return panel('<div class="judul-baris"><h3>Peserta ' + am[j.token + '|' + j.nim] + '</h3><span class="lencana">Token ' + esc(j.token) + '</span></div>' +
      '<p><b>Soal ' + esc(j.id_soal) + ' (bobot ' + bobot + ')</b><br>' + esc(s.pertanyaan) + '</p><div class="jawaban" style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(j.jawaban) + '</div>' +
      '<form class="dua-angka" data-form="esai-nilai" data-token="' + esc(j.token) + '" data-nim="' + esc(j.nim) + '" data-soal="' + esc(j.id_soal) + '">' +
      medan('Skor (0-' + bobot + ')', '<input type="text" name="skor" inputmode="numeric">') + medan('Catatan singkat', '<input type="text" name="catatan">') +
      '<button class="tombol" type="submit">' + ic('check') + 'Simpan</button></form>');
  }).join('');
  return alertBox('info', 'info', 'Identitas mahasiswa disembunyikan agar penilaian lebih adil. Belum dinilai: <b>' + pend.length + '</b> &middot; sudah dinilai: <b>' + done + '</b>.') +
    (cards || panel(empty('Tidak ada jawaban esai yang menunggu koreksi.')));
}
function simpanNilaiEsai(form) {
  const d = form.dataset;
  const j = DB.jawaban_esai.find(x => x.token === d.token && x.nim === d.nim && x.id_soal === d.soal);
  if (!j || j.skor !== '' || !tokenMilikDosen(S.user.id).includes(j.token)) return toast('Jawaban tidak ditemukan.', 'bad');
  const bobot = infoSoalEsai(j).bobot;
  const t = form.elements.skor.value.trim();
  if (!/^\d+$/.test(t) || Number(t) > bobot) return toast('Skor harus bilangan bulat 0 sampai ' + bobot + '.', 'bad');
  j.skor = String(Number(t)); j.catatan = form.elements.catatan.value.trim();
  const fin = finalisasiBilaLengkap(d.token, d.nim);
  saveDB(); render();
  toast(fin ? 'Skor disimpan. Nilai akhir mahasiswa sudah FINAL.' : 'Skor disimpan.', 'ok');
}

const tabel = (head, rows) => '<div class="gulir"><table><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
function vDosenStat() {
  const mine = tokenMilikDosen(S.user.id);
  const all = DB.rekap_nilai.filter(r => mine.includes(r.token));
  const fin = all.filter(r => r.status_nilai === 'FINAL');
  const jumlah = angka([['Jumlah peserta', all.length], ['Nilai FINAL', fin.length]]);
  if (!fin.length) return jumlah + alertBox('warn', 'info', 'Belum ada nilai FINAL.');
  const v = fin.map(r => Number(r.nilai_akhir));
  const dist = { 'Sangat Baik': 0, 'Baik': 0, 'Cukup': 0, 'Perlu Perbaikan': 0 };
  fin.forEach(r => { dist[r.predikat]++; });
  return jumlah + angka([['Rata-rata', fmt(v.reduce((a, b) => a + b, 0) / v.length)], ['Tertinggi', fmt(Math.max.apply(null, v))], ['Terendah', fmt(Math.min.apply(null, v))]]) +
    panel('<h3>Jumlah per predikat (nilai FINAL)</h3><div class="grafik">' + Object.keys(dist).map(k => '<span>' + k + '</span><span class="batang"><i style="width:' + (dist[k] / fin.length * 100) + '%"></i></span><b>' + dist[k] + '</b>').join('') + '</div>') +
    panel('<h3>Daftar peserta</h3>' + tabel(['Token', 'NIM', 'Nama', 'PG', 'Esai', 'Nilai', 'Predikat', 'Status'], all.map(r => [esc(r.token), esc(r.nim), esc(r.nama), esc(r.poin_pg), esc(r.poin_esai) || '-', r.nilai_akhir ? fmt(r.nilai_akhir) : '-', esc(r.predikat) || '-', badge(r.status_nilai)])));
}

/* ============ 10. TAMPILAN ADMIN KEUANGAN (F3) ============ */
function vAdminHome() {
  return angka(['BELUM', 'MENUNGGU', 'LUNAS', 'DITOLAK'].map(st => [st, DB.pembayaran.filter(p => p.status === st).length])) +
    menuHTML('admin') + alertBox('warn', 'shield', 'Pembayaran hanya simulasi. Tidak ada transfer uang atau data rekening sungguhan.');
}
function vAdminDaftar() {
  return panel('<h3>Data peserta baru</h3><form class="formulir" data-form="daftar">' +
    medan('NIM (10 digit)', '<input type="text" name="nim" maxlength="10" inputmode="numeric">') + medan('Nama', '<input type="text" name="nama">') +
    medan('Nominal (Rp)', '<input type="text" name="nominal" value="50000" inputmode="numeric">') +
    '<button class="tombol" type="submit">' + ic('plus') + 'Daftarkan</button></form>', 'sempit');
}
function vAdminData() {
  return panel(tabel(['NIM', 'Nama', 'Nominal', 'Kode bukti', 'Status', 'Waktu konfirmasi'], DB.pembayaran.map(p => [esc(p.nim), esc(p.nama), rupiah(p.nominal), esc(p.kode_bukti) || '-', badge(p.status), esc(p.waktu_konfirmasi) || '-'])));
}
function vAdminVerif() {
  const w = DB.pembayaran.filter(p => p.status === 'MENUNGGU');
  return panel('<h3>Menunggu verifikasi (' + w.length + ')</h3>' + (w.length ? w.map(p =>
    '<article class="butir"><div class="judul-baris"><div><b>' + esc(p.nama) + '</b><p class="redup">NIM ' + esc(p.nim) + ' &middot; kode ' + esc(p.kode_bukti) + ' &middot; ' + esc(p.waktu_konfirmasi) + '</p></div>' +
    '<div class="baris-tombol"><button class="tombol kecil" data-act="verif" data-id="' + esc(p.nim) + '" data-to="LUNAS">' + ic('check') + 'LUNAS</button><button class="tombol bahaya kecil" data-act="verif" data-id="' + esc(p.nim) + '" data-to="DITOLAK">Tolak</button></div></div></article>').join('') : empty('Tidak ada pembayaran yang menunggu verifikasi.')));
}

const VIEWS = {
  mahasiswa: { home: vMhsHome, bayar: vMhsBayar, ujian: vMhsUjian, nilai: vMhsNilai },
  dosen: { home: vDosenHome, soal: vDosenSoal, token: vDosenToken, koreksi: vDosenKoreksi, stat: vDosenStat },
  admin: { home: vAdminHome, daftar: vAdminDaftar, data: vAdminData, verif: vAdminVerif }
};

/* ============ 11. FORM HANDLER ============ */
const FORMS = {
  login: doLogin,
  bayar: function (f) {
    const kode = f.elements.kode.value.trim();
    if (!kode) return toast('Kode bukti tidak boleh kosong.', 'bad');
    if (!/^[A-Za-z0-9-]{1,20}$/.test(kode) || /^[\d-]+$/.test(kode)) return toast('Gunakan kode fiktif seperti TRX-0002, bukan nomor rekening atau kartu.', 'bad');
    const p = statusPembayaran();
    if (!['BELUM', 'DITOLAK'].includes(p.status)) return toast('Status pembayaran tidak dapat diubah.', 'bad');
    p.kode_bukti = kode.toUpperCase(); p.status = 'MENUNGGU'; p.waktu_konfirmasi = now();
    saveDB(); render(); toast('Konfirmasi terkirim. Menunggu verifikasi admin.', 'ok');
  },
  token: function (f) {
    const [ok] = cekIzinUjian(S.user.id);
    if (!ok) return render();
    const t = f.elements.token.value.trim().toUpperCase();
    const u = DB.ujian.find(x => x.token === t && x.status === 'AKTIF');
    if (!u) {
      S.tokenFails++; S.tokenMsg = 'Token tidak valid atau ujian ditutup. Sisa percobaan: ' + Math.max(0, 3 - S.tokenFails);
      return render();
    }
    if (DB.rekap_nilai.some(r => r.token === t && r.nim === S.user.id)) { S.tokenMsg = 'Anda sudah mengerjakan ujian dengan token ini.'; return render(); }
    if (!soalMilikDosen(u.id_dosen).length) { S.tokenMsg = 'Ujian belum memiliki soal. Hubungi dosen.'; return render(); }
    S.tokenMsg = ''; startExam(t);
  },
  'soal-save': simpanSoal,
  'token-new': function (f) {
    const nama = f.elements.nama.value.trim(), tk = f.elements.token.value.trim();
    if (!nama) return toast('Nama ujian tidak boleh kosong.', 'bad');
    if (!validToken(tk)) return toast('Token hanya huruf/angka, 6-10 karakter.', 'bad');
    if (DB.ujian.some(u => u.token === tk.toUpperCase())) return toast('Token sudah ada.', 'bad');
    if (!soalMilikDosen(S.user.id).length) return toast('Buat minimal satu soal terlebih dahulu.', 'bad');
    DB.ujian.push({ token: tk.toUpperCase(), id_dosen: S.user.id, nama_ujian: nama, status: 'AKTIF' });
    saveDB(); render(); toast('Token dibuat dan berstatus AKTIF.', 'ok');
  },
  'esai-nilai': simpanNilaiEsai,
  daftar: function (f) {
    const nim = f.elements.nim.value.trim(), nama = f.elements.nama.value.trim(), nom = f.elements.nominal.value.trim();
    if (!/^\d{10}$/.test(nim)) return toast('NIM harus 10 digit angka.', 'bad');
    if (DB.pembayaran.some(p => p.nim === nim)) return toast('NIM sudah terdaftar.', 'bad');
    if (!nama) return toast('Nama tidak boleh kosong.', 'bad');
    if (!/^\d+$/.test(nom) || Number(nom) <= 0) return toast('Nominal harus angka positif.', 'bad');
    DB.pembayaran.push({ nim: nim, nama: nama, nominal: nom, kode_bukti: '', status: 'BELUM', waktu_konfirmasi: '' });
    saveDB(); f.reset(); toast('Peserta didaftarkan dengan status BELUM.', 'ok');
  }
};

/* ============ 12. EVENT ============ */
const ACTS = {
  aksi: function () { renderAksi(!$('.aksi-menu')); },
  'lihat-pin': function () { const i = $('#pin'); i.type = i.type === 'password' ? 'text' : 'password'; },
  role: function (id) { S.role = id; S.percobaan = 0; renderPortal(); },
  portal: function () { S.role = null; renderPortal(); },
  menu: function (id) {
    if (id === 'tambah') { go('soal'); return openModal(soalForm(null)); }
    go(id);
  },
  nav: go,
  logout: keluar,
  close: closeModal,
  nextq: function () { S.exam.idx++; render(); },
  prevq: function () { S.exam.idx--; render(); },
  goq: function (id) { S.exam.idx = Number(id); render(); },
  finish: finishExam,
  'finish-ok': function () { S.exam.konfirmasi = true; submitExam(); },
  'soal-add': function () { openModal(soalForm(null)); },
  'soal-edit': function (id) {
    const s = soalMilikDosen(S.user.id).find(x => x.id_soal === id);
    if (!s) return toast('Soal tidak ditemukan.', 'bad');
    openModal(soalForm(s));
  },
  'soal-del': function (id) {
    const s = soalMilikDosen(S.user.id).find(x => x.id_soal === id);
    if (!s) return toast('Soal tidak ditemukan.', 'bad');
    openModal('<h2>Hapus soal ' + esc(id) + '?</h2><p>' + esc(s.pertanyaan) + '</p><div class="baris-tombol" style="margin-top:18px"><button class="tombol halus" data-act="close">Batal</button><button class="tombol bahaya" data-act="soal-del-ok" data-id="' + esc(id) + '">Hapus</button></div>');
  },
  'soal-del-ok': function (id) {
    const i = DB.bank_soal.findIndex(x => x.id_soal === id && x.id_dosen === S.user.id);
    if (i < 0) { closeModal(); return toast('Soal tidak ditemukan.', 'bad'); }
    DB.bank_soal.splice(i, 1); saveDB(); closeModal(); render(); toast('Soal dihapus.', 'ok');
  },
  'ujian-toggle': function (id) {
    const u = DB.ujian.find(x => x.token === id && x.id_dosen === S.user.id);
    if (!u) return;
    u.status = u.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'; saveDB(); render(); toast('Status token ' + u.token + ': ' + u.status, 'ok');
  },
  verif: function (id, el) {
    const p = DB.pembayaran.find(x => x.nim === id);
    if (!p || p.status !== 'MENUNGGU') return;
    p.status = el.dataset.to; saveDB(); render(); toast('Status ' + p.nama + ': ' + p.status, 'ok');
  }
};

document.addEventListener('click', function (e) {
  const el = e.target.closest('[data-act]');
  if ($('.aksi-menu') && !e.target.closest('#aksi')) renderAksi(false);
  if (!el) return;
  const fn = ACTS[el.dataset.act];
  if (S.user) muatUlang();
  if (fn) fn(el.dataset.id, el);
});
document.addEventListener('submit', function (e) {
  const name = e.target.dataset.form;
  if (!name) return;
  e.preventDefault();
  muatUlang();
  FORMS[name](e.target);
});
document.addEventListener('input', function (e) {
  if (e.target.dataset && e.target.dataset.essay && S.exam) { S.exam.ans[e.target.dataset.essay] = e.target.value; simpanSesiUjian(); }
});
document.addEventListener('change', function (e) {
  if (e.target.name === 'pg' && S.exam) { S.exam.ans[S.exam.soal[S.exam.idx].id_soal] = e.target.value; const n = document.activeElement.value; render(); const f = $('input[name=pg][value="' + n + '"]'); if (f) f.focus(); }
  if (e.target.dataset && e.target.dataset.jenis !== undefined) {
    const pg = $('#pg-fields'); if (pg) pg.hidden = e.target.value === 'ESAI';
  }
});

/* ============ 13. INISIALISASI ============ */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.aksi-menu')) renderAksi(false); });
/* Pantulan kaca mengikuti penunjuk */
document.addEventListener('pointermove', function (e) {
  const el = e.target.closest && e.target.closest('.kaca');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  el.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

function init() {
  renderPortal();
  try {
    const u = JSON.parse(sessionStorage.getItem('cbtai_user'));
    const akunAda = u && NAV[u.role] && (u.role === 'mahasiswa' ? DB.pembayaran.some(p => p.nim === u.id)
      : DB[u.role === 'dosen' ? 'akun_dosen' : 'akun_admin'].some(a => a[u.role === 'dosen' ? 'id_dosen' : 'id_admin'] === u.id));
    if (!akunAda) return;
    S.user = u; S.view = 'home';
    const ex = JSON.parse(sessionStorage.getItem('cbtai_exam'));
    if (ex && u.role === 'mahasiswa' && ex.nim === u.id) { S.exam = ex; S.view = 'ujian'; }
    $('#screen-login').hidden = true; $('#screen-login').innerHTML = ''; renderApp();
  } catch (e) { /* tidak ada sesi */ }
}
init();
})();
