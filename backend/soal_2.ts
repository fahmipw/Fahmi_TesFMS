// ============================================================
// SOAL 2 (Backend) — "Bikin API untuk Absensi & Karyawan"
// ============================================================
//
// 🎯 GAMBARAN:
// Kamu diminta bikin API (Application Programming Interface)
// — ini kayak "pelayan" yang nerima perintah (request) dan
// ngasih jawaban (response) dalam bentuk data.
//
// Contoh: kalau ada yang minta "GET /employees", API harus
// ngasih daftar semua karyawan.
//
// ============================================================

import * as store from "../shared/store";
import type { ApiRequest, ApiResponse, Attendance, Employee } from "../shared/types";

// ═══════════════════════════════════════════════════════════
// SUDAH TERSEDIA (jangan diubah):
// ═══════════════════════════════════════════════════════════
//   GET  /employees       → daftar semua karyawan ✅
//   GET  /employees/:id   → detail 1 karyawan ✅
//   GET  /attendances     → daftar absensi ✅
//   GET  /leaves          → daftar cuti ✅
//
// ═══════════════════════════════════════════════════════════
// TUGAS KAMU — buat yang ini:
// ═══════════════════════════════════════════════════════════
//
// 1. POST /employees — TAMBAH KARYAWAN BARU
//
//    a. Pastikan request sudah terautentikasi
//    b. Parse body dari JSON string
//    c. Validasi:
//       - name: wajib, tidak boleh kosong
//       - email: wajib, harus mengandung "@"
//       - departmentId: wajib, harus ada di data departments
//       - position: wajib, tidak boleh kosong
//    d. Kalau valid: bikin Employee baru, push ke array,
//       increment nextEmployeeId
//    e. Return status 201
//    f. Kalau tidak valid: return 400 + pesan error
//
//    CONTOH REQUEST:
//      POST /employees
//      Authorization: Bearer tok_xxx
//      Body: {"name":"Bambang","email":"bambang@c.com","departmentId":2,"position":"Dev"}
//
// 2. POST /attendances — CATAT ABSENSI BARU
//
//    a. Parse body
//    b. Validasi:
//       - employeeId: wajib, harus ada di data employees
//       - date: wajib
//       - status: wajib, harus "present"/"late"/"absent"/"leave"
//       - clockIn: wajib kalau status "present" atau "late"
//    c. Kalau valid: bikin Attendance baru, push, return 201
//    d. Kalau tidak valid: return 400
//
//    CONTOH REQUEST:
//      POST /attendances
//      Body: {"employeeId":101,"date":"2024-02-01","status":"present","clockIn":"08:00"}
//
// ═══════════════════════════════════════════════════════════
// FORMAT RESPONSE:
//   { status: number, body: string }
// ═══════════════════════════════════════════════════════════

