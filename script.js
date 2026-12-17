const NOMOR_ADMIN = "6281528782930"; // 0815... ditulis dengan kode negara 62

// Nama dan koordinat dari Google Maps.
// pasti: true  -> harga ditemukan di situs publik
// pasti: false -> harga masih perkiraan, cek lagi ke GOR
const GOR = [
  { nama: "KING Badminton", alamat: "Jl. Sholeh Iskandar No.19, Kedung Jaya", area: "Tanah Sareal", lat: -6.5601402, lng: 106.7889466, lapangan: 6, harga: 75000, pasti: true, buka: 7, tutup: 23 },
  { nama: "GOR Taman Yasmin", alamat: "Jl. Wijaya Kusuma Raya, Cilendek Barat", area: "Bogor Barat", lat: -6.5670891, lng: 106.7712934, lapangan: 8, harga: 30000, pasti: true, buka: 6, tutup: 22 },
  { nama: "GOR Badminton Sawojajar", alamat: "Jl. Sawojajar No.5, Pabaton", area: "Bogor Tengah", lat: -6.5883242, lng: 106.7940623, lapangan: 11, harga: 45000, pasti: true, buka: 7, tutup: 23 },
  { nama: "Hall Bulutangkis Indraprasta", alamat: "Jl. Achmad Adnawijaya, Bantarjati", area: "Bogor Utara", lat: -6.569312, lng: 106.8110183, lapangan: 6, harga: 50000, pasti: true, buka: 7, tutup: 23 },
  { nama: "GOR Iniro", alamat: "Jl. Salak No.1, Babakan", area: "Bogor Tengah", lat: -6.5880655, lng: 106.8043315, lapangan: 4, harga: 45000, pasti: false, buka: 6, tutup: 23 },
  { nama: "GOR Landbouw", alamat: "Jl. Pasir Mulya 3 No.5, Pasirmulya", minggu: [6, 20], area: "Bogor Barat", lat: -6.5993189, lng: 106.778016, lapangan: 4, harga: 40000, pasti: false, buka: 7, tutup: 20 },
  { nama: "GOR Badminton 28", alamat: "Jl. Raya Taman Cimanggu No.28, Kedung Waringin", minggu: [0, 24], area: "Tanah Sareal", lat: -6.5694259, lng: 106.7860584, lapangan: 2, harga: 50000, pasti: false, buka: 7, tutup: 23 },
  { nama: "AJS Badminton", alamat: "Jl. Jemb. Pari No.10-36, Cijujung", area: "Sukaraja", lat: -6.5314348, lng: 106.8303554, lapangan: 3, harga: 45000, pasti: false, kiraLapangan: true, buka: 8, tutup: 24 },
  { nama: "Prima GOR Badminton", alamat: "Gg. Kabayan, Jl. Sawah 1, Mulyaharja", sabtu: [7, 23], minggu: [7, 23], area: "Bogor Selatan", lat: -6.6465694, lng: 106.7843779, lapangan: 3, harga: 40000, pasti: false, buka: 7, tutup: 22 }
];

const $ = (id) => document.getElementById(id);
const rupiah = (angka) => "Rp" + angka.toLocaleString("id-ID");
const jamTeks = (jam) => String(jam).padStart(2, "0") + ".00";

// Tanggal hari ini sesuai jam di perangkat (bukan UTC)
function hariIni() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function bacaBooking() {
  try {
    return JSON.parse(localStorage.getItem("shuttlespace")) || [];
  } catch {
    return [];
  }
}

// Simulasi: angka "acak" yang tetap sama untuk GOR, tanggal, dan jam yang sama
function terisiSimulasi(gor, tanggal, jam) {
  let hash = 0;
  for (const huruf of gor.nama + tanggal + jam) {
    hash = (hash * 31 + huruf.charCodeAt(0)) % 100003;
  }
  return hash % (gor.lapangan + 1);
}

