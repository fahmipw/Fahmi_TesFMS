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

function getEmployeeName(employeeId: number): string {
  return "Unknown";
}

function searchAttendance(query: string): Attendance[] {
  return attendances;
}

function filterByDate(records: Attendance[], date: string): Attendance[] {
  return records;
}

function filterByStatus(records: Attendance[], status: string): Attendance[] {
  return records;
}

function renderSearchBar(): string {
  return `<div class="search-bar">
    <input type="text" placeholder="Cari nama karyawan..." />
    <input type="date" />
    <select>
      <option value="all">Semua Status</option>
    </select>
    <button>Cari</button>
  </div>`;
}

function renderAttendanceTable(records: Attendance[]): string {
  if (records.length === 0) return "<p>Tidak ada data absensi</p>";
  return `<p>Menampilkan ${records.length} absensi</p>`;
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
// [Tulis di sini]

// JAWABAN Q2:
// [Tulis di sini]

// JAWABAN Q3:
// [Tulis di sini]
