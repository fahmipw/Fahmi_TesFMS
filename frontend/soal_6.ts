// ============================================================
// SOAL 6 (Frontend) — "Form Pengajuan Cuti"
// ============================================================
//
// 🎯 GAMBARAN:
// Karyawan mau ngajuin cuti lewat form. Kamu bikin form
// dengan validasi di sisi client (browser), sebelum data
// dikirim ke API.
//
// ============================================================

import type { LeaveType } from "../shared/types";

// ═══════════════════════════════════════════════════════════
// TUGAS KAMU:
// ═══════════════════════════════════════════════════════════
//
// 1. validateLeaveForm(data) → { valid, errors }
//
//    Validasi:
//    - leaveType: wajib dipilih
//    - startDate: wajib diisi
//    - endDate: wajib diisi, harus >= startDate
//    - reason: wajib, minimal 10 karakter (setelah trim)
//
//    Kalau semua lolos → { valid: true, errors: {} }
//    Kalau ada yang gagal → { valid: false, errors: { field: "pesan" } }
//
// 2. renderLeaveForm() → string HTML
//
//    Field:
//    - Dropdown tipe cuti (Sakit / Pribadi / Tahunan)
//    - Input tanggal mulai
//    - Input tanggal selesai
//    - Textarea alasan
//    - Tombol submit
//
// 3. calculateLeaveDays(startDate, endDate) → number
//
//    Hitung jumlah hari cuti (inklusif).
//    Contoh: 2024-02-01 sampai 2024-02-03 = 3 hari
//
// 4. renderSuccessMessage(leaveType, days) → string HTML
//
//    Contoh: "✅ Cuti Sakit (3 hari) berhasil diajukan!"
// ═══════════════════════════════════════════════════════════

interface LeaveFormData {
  leaveType: LeaveType | null;
  startDate: string;
  endDate: string;
  reason: string;
}

interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateLeaveForm(data: LeaveFormData): ValidationResult {
  const errors: Record<string, string> = {};
  const leaveType = data.leaveType?.trim();
  const startDate = data.startDate?.trim();
  const endDate = data.endDate?.trim();
  const reason = data.reason?.trim() ?? "";

  if (!leaveType) errors.leaveType = "Pilih tipe cuti";
  if (!startDate) errors.startDate = "Tanggal mulai wajib diisi";
  if (!endDate) errors.endDate = "Tanggal selesai wajib diisi";
  else if (startDate && endDate && endDate < startDate) {
    errors.endDate = "Tanggal selesai tidak boleh sebelum tanggal mulai";
  }
  if (!reason) errors.reason = "Alasan wajib diisi";
  else if (reason.length < 10) errors.reason = "Alasan minimal 10 karakter";

  return { valid: Object.keys(errors).length === 0, errors };
}

export function renderLeaveForm(): string {
  return `<form class="leave-form">
    <div>
      <label for="leaveType">Tipe Cuti</label>
      <select id="leaveType" name="leaveType">
        <option value="">Pilih tipe cuti</option>
        <option value="sick">Sakit</option>
        <option value="personal">Pribadi</option>
        <option value="annual">Tahunan</option>
      </select>
    </div>
    <div>
      <label for="startDate">Tanggal Mulai</label>
      <input id="startDate" name="startDate" type="date" />
    </div>
    <div>
      <label for="endDate">Tanggal Selesai</label>
      <input id="endDate" name="endDate" type="date" />
    </div>
    <div>
      <label for="reason">Alasan</label>
      <textarea id="reason" name="reason" rows="4"></textarea>
    </div>
    <button type="submit">Ajukan Cuti</button>
  </form>`;
}

export function calculateLeaveDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;

  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function renderSuccessMessage(leaveType: string, days: number): string {
  const labelMap: Record<string, string> = {
    sick: "Sakit",
    personal: "Pribadi",
    annual: "Tahunan",
  };
  const label = labelMap[leaveType] ?? leaveType;
  return `<div class="success">✅ Cuti ${label} (${days} hari) berhasil diajukan!</div>`;
}

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Validasi dikerjakan di CLIENT (browser) dan juga di
//     SERVER (soal 2). Apakah ini duplikasi yang sia-sia?
//
// Q2: calculateLeaveDays hitung SEMUA hari (termasuk Sabtu-
//     Minggu). Ada yg bilang harus hitung hari kerja aja.
//     Mana yang benar? Jelaskan.
//
// Q3: Form ngirim data ke API. Nama field di form mungkin
//     beda sama yang diharapkan API. Siapa yang harus
//     menyesuaikan? Frontend atau backend?
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Ini bukan duplikasi sia-sia: validasi di client untuk UX (cepat memberi
// feedback), validasi di server untuk keamanan dan integritas data. Kedua
// lapis diperlukan.

// JAWABAN Q2:
// Tergantung kebijakan perusahaan. Kalau cuti dihitung hari kerja, hindari
// hitung weekend. Pilihan terbaik: server jadi sumber kebenaran dengan
// konfigurasi kalender kerja; client hanya menampilkan hasil.

// JAWABAN Q3:
// Backend yang menentukan kontrak (field names) — frontend mengikuti API.
// Namun keduanya harus didokumentasikan (API spec). Untuk kompatibilitas,
// gunakan adapter di frontend bila perlu