// Sebagian GOR punya jam berbeda di akhir pekan
function jadwal(gor, tanggal) {
  const hari = new Date(tanggal + "T00:00").getDay();
  if (hari === 0 && gor.minggu) return gor.minggu;
  if (hari === 6 && gor.sabtu) return gor.sabtu;
  return [gor.buka, gor.tutup];
}

const teksJadwal = ([buka, tutup]) => `${jamTeks(buka)} - ${jamTeks(tutup)}`;

function sisaLapangan(gor, tanggal, jam) {
  const [buka, tutup] = jadwal(gor, tanggal);
  const sudahLewat = tanggal === hariIni() && jam <= new Date().getHours();
  if (!tanggal || tanggal < hariIni() || sudahLewat || jam < buka || jam >= tutup) return 0;

  const dibooking = bacaBooking().filter(
    (b) => b.gor === gor.nama && b.tanggal === tanggal && jam >= b.jam && jam < b.jam + b.durasi
  ).length;

  return Math.max(gor.lapangan - terisiSimulasi(gor, tanggal, jam) - dibooking, 0);
}

/* ---------- Gambar buatan sendiri (SVG) ---------- */
const WARNA = ["#0f7a5a", "#1f5f99", "#8b1538", "#5b4a9e"];

function ilustrasi(i) {
  return `<svg viewBox="0 0 320 170" role="img" aria-label="Ilustrasi lapangan">
    <rect width="320" height="170" fill="#232a35"/>
    <path d="M40 15h50M135 15h50M230 15h50" stroke="#fff7cc" stroke-width="7"/>
    <path d="M75 50H245L305 165H15Z" fill="${WARNA[i % 4]}" stroke="#fff" stroke-width="3"/>
    <path d="M160 50V165M55 90H265M32 134H288" stroke="#fff" stroke-width="2"/>
    <path d="M45 85H275M45 85v28M275 85v28" stroke="#ddd" stroke-width="5"/>
    <g transform="translate(${90 + (i % 3) * 65} 48) rotate(30)"><path d="M-9-16H9L4 4H-4Z" fill="#fff"/><circle cy="7" r="6" fill="#ffd23f"/></g>
  </svg>`;
}

// Testimoni CONTOH untuk tampilan, bukan ulasan asli pelanggan
const TESTIMONI = [
  ["Lantainya enak buat gerak, mau main lagi.", "Booking gampang, tinggal chat admin."],
  ["Cocok buat main bareng teman kantor.", "Parkirnya gampang, datang sore tetap santai."],
  ["Lampunya terang, kok kelihatan jelas.", "Harganya pas buat kantong mahasiswa."],
  ["Suasananya seru, apalagi main ganda.", "Jadwalnya jelas, tidak perlu menunggu lama."]
];

function testimoni(i) {
  return TESTIMONI[i % 4]
    .map((isi, n) => `<blockquote>★★★★★<br>“${isi}”<small>Pemain ${n + 1} (contoh)</small></blockquote>`)
    .join("");
}