export function handleRequest(req: ApiRequest): ApiResponse {
  const { method, path, body, headers } = req;

  // ─── SUDAH JADI ──────────────────────────────────────────
  if (method === "GET" && path === "/employees") {
    return { status: 200, body: JSON.stringify(store.employees) };
  }

  const empMatch = path.match(/^\/employees\/(\d+)$/);
  if (method === "GET" && empMatch) {
    const id = parseInt(empMatch[1], 10);
    const emp = store.employees.find((e) => e.id === id);
    if (!emp) return { status: 404, body: JSON.stringify({ error: "Karyawan tidak ditemukan" }) };
    return { status: 200, body: JSON.stringify(emp) };
  }

  // ─── TUGAS KAMU: POST /employees ─────────────────────────
  if (method === "POST" && path === "/employees") {
    const authHeader = headers?.authorization || headers?.Authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { status: 401, body: JSON.stringify({ error: "Unauthorized" }) };
    }

    let payload: any;
    try {
      if (!body) throw new Error("Missing body");
      payload = JSON.parse(body);
    } catch (err) {
      return { status: 400, body: JSON.stringify({ error: "Invalid JSON body" }) };
    }

    const { name, email, departmentId, position } = payload;
    const errors: string[] = [];

    if (!name || String(name).trim() === "") {
      errors.push("name wajib diisi");
    }
    if (!email || String(email).trim() === "" || !String(email).includes("@")) {
      errors.push("email wajib dan harus mengandung @");
    }
    if (departmentId == null || !store.departments.some((d) => d.id === departmentId)) {
      errors.push("departmentId wajib dan harus valid");
    }
    if (!position || String(position).trim() === "") {
      errors.push("position wajib diisi");
    }
    if (store.employees.some((e) => e.email.toLowerCase() === String(email).toLowerCase())) {
      errors.push("Email sudah terdaftar");
    }

    if (errors.length > 0) {
      return { status: 400, body: JSON.stringify({ error: errors.join("; ") }) };
    }

    const newEmployee: Employee = {
      id: store.getNextEmployeeId(),
      name: String(name).trim(),
      email: String(email).trim(),
      departmentId,
      position: String(position).trim(),
      joinDate: new Date().toISOString().slice(0, 10),
      isActive: true,
    };
    store.employees.push(newEmployee);
    return { status: 201, body: JSON.stringify(newEmployee) };
  }

  // ─── SUDAH JADI: GET /attendances ────────────────────────
  if (method === "GET" && path.startsWith("/attendances")) {
    const url = new URL(path, "http://localhost");
    const dateFilter = url.searchParams.get("date");
    let result = store.attendances;
    if (dateFilter) {
      result = store.attendances.filter((a) => a.date === dateFilter);
    }
    return { status: 200, body: JSON.stringify(result) };
  }

  // ─── TUGAS KAMU: POST /attendances ───────────────────────
  if (method === "POST" && path === "/attendances") {
    const authHeader = headers?.authorization || headers?.Authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { status: 401, body: JSON.stringify({ error: "Unauthorized" }) };
    }

    let payload: any;
    try {
      if (!body) throw new Error("Missing body");
      payload = JSON.parse(body);
    } catch (err) {
      return { status: 400, body: JSON.stringify({ error: "Invalid JSON body" }) };
    }

    const { employeeId, date, status, clockIn, clockOut } = payload;
    const validStatuses = ["present", "late", "absent", "leave"];
    const errors: string[] = [];

    if (employeeId == null || !store.employees.some((e) => e.id === employeeId)) {
      errors.push("employeeId wajib dan harus valid");
    }
    if (!date || String(date).trim() === "") {
      errors.push("date wajib diisi");
    }
    if (!status || !validStatuses.includes(status)) {
      errors.push("status wajib dan harus salah satu dari present/late/absent/leave");
    }
    if ((status === "present" || status === "late") && (!clockIn || String(clockIn).trim() === "")) {
      errors.push("clockIn wajib untuk status present atau late");
    }

    if (errors.length > 0) {
      return { status: 400, body: JSON.stringify({ error: errors.join("; ") }) };
    }

    const newAttendance: Attendance = {
      id: store.getNextAttendanceId(),
      employeeId,
      date: String(date).trim(),
      clockIn: status === "present" || status === "late" ? String(clockIn).trim() : "",
      clockOut: clockOut == null ? null : String(clockOut).trim(),
      status,
      note: "",
    };
    store.attendances.push(newAttendance);
    return { status: 201, body: JSON.stringify(newAttendance) };
  }

  // ─── SUDAH JADI: GET /leaves ─────────────────────────────
  if (method === "GET" && path === "/leaves") {
    return { status: 200, body: JSON.stringify(store.leaves) };
  }

  return { status: 404, body: JSON.stringify({ error: "Endpoint tidak dikenal" }) };
}

// ═══════════════════════════════════════════════════════════
// TES — jalanin buat liat hasilnya
// ═══════════════════════════════════════════════════════════

