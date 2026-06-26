// ============================================================
// SOAL 7 (Frontend) — "Cari & Filter Absensi"
// ============================================================
//
// 🎯 GAMBARAN:
// HR mau cari riwayat absensi berdasarkan nama karyawan,
// tanggal, atau status. Kamu bikin fitur search & filter
// di sisi client (browser).
//
// ============================================================

import { attendances, employees } from "../shared/store";
import type { Attendance } from "../shared/types";

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// 1. getEmployeeName(employeeId) → string
//    Cari nama karyawan dari array employees berdasarkan ID.
//    Kalau tidak ketemu → "Unknown"
//
// 2. searchAttendance(query) → Attendance[]
//    Cari absensi berdasarkan nama karyawan (case-insensitive).
//    Kalau query kosong → return semua.
//
// 3. filterByDate(records, date) → Attendance[]
//    Filter berdasarkan tanggal. Kalau date kosong → return semua.
//
// 4. filterByStatus(records, status) → Attendance[]
//    Filter berdasarkan status (present/late/absent/leave).
//    Kalau status "all" → return semua.
//
// 5. renderSearchBar() → string HTML
//    Input text, input date, dropdown status, tombol cari.
//
// 6. renderAttendanceTable(records) → string HTML
//    Tabel: No | Nama | Tanggal | Jam Masuk | Jam Keluar | Status | Keterangan
//
//    - Nama dari getEmployeeName()
//    - Status pakai badge dengan class:
//      badge-present (hijau), badge-late (kuning),
//      badge-absent (merah), badge-leave (biru)
//      (styling sudah ada di index.html)
//    - "Menampilkan X dari Y absensi" di atas tabel
//    - Kalau kosong → "Tidak ada data absensi"
// ═══════════════════════════════════════════════════════════

export function getEmployeeName(employeeId: number): string {
  return employees.find((employee) => employee.id === employeeId)?.name ?? "Unknown";
}

export function searchAttendance(query: string): Attendance[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [...attendances];

  return attendances.filter((record) => getEmployeeName(record.employeeId).toLowerCase().includes(keyword));
}

export function filterByDate(records: Attendance[], date: string): Attendance[] {
  if (!date) return records;
  return records.filter((record) => record.date === date);
}

export function filterByStatus(records: Attendance[], status: string): Attendance[] {
  if (!status || status === "all") return records;
  return records.filter((record) => record.status === status);
}

export function renderSearchBar(): string {
  return `<div class="search-bar">
    <input type="text" placeholder="Cari nama karyawan..." />
    <input type="date" />
    <select>
      <option value="all">Semua Status</option>
      <option value="present">Hadir</option>
      <option value="late">Telat</option>
      <option value="absent">Absen</option>
      <option value="leave">Cuti</option>
    </select>
    <button type="button">Cari</button>
  </div>`;
}

export function renderAttendanceTable(records: Attendance[]): string {
  if (records.length === 0) {
    return `<div id="filter-results"><p>Tidak ada data absensi</p></div>`;
  }

  const rows = records
    .map((record, index) => {
      const employeeName = getEmployeeName(record.employeeId);
      const badgeClass = `badge-${record.status}`;
      const statusLabel = {
        present: "Hadir",
        late: "Telat",
        absent: "Absen",
        leave: "Cuti",
      }[record.status] ?? record.status;

      return `<tr>
        <td>${index + 1}</td>
        <td>${employeeName}</td>
        <td>${record.date}</td>
        <td>${record.clockIn || "-"}</td>
        <td>${record.clockOut || "-"}</td>
        <td><span class="${badgeClass}">${statusLabel}</span></td>
        <td>${record.note || "-"}</td>
      </tr>`;
    })
    .join("");

  return `<div id="filter-results">
    <p>Menampilkan ${records.length} dari ${attendances.length} absensi</p>
    <table>
      <thead>
        <tr><th>No</th><th>Nama</th><th>Tanggal</th><th>Jam Masuk</th><th>Jam Keluar</th><th>Status</th><th>Keterangan</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Untuk 12 data sih cepat. TAPI untuk 500 karyawan ×
//     12.000 attendance, gimana performancenya? Optimasi?
//
// Q2: Filter tanggal pake perbandingan string ("2024-01-15").
//     Gimana kalau store pake format tanggal yang berbeda?
//     Biar lebih aman, sebaiknya pake apa?
//
// Q3: Status ditampilkan pake badge HTML. Risiko keamanan
//     apa yang mungkin terjadi? Haruskah di-escape?
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Untuk dataset besar: jangan lakukan full scan di client. Solusi:
// - Pindahkan pencarian/filter ke server (pagination, indexing)
// - Buat index di memory (map) atau search index (trie/inverted index)
// - Tambahkan pagination dan debouncing di UI.

// JAWABAN Q2:
// Gunakan format tanggal standar (ISO 8601) dan bandingkan sebagai Date
// atau sebagai epoch number. Hindari perbandingan string yang tergantung
// format lokal.

// JAWABAN Q3:
// Risiko XSS jika status atau nama berasal dari input pengguna. Pastikan
// data di-escape atau gunakan whitelist untuk class/label status (tidak
// menyisipkan HTML mentah dari sumber tak tepercaya).