const linkMaps = (gor) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gor.nama + ", " + gor.alamat + ", Bogor")}`;

function bukaDetail(i) {
  const gor = GOR[i];
  const tanggal = $("cekTanggal").value;
  $("detail").innerHTML = `
    <form method="dialog"><button>Tutup</button></form>
    ${ilustrasi(i)}
    <h3>${gor.nama}</h3>
    <p>${gor.alamat}, ${gor.area}, Bogor</p>
    <a href="${linkMaps(gor)}" target="_blank" rel="noopener">Buka di Google Maps</a>
    <h4>Harga dan ketersediaan</h4>
    <p>${rupiah(gor.harga)} /jam ${gor.pasti ? "" : "(perkiraan)"}<br>
       ${sisaLapangan(gor, tanggal, Number($("cekJam").value))} dari ${gor.lapangan} lapangan kosong pukul ${jamTeks(Number($("cekJam").value))}
       ${gor.kiraLapangan ? "(jumlah lapangan perkiraan)" : ""}</p>
    <h4>Jam operasional</h4>
    <p>Senin - Jumat: ${teksJadwal([gor.buka, gor.tutup])}<br>
       Sabtu: ${teksJadwal(gor.sabtu || [gor.buka, gor.tutup])}<br>
       Minggu: ${teksJadwal(gor.minggu || [gor.buka, gor.tutup])}</p>
    <h4>Testimoni (contoh)</h4>
    ${testimoni(i)}`;
  $("detail").showModal();
}

/* ---------- Google Maps ---------- */
function pilihLokasi(i) {
  const gor = GOR[i];
  const cari = encodeURIComponent(`${gor.nama}, ${gor.alamat}, Bogor`);
  $("map").innerHTML = `<iframe title="Peta ${gor.nama}" src="https://maps.google.com/maps?q=${cari}&z=16&output=embed" loading="lazy" allowfullscreen></iframe>`;
  document.querySelectorAll("#alamat button").forEach((el, n) => el.classList.toggle("aktif", n === i));
}

function gambarPeta() {
  $("alamat").innerHTML = GOR.map((g) => `<li><button type="button"><b>${g.nama}</b><br>${g.alamat}</button></li>`).join("");
  document.querySelectorAll("#alamat button").forEach((el, i) => (el.onclick = () => pilihLokasi(i)));
  pilihLokasi(0);
}

/* ---------- Daftar GOR ---------- */
function tampilkanDaftar() {
  const tanggal = $("cekTanggal").value;
  const jam = Number($("cekJam").value);
  const kata = $("cari").value.toLowerCase();
  const daftar = $("daftar");
  daftar.innerHTML = "";

  GOR.forEach((gor, i) => {
    if (!(gor.nama + gor.area + gor.alamat).toLowerCase().includes(kata)) return;

    const sisa = sisaLapangan(gor, tanggal, jam);
    const kartu = document.createElement("div");
    kartu.className = "kartu";
    kartu.innerHTML = `
      ${ilustrasi(i)}
      <div class="isi-kartu">
        <h3>${gor.nama}</h3>
        <p class="redup">${gor.alamat}, ${gor.area}</p>
        <p class="redup">Buka ${teksJadwal(jadwal(gor, tanggal))}</p>
        <p class="kosong ${sisa ? "" : "habis"}">${sisa} dari ${gor.lapangan} lapangan kosong</p>
        <p class="redup">“${TESTIMONI[i % 4][0]}” (testimoni contoh)</p>
        <p class="harga">Mulai <b>${rupiah(gor.harga)}</b> /jam ${gor.pasti ? "" : "(perkiraan)"}</p>
        <div class="aksi">
          <button type="button" class="garis">Detail</button>
          <button type="button" class="pesan" ${sisa ? "" : "disabled"}>${sisa ? "Booking" : "Tidak tersedia"}</button>
        </div>
      </div>`;

    kartu.querySelector(".garis").onclick = () => bukaDetail(i);
    kartu.querySelector(".pesan").onclick = () => {
      $("gor").value = i;
      $("tanggal").value = tanggal;
      isiJamBooking();
      $("jam").value = jam;
      perbaruiRingkasan();
      $("booking").scrollIntoView();
    };
    daftar.appendChild(kartu);
  });

  if (!daftar.children.length) daftar.textContent = "GOR tidak ditemukan. Coba nama atau kecamatan lain.";
}

/* ---------- Pop-up saran pencarian ---------- */
function tampilkanSaran() {
  const kata = $("cari").value.trim().toLowerCase();
  const kotak = $("saran");
  kotak.innerHTML = "";
  kotak.hidden = !kata;
  if (!kata) return;

  GOR.forEach((gor, i) => {
    if (!(gor.nama + " " + gor.area + " " + gor.alamat).toLowerCase().includes(kata)) return;
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.innerHTML = `<b>${gor.nama}</b><small>${gor.alamat}, ${gor.area}</small>`;
    tombol.onclick = () => {
      kotak.hidden = true;
      bukaDetail(i);
    };
    kotak.appendChild(tombol);
  });

  if (!kotak.children.length) kotak.textContent = "GOR tidak ditemukan.";
}

$("cari").addEventListener("input", tampilkanSaran);
$("cari").addEventListener("focus", tampilkanSaran);

// Tutup pop-up saat klik di luar atau tekan Escape
document.addEventListener("click", (e) => {
  if (!e.target.closest(".cari-box")) $("saran").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("saran").hidden = true;
});

/* ---------- Booking ---------- */
function isiJamBooking() {
  const [buka, tutup] = jadwal(GOR[$("gor").value], $("tanggal").value);
  const lama = Number($("jam").value);
  $("jam").innerHTML = "";
  for (let j = buka; j < tutup; j++) $("jam").add(new Option(jamTeks(j), j));
  if (lama >= buka && lama < tutup) $("jam").value = lama;
}

function dataForm() {
  const gor = GOR[$("gor").value];
  const jam = Number($("jam").value);
  const durasi = Number($("durasi").value);
  const tanggal = $("tanggal").value;

  // Sisa lapangan harus tersedia di SETIAP jam yang dipesan
  const sisa = Math.min(...Array.from({ length: durasi }, (_, n) => sisaLapangan(gor, tanggal, jam + n)));

  return { gor, jam, durasi, tanggal, sisa, total: gor.harga * durasi, nama: $("nama").value.trim(), bayar: $("bayar").value };
}

function buatPesan(d) {
  return `Halo Admin Bayu, saya mau booking lapangan lewat ShuttleSpace.