function test() {
  console.log("🧪 Testing API Handlers...\n");
  let failed = false;

  const res1 = handleRequest({ method: "GET", path: "/employees" });
  console.log(`GET /employees → ${res1.status}: ${JSON.parse(res1.body).length} karyawan`);

  const res2 = handleRequest({ method: "GET", path: "/employees/101" });
  const emp = JSON.parse(res2.body);
  console.log(`GET /employees/101 → ${res2.status}: ${emp.name || "?"}`);

  const res3 = handleRequest({ method: "GET", path: "/employees/999" });
  console.log(`GET /employees/999 → ${res3.status}: ${JSON.parse(res3.body).error}`);

  const res4 = handleRequest({ method: "GET", path: "/attendances" });
  console.log(`GET /attendances → ${res4.status}: ${JSON.parse(res4.body).length} records`);

  const res5 = handleRequest({ method: "POST", path: "/employees", body: '{"name":"X","email":"x@c.com","departmentId":1,"position":"X"}', headers: {} });
  if (res5.status === 501) { console.log("❌ POST /employees — Not implemented"); failed = true; }
  else console.log(`✅ POST /employees → ${res5.status}`);

  const res6 = handleRequest({ method: "POST", path: "/attendances", body: '{"employeeId":101,"date":"2024-06-01","status":"present","clockIn":"08:00"}', headers: {} });
  if (res6.status === 501) { console.log("❌ POST /attendances — Not implemented"); failed = true; }
  else console.log(`✅ POST /attendances → ${res6.status}`);

  if (failed) process.exit(1);
  console.log("\n✅ Test selesai.");
}
const isMain = process.argv[1] && (
  process.argv[1] === __filename ||
  process.argv[1].replace(/\\/g, "/").endsWith("backend/soal_2.ts")
);
if (isMain) test();

// ═══════════════════════════════════════════════════════════
// PERTANYAAN WAJIB — jawab di komentar bawah:
// ═══════════════════════════════════════════════════════════
//
// Q1: Gimana cara nambahin endpoint GET /employees?department=engineering
//     yang cuma nampilin karyawan dari departemen tertentu?
//     Tulis kode yang diperlukan.
//
// Q2: POST /employees butuh autentikasi. POST /attendances juga
//     harusnya. Lebih baik bikin 1 fungsi middleware atau
//     tulis ulang kode auth di tiap handler? Kenapa?
//
// Q3: `nextAttendanceId` disimpan di memory. Kalau server mati,
//     angkanya balik lagi. ID bisa bentrok. Kalau harus pilih
//     SATU solusi untuk production, mana yang kamu pilih? Kenapa?
//
// Q4: GET /attendances ngembaliin employeeId (angka). Frontend
//     butuh nama karyawan. Lebih baik:
//     A) Frontend nyari sendiri namanya
//     B) Backend langsung kasih nama di response
//     C) Bikin endpoint baru
//     Kamu pilih mana? Kenapa?
// ═══════════════════════════════════════════════════════════

// JAWABAN Q1:
// Untuk menambah endpoint filter by department: parse query param dari URL,
// cari department id dari nama department (case-insensitive), lalu filter
// employees berdasarkan departmentId. Contoh (pseudo-code):
// if (method === 'GET' && path.startsWith('/employees')) {
//   const url = new URL(path, 'http://localhost');
//   const deptName = url.searchParams.get('department');
//   let list = store.employees;
//   if (deptName) {
//     const dept = store.departments.find(d => d.name.toLowerCase() === deptName.toLowerCase());
//     if (dept) list = list.filter(e => e.departmentId === dept.id);
//     else list = [];
//   }
//   return { status: 200, body: JSON.stringify(list) };
// }

// JAWABAN Q2:
// Ya — POST /employees dan POST /attendances sebaiknya diautentikasi.
// Perbedaan kebijakan yaitu: penambahan karyawan harus dibatasi ke admin/hr,
// sedangkan pencatatan absensi bisa diizinkan untuk employee (self-report)
// plus HR. Implementasi: cek token, lalu periksa role sebelum memproses.

// JAWABAN Q3:
// Pilihan saya yaitu gunakan ID yang dihasilkan oleh database (auto-increment/sequence).
// Alasannya adalah menjamin unik di level storage, mudah diintegrasikan dengan transaksi
// dan relasi, serta lebih sederhana untuk audit/ordering. Kekurangan: butuh
// database terpusat dan migrasi dari solusi in-memory.

// JAWABAN Q4:
// Pilihan saya yaitu: B) Backend langsung berikan nama (enrich response).
// Alasannya adalah mengurangi kerja di frontend (no extra lookups), memastikan
// konsistensi penamaan, dan mengurangi round-trip. Alternatif: sediakan
// field `employeeName` pada response atau nested `employee` object.