Atas nama: ${d.nama || "-"}
Tempat: ${d.gor.nama}, ${d.gor.area}
Tanggal: ${d.tanggal || "-"}
Jam: ${jamTeks(d.jam)} - ${jamTeks(d.jam + d.durasi)}
Total jam main: ${d.durasi} jam
Total harga: ${rupiah(d.total)}${d.gor.pasti ? "" : " (perkiraan)"}
Pembayaran: ${d.bayar || "-"}

Mohon konfirmasinya, terima kasih.`;
}

function perbaruiRingkasan() {
  const d = dataForm();
  $("status").textContent = d.sisa
    ? `${d.sisa} lapangan kosong untuk jadwal ini.`
    : "Jadwal ini penuh, sudah lewat, atau di luar jam buka. Pilih jam lain.";
  $("total").textContent = "Total " + rupiah(d.total);
  $("pratinjau").textContent = buatPesan(d);
  $("kirim").disabled = !d.sisa;
}

$("form").addEventListener("input", (e) => {
  if (e.target.id === "gor" || e.target.id === "tanggal") isiJamBooking();
  perbaruiRingkasan();
});

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = dataForm();
  if (!d.sisa || !d.nama) return perbaruiRingkasan();

  try {
    const semua = bacaBooking();
    semua.push({ gor: d.gor.nama, tanggal: d.tanggal, jam: d.jam, durasi: d.durasi });
    localStorage.setItem("shuttlespace", JSON.stringify(semua));
  } catch {
    // Penyimpanan diblokir browser: booking tetap dikirim ke WhatsApp
  }

  const link = `https://wa.me/${NOMOR_ADMIN}?text=${encodeURIComponent(buatPesan(d))}`;
  tampilkanDaftar();
  perbaruiRingkasan();
  window.location.href = link;
});

/* ---------- Isi awal ---------- */
for (let j = 0; j < 24; j++) $("cekJam").add(new Option(jamTeks(j), j));
GOR.forEach((gor, i) => $("gor").add(new Option(gor.nama, i)));

const jamSekarang = new Date().getHours();
$("cekJam").value = Math.min(Math.max(jamSekarang + 1, 7), 22);
$("cekTanggal").value = $("cekTanggal").min = $("tanggal").value = $("tanggal").min = hariIni();

["cekTanggal", "cekJam", "cari"].forEach((id) => $(id).addEventListener("input", tampilkanDaftar));

$("jmlGor").textContent = GOR.length;
$("jmlLapangan").textContent = GOR.reduce((total, g) => total + g.lapangan, 0);
gambarPeta();
isiJamBooking();
$("jam").value = $("cekJam").value;
tampilkanDaftar();
perbaruiRingkasan();
