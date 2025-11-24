// Database Class
class Database {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem("klinik_db_v2")) {
      const initialData = {
        users: [
          {
            id: 1,
            username: "admin",
            password: "admin123",
            role: "admin",
            name: "Administrator",
            specialization: null,
          },
          {
            id: 2,
            username: "dr_umum",
            password: "umum123",
            role: "dokter",
            name: "Dr. Budi (Umum)",
            specialization: "umum",
          },
          {
            id: 3,
            username: "dr_spesialis",
            password: "spesialis123",
            role: "dokter",
            name: "Dr. Sarah (Spesialis)",
            specialization: "spesialis",
          },
          {
            id: 4,
            username: "apoteker",
            password: "apoteker123",
            role: "apoteker",
            name: "Apoteker Andi",
            specialization: null,
          },
        ],
        pasien: [],
        antrian: [],
        pemeriksaan: [],
        resep: [],
        stokObat: [
          {
            id: 1,
            nama: "Paracetamol",
            stok: 100,
            satuan: "tablet",
            harga: 500,
          },
          {
            id: 2,
            nama: "Amoxicillin",
            stok: 50,
            satuan: "kapsul",
            harga: 2000,
          },
          { id: 3, nama: "OBH Combi", stok: 30, satuan: "botol", harga: 15000 },
          { id: 4, nama: "Antasida", stok: 40, satuan: "tablet", harga: 1000 },
        ],
        pembayaran: [],
        settings: {
          nextPasienId: 1,
          nextAntrianId: 1,
          nextPemeriksaanId: 1,
          nextResepId: 1,
          nextObatId: 5,
          nextPembayaranId: 1,
        },
      };
      this.save(initialData);
    }
  }

  get() {
    return JSON.parse(localStorage.getItem("klinik_db_v2"));
  }

  save(data) {
    localStorage.setItem("klinik_db_v2", JSON.stringify(data));
  }

  getUser(username, password, role) {
    const db = this.get();
    return db.users.find(
      (u) =>
        u.username === username && u.password === password && u.role === role
    );
  }

  addPasien(data) {
    const db = this.get();
    const pasien = {
      id: db.settings.nextPasienId++,
      ...data,
      tanggalDaftar: new Date().toISOString(),
    };
    db.pasien.push(pasien);
    this.save(db);
    return pasien;
  }

  searchPasien(keyword) {
    const db = this.get();
    return db.pasien.filter(
      (p) =>
        p.nik.includes(keyword) ||
        p.nama.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  getPasienById(id) {
    const db = this.get();
    return db.pasien.find((p) => p.id === id);
  }

  addAntrian(pasienId, keluhan, layanan) {
    const db = this.get();
    const today = new Date().toISOString().split("T")[0];
    // Filter antrian based on service type (layanan)
    const todayQueue = db.antrian.filter(
      (a) => a.tanggal === today && a.layanan === layanan
    );
    const nomorAntrian = todayQueue.length + 1;

    const antrian = {
      id: db.settings.nextAntrianId++,
      nomorAntrian,
      pasienId,
      keluhan,
      layanan, // 'umum' or 'spesialis'
      status: "menunggu",
      tanggal: today,
      waktuDaftar: new Date().toISOString(),
    };
    db.antrian.push(antrian);
    this.save(db);
    return antrian;
  }

  getAntrianToday() {
    const db = this.get();
    const today = new Date().toISOString().split("T")[0];
    return db.antrian.filter((a) => a.tanggal === today);
  }

  getAntrianByStatus(status) {
    const db = this.get();
    const today = new Date().toISOString().split("T")[0];
    return db.antrian.filter((a) => a.tanggal === today && a.status === status);
  }

  updateAntrianStatus(id, status) {
    const db = this.get();
    const index = db.antrian.findIndex((a) => a.id === id);
    if (index !== -1) {
      db.antrian[index].status = status;
      this.save(db);
      return db.antrian[index];
    }
    return null;
  }

  addPemeriksaan(data) {
    const db = this.get();
    const pemeriksaan = {
      id: db.settings.nextPemeriksaanId++,
      ...data,
      tanggal: new Date().toISOString(),
    };
    db.pemeriksaan.push(pemeriksaan);
    this.save(db);
    return pemeriksaan;
  }

  addResep(data) {
    const db = this.get();
    const resep = {
      id: db.settings.nextResepId++,
      ...data,
      status: "menunggu",
      tanggal: new Date().toISOString(),
    };
    db.resep.push(resep);
    this.save(db);
    return resep;
  }

  getResepByStatus(status) {
    const db = this.get();
    return db.resep.filter((r) => r.status === status);
  }

  updateResepStatus(id, status) {
    const db = this.get();
    const index = db.resep.findIndex((r) => r.id === id);
    if (index !== -1) {
      db.resep[index].status = status;
      this.save(db);
      return db.resep[index];
    }
    return null;
  }

  getAllStokObat() {
    const db = this.get();
    return db.stokObat.sort((a, b) => a.nama.localeCompare(b.nama));
  }

  addStokObat(data) {
    const db = this.get();
    const obat = {
      id: db.settings.nextObatId++,
      ...data,
    };
    db.stokObat.push(obat);
    this.save(db);
    return obat;
  }

  updateStokObat(id, jumlah) {
    const db = this.get();
    const index = db.stokObat.findIndex((o) => o.id === id);
    if (index !== -1) {
      db.stokObat[index].stok += jumlah;
      this.save(db);
      return db.stokObat[index];
    }
    return null;
  }

  getObatByName(nama) {
    const db = this.get();
    return db.stokObat.find((o) => o.nama.toLowerCase() === nama.toLowerCase());
  }

  addPembayaran(data) {
    const db = this.get();
    const pembayaran = {
      id: db.settings.nextPembayaranId++,
      ...data,
      status: "lunas",
      tanggal: new Date().toISOString(),
    };
    db.pembayaran.push(pembayaran);
    this.save(db);
    return pembayaran;
  }

  getPembayaranToday() {
    const db = this.get();
    const today = new Date().toISOString().split("T")[0];
    return db.pembayaran.filter((p) => p.tanggal.startsWith(today));
  }

  getPembayaranByDate(date) {
    const db = this.get();
    return db.pembayaran.filter((p) => p.tanggal.startsWith(date));
  }
}

// Application Class
class KlinikApp {
  constructor() {
    this.db = new SupabaseDatabase(); // Changed from Database to SupabaseDatabase
    this.currentUser = null;
    this.currentPemeriksaan = null;
    this.currentResepObat = [];
    this.init();
  }

  init() {
    this.showPage("loginPage");
  }

  showPage(pageId) {
    document
      .querySelectorAll(".page")
      .forEach((p) => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
  }

  async showSection(sectionId) {
    document
      .querySelectorAll(".content-section")
      .forEach((s) => s.classList.remove("active"));
    document.getElementById(sectionId).classList.add("active");

    document
      .querySelectorAll(".sidebar a")
      .forEach((a) => a.classList.remove("active"));
    document
      .querySelector(`[data-section="${sectionId}"]`)
      ?.classList.add("active");

    if (sectionId === "manajemenAntrian") await this.loadAntrian();
    if (sectionId === "pemeriksaanPasien") await this.loadDoctorQueue();
    if (sectionId === "pembayaranApoteker") await this.loadPembayaran();
    if (sectionId === "manajemenStok") await this.loadStokObat();
    if (sectionId === "dashboardHome") await this.loadDashboard();
    if (sectionId === "laporan") this.initLaporanDate();
    if (sectionId === "rekamMedis") this.initRekamMedis();
  }

  async login() {
    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;
    const role = document.getElementById("loginRole").value;

    // Show loading
    this.showAlert("info", "Logging in...");

    const user = await this.db.getUser(username, password, role);
    if (user) {
      this.currentUser = user;
      this.showPage("dashboardPage");
      this.initDashboard();
      this.showAlert("success", `Selamat datang, ${user.name}!`);
    } else {
      this.showAlert("danger", "Username, password, atau role salah!");
    }
  }

  logout() {
    this.currentUser = null;
    this.showPage("loginPage");
    document.getElementById("loginUsername").value = "";
    document.getElementById("loginPassword").value = "";
  }

  initDashboard() {
    document.getElementById("userInfo").textContent = `${
      this.currentUser.name
    } (${this.currentUser.role.toUpperCase()})`;
    this.loadMenu();
    this.loadDashboard();
  }

  loadMenu() {
    const menus = {
      admin: [
        { id: "dashboardHome", name: "📊 Dashboard" },
        { id: "pendaftaranPasien", name: "📝 Pendaftaran Pasien" },
        { id: "manajemenAntrian", name: "🔢 Manajemen Antrian" },
        { id: "laporan", name: "📈 Laporan" },
      ],
      dokter: [
        { id: "dashboardHome", name: "📊 Dashboard" },
        { id: "pemeriksaanPasien", name: "🩺 Pemeriksaan Pasien" },
        { id: "inputResep", name: "💊 Input Resep" },
        { id: "rekamMedis", name: "📋 Rekam Medis" },
      ],
      apoteker: [
        { id: "dashboardHome", name: "📊 Dashboard" },
        { id: "pembayaranApoteker", name: "💰 Pembayaran & Validasi" },
        { id: "manajemenStok", name: "💊 Manajemen Stok" },
      ],
    };

    const userMenus = menus[this.currentUser.role] || [];
    let menuHTML = "<ul>";
    userMenus.forEach((menu) => {
      menuHTML += `<li><a href="#" data-section="${menu.id}" onclick="app.showSection('${menu.id}'); return false;">${menu.name}</a></li>`;
    });
    menuHTML += "</ul>";
    document.getElementById("menuContainer").innerHTML = menuHTML;
  }

  async loadDashboard() {
    const antrianToday = await this.db.getAntrianToday();
    const antrianAktif = antrianToday.filter(
      (a) => a.status === "menunggu" || a.status === "dipanggil"
    );
    const pembayaranToday = await this.db.getPembayaranToday();
    const totalPendapatan = pembayaranToday.reduce(
      (sum, p) => sum + p.total_biaya,
      0
    );

    const allData = await this.db.get();

    document.getElementById("statPasienHariIni").textContent =
      antrianToday.length;
    document.getElementById("statAntrianAktif").textContent =
      antrianAktif.length;
    document.getElementById("statTotalPasien").textContent =
      allData.pasien.length;
    document.getElementById("statPendapatan").textContent =
      this.formatRupiah(totalPendapatan);
  }

  async searchPasien() {
    const keyword = document.getElementById("searchPasien").value;
    if (!keyword) {
      this.showAlert("warning", "Masukkan NIK atau Nama untuk mencari!");
      return;
    }

    const results = await this.db.searchPasien(keyword);
    let html = "";
    if (results.length === 0) {
      html =
        '<div class="alert alert-info">Pasien tidak ditemukan. Silakan daftarkan sebagai pasien baru.</div>';
    } else {
      html = '<div class="alert alert-success">Pasien ditemukan:</div>';
      results.forEach((p) => {
        html += `
                    <div class="queue-item">
                        <div>
                            <h4>${p.nama}</h4>
                            <p>NIK: ${p.nik} | Telp: ${p.telepon}</p>
                        </div>
                        <button onclick="app.fillPasienData(${p.id})" class="btn btn-secondary">Gunakan Data</button>
                    </div>
                `;
      });
    }
    document.getElementById("searchResults").innerHTML = html;
  }

  async fillPasienData(id) {
    const pasien = await this.db.getPasienById(id);
    if (pasien) {
      document.getElementById("pasienNIK").value = pasien.nik;
      document.getElementById("pasienNama").value = pasien.nama;
      document.getElementById("pasienTglLahir").value = pasien.tanggal_lahir;
      document.getElementById("pasienJK").value = pasien.jenis_kelamin;
      document.getElementById("pasienTelp").value = pasien.telepon;
      document.getElementById("pasienAlamat").value = pasien.alamat;
    }
  }

  async daftarPasien() {
    const nik = document.getElementById("pasienNIK").value;
    const nama = document.getElementById("pasienNama").value;
    const tglLahir = document.getElementById("pasienTglLahir").value;
    const jk = document.getElementById("pasienJK").value;
    const telp = document.getElementById("pasienTelp").value;
    const alamat = document.getElementById("pasienAlamat").value;
    const keluhan = document.getElementById("pasienKeluhan").value;
    const layanan = document.getElementById("pasienLayanan").value;

    if (!nik || !nama || !tglLahir || !jk || !telp || !keluhan || !layanan) {
      this.showAlert("danger", "Mohon lengkapi data yang wajib diisi (*)");
      return;
    }

    try {
      // Show loading
      this.showAlert("info", "Mendaftarkan pasien...");

      // Search existing patient
      const searchResults = await this.db.searchPasien(nik);
      let pasien = searchResults.find((p) => p.nik === nik);

      if (!pasien) {
        // Create new patient
        pasien = await this.db.addPasien({
          nik,
          nama,
          tanggalLahir: tglLahir,
          jenisKelamin: jk,
          telepon: telp,
          alamat,
        });
      }

      // Create queue
      const antrian = await this.db.addAntrian(pasien.id, keluhan, layanan);

      this.showAlert(
        "success",
        `Pasien berhasil didaftarkan! Nomor Antrian: ${antrian.nomor_antrian}`
      );

      this.clearForm([
        "pasienNIK",
        "pasienNama",
        "pasienTglLahir",
        "pasienJK",
        "pasienTelp",
        "pasienAlamat",
        "pasienKeluhan",
        "pasienLayanan",
        "searchPasien",
      ]);
      document.getElementById("searchResults").innerHTML = "";
      await this.loadDashboard();
    } catch (error) {
      console.error("Error daftar pasien:", error);
      this.showAlert("danger", "Gagal mendaftarkan pasien: " + error.message);
    }
  }

  async loadAntrian() {
    const antrian = await this.db.getAntrianToday();
    const currentAntrian = antrian.find((a) => a.status === "dipanggil");

    document.getElementById("currentQueueNumber").textContent = currentAntrian
      ? currentAntrian.nomor_antrian
      : "-";

    let html = "";
    for (const a of antrian) {
      const pasien = await this.db.getPasienById(a.pasien_id);
      const statusClass =
        a.status === "dipanggil"
          ? "active"
          : a.status === "menunggu"
          ? "waiting"
          : "";
      const statusText =
        a.status === "selesai"
          ? "Selesai"
          : a.status === "dipanggil"
          ? "Sedang Diperiksa"
          : "Menunggu";

      html += `
                <div class="queue-item ${statusClass}">
                    <div class="queue-number">${a.nomor_antrian}</div>
                    <div class="queue-info">
                        <h4>${pasien.nama}</h4>
                        <p>${a.keluhan}</p>
                        <p><small>Layanan: ${
                          a.layanan === "umum" ? "Dr. Umum" : "Dr. Spesialis"
                        }</small></p>
                        <span class="badge badge-${
                          a.status === "selesai"
                            ? "success"
                            : a.status === "dipanggil"
                            ? "info"
                            : "warning"
                        }">${statusText}</span>
                    </div>
                    ${
                      a.status === "menunggu"
                        ? `<button onclick="app.panggilAntrian(${a.id})" class="btn btn-primary">Panggil</button>`
                        : ""
                    }
                </div>
            `;
    }
    document.getElementById("queueList").innerHTML =
      html || "<p>Tidak ada antrian</p>";
  }

  async panggilAntrian(id) {
    await this.db.updateAntrianStatus(id, "dipanggil");
    await this.loadAntrian();
    this.showAlert("success", "Pasien berhasil dipanggil!");
  }

  async loadDoctorQueue() {
    // Filter antrian based on doctor's specialization
    const allAntrian = await this.db.getAntrianByStatus("dipanggil");
    const antrian = allAntrian.filter(
      (a) => a.layanan === this.currentUser.specialization
    );

    let html = "";
    for (const a of antrian) {
      const pasien = await this.db.getPasienById(a.pasien_id);
      html += `
                <div class="queue-item active">
                    <div class="queue-number">${a.nomor_antrian}</div>
                    <div class="queue-info">
                        <h4>${pasien.nama}</h4>
                        <p>NIK: ${pasien.nik}</p>
                        <p>Keluhan: ${a.keluhan}</p>
                    </div>
                    <button onclick="app.mulaiPemeriksaan(${a.id})" class="btn btn-primary">Periksa</button>
                </div>
            `;
    }
    document.getElementById("doctorQueueList").innerHTML =
      html || "<p>Tidak ada pasien yang menunggu</p>";
  }

  async mulaiPemeriksaan(antrianId) {
    const allData = await this.db.get();
    const antrian = allData.antrian.find((a) => a.id === antrianId);
    const pasien = await this.db.getPasienById(antrian.pasien_id);

    this.currentPemeriksaan = { antrianId, pasienId: pasien.id };

    // Hitung umur
    const today = new Date();
    const birthDate = new Date(pasien.tanggal_lahir);
    const umur = today.getFullYear() - birthDate.getFullYear();

    document.getElementById("currentPatientInfo").innerHTML = `
            <h4>${pasien.nama}</h4>
            <p><strong>NIK:</strong> ${
              pasien.nik
            } | <strong>Umur:</strong> ${umur} tahun | <strong>Jenis Kelamin:</strong> ${
      pasien.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"
    }</p>
            <p><strong>Telp:</strong> ${
              pasien.telepon
            } | <strong>Alamat:</strong> ${pasien.alamat}</p>
            <p><strong>Keluhan:</strong> ${antrian.keluhan}</p>
        `;

    // Load rekam medis pasien
    await this.loadRiwayatRekamMedis(pasien.id);

    document.getElementById("pemeriksaanForm").style.display = "block";
  }

  async loadRiwayatRekamMedis(pasienId) {
    // Admin cannot see medical records
    if (this.currentUser.role === "admin") {
      document.getElementById("rekamMedisSection").style.display = "none";
      return;
    }

    const db = await this.db.get();
    let riwayat = db.pemeriksaan
      .filter((p) => p.pasien_id === pasienId)
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    // Filter scoped to doctor if user is a doctor
    if (this.currentUser.role === "dokter") {
      riwayat = riwayat.filter((p) => p.dokter_id === this.currentUser.id);
    }

    if (riwayat.length === 0) {
      document.getElementById("rekamMedisSection").style.display = "none";
      return;
    }

    document.getElementById("rekamMedisSection").style.display = "block";

    let html = '<div style="max-height: 300px; overflow-y: auto;">';
    riwayat.forEach((rm, index) => {
      const tanggal = new Date(rm.tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      // Cari resep jika ada
      const resep = db.resep.find((r) => r.pemeriksaan_id === rm.id);

      html += `
                <div style="background: white; padding: 12px; margin-bottom: 10px; border-radius: 6px; border-left: 3px solid ${
                  index === 0 ? "#4caf50" : "#9e9e9e"
                };">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div style="flex: 1;">
                            <p style="margin: 0; font-size: 0.85em; color: #666;"><strong>${tanggal}</strong> ${
        index === 0
          ? '<span style="background: #4caf50; color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.75em; margin-left: 8px;">Terbaru</span>'
          : ""
      }</p>
                            <p style="margin: 5px 0 0 0;"><strong>Diagnosis:</strong> ${
                              rm.diagnosis
                            }</p>
                            ${
                              rm.tekanan_darah
                                ? `<p style="margin: 3px 0 0 0; font-size: 0.9em;">TD: ${rm.tekanan_darah}`
                                : ""
                            }
                            ${
                              rm.suhu_tubuh ? ` | Suhu: ${rm.suhu_tubuh}°C` : ""
                            }
                            ${
                              rm.berat_badan
                                ? ` | BB: ${rm.berat_badan} kg`
                                : ""
                            }
                            ${
                              rm.tinggi_badan
                                ? ` | TB: ${rm.tinggi_badan} cm`
                                : ""
                            }</p>
                            ${
                              rm.catatan
                                ? `<p style="margin: 3px 0 0 0; font-size: 0.9em; color: #555;"><strong>Catatan:</strong> ${rm.catatan}</p>`
                                : ""
                            }
                            ${
                              resep
                                ? `<p style="margin: 3px 0 0 0; font-size: 0.9em; color: #1976d2;"><strong>Resep:</strong> ${resep.obat_list
                                    .map((o) => o.nama)
                                    .join(", ")}</p>`
                                : ""
                            }
                        </div>
                    </div>
                </div>
            `;
    });
    html += "</div>";

    document.getElementById("rekamMedisList").innerHTML = html;
  }

  async simpanPemeriksaan() {
    console.log("=== SIMPAN PEMERIKSAAN ===");
    console.log("currentPemeriksaan:", this.currentPemeriksaan);

    if (!this.currentPemeriksaan) {
      this.showAlert("danger", "Pilih pasien terlebih dahulu!");
      return;
    }

    const diagnosis = document.getElementById("diagnosis").value;
    if (!diagnosis) {
      this.showAlert("danger", "Diagnosis wajib diisi!");
      return;
    }

    try {
      const pemeriksaanData = {
        antrianId: this.currentPemeriksaan.antrianId,
        pasienId: this.currentPemeriksaan.pasienId,
        tekananDarah: document.getElementById("tekananDarah").value || "",
        suhuTubuh: document.getElementById("suhuTubuh").value || "",
        beratBadan: document.getElementById("beratBadan").value || "",
        tinggiBadan: document.getElementById("tinggiBadan").value || "",
        diagnosis: diagnosis,
        catatan: document.getElementById("catatanPemeriksaan").value || "",
        biaya:
          parseInt(document.getElementById("biayaPemeriksaan").value) || 50000,
        dokterId: this.currentUser.id, // Link record to current doctor
      };

      console.log("Data pemeriksaan:", pemeriksaanData);

      const pemeriksaan = await this.db.addPemeriksaan(pemeriksaanData);
      console.log("Pemeriksaan tersimpan:", pemeriksaan);

      await this.db.updateAntrianStatus(
        this.currentPemeriksaan.antrianId,
        "selesai"
      );

      // Simpan pemeriksaan untuk digunakan di resep
      this.currentPemeriksaan = pemeriksaan;

      this.showAlert(
        "success",
        "Rekam medis berhasil disimpan! Silakan buat resep obat."
      );

      // Clear form
      this.clearForm([
        "tekananDarah",
        "suhuTubuh",
        "beratBadan",
        "tinggiBadan",
        "diagnosis",
        "catatanPemeriksaan",
      ]);
      document.getElementById("biayaPemeriksaan").value = "50000";
      document.getElementById("pemeriksaanForm").style.display = "none";

      const rekamMedisSection = document.getElementById("rekamMedisSection");
      if (rekamMedisSection) {
        rekamMedisSection.style.display = "none";
      }

      // Pindah ke halaman input resep
      await this.showSection("inputResep");
      await this.loadResepForm(pemeriksaan);
    } catch (error) {
      console.error("Error saat menyimpan pemeriksaan:", error);
      this.showAlert("danger", "Terjadi kesalahan: " + error.message);
    }
  }

  async loadResepForm(pemeriksaan) {
    console.log("=== LOAD RESEP FORM ===");
    console.log("Pemeriksaan untuk resep:", pemeriksaan);

    if (!pemeriksaan || !pemeriksaan.pasien_id) {
      this.showAlert("danger", "Data pemeriksaan tidak valid!");
      return;
    }

    const pasien = await this.db.getPasienById(pemeriksaan.pasien_id);

    if (!pasien) {
      this.showAlert("danger", "Data pasien tidak ditemukan!");
      return;
    }

    this.currentResepObat = [];

    document.getElementById("resepPatientInfo").innerHTML = `
            <div class="patient-info">
                <h4>${pasien.nama}</h4>
                <p><strong>NIK:</strong> ${pasien.nik}</p>
                <p><strong>Diagnosis:</strong> ${pemeriksaan.diagnosis}</p>
            </div>
        `;
    document.getElementById("daftarResep").innerHTML =
      "<p>Belum ada obat ditambahkan</p>";

    await this.setupObatAutocomplete();
    console.log("Resep form loaded successfully");
  }

  async setupObatAutocomplete() {
    const datalist = document.getElementById("obatList");
    datalist.innerHTML = "";

    const stokObat = await this.db.getAllStokObat();
    stokObat.forEach((obat) => {
      const option = document.createElement("option");
      option.value = obat.nama;
      datalist.appendChild(option);
    });

    const input = document.getElementById("resepObat");
    input.addEventListener("input", (e) => {
      const namaObat = e.target.value;
      const obat = stokObat.find((o) => o.nama === namaObat);
      const infoDiv = document.getElementById("obatStokInfo");

      if (obat) {
        infoDiv.innerHTML = `
                    <div class="alert alert-info" style="margin-top: 10px;">
                        <strong>${obat.nama}</strong><br>
                        Stok: ${obat.stok} ${
          obat.satuan
        } | Harga: ${this.formatRupiah(obat.harga)}/${obat.satuan}
                    </div>
                `;
      } else {
        infoDiv.innerHTML = "";
      }
    });
  }

  async tambahObatResep() {
    const namaObat = document.getElementById("resepObat").value;
    const jumlah = parseInt(document.getElementById("resepJumlah").value);
    const dosis = document.getElementById("resepDosis").value;

    if (!namaObat || !jumlah || !dosis) {
      this.showAlert("danger", "Lengkapi semua data obat!");
      return;
    }

    const obat = await this.db.getObatByName(namaObat);
    if (!obat) {
      this.showAlert("warning", `Obat "${namaObat}" tidak ditemukan di stok.`);
      return;
    }

    if (obat.stok < jumlah) {
      this.showAlert(
        "danger",
        `Stok ${namaObat} tidak cukup! Tersedia: ${obat.stok}`
      );
      return;
    }

    this.currentResepObat.push({
      obatId: obat.id,
      nama: obat.nama,
      jumlah: jumlah,
      satuan: obat.satuan,
      harga: obat.harga,
      dosis: dosis,
      subtotal: obat.harga * jumlah,
    });

    this.updateDaftarResep();
    this.clearForm(["resepObat", "resepJumlah", "resepDosis"]);
    document.getElementById("obatStokInfo").innerHTML = "";
  }

  updateDaftarResep() {
    let html = "";
    let total = 0;
    this.currentResepObat.forEach((item, index) => {
      total += item.subtotal;
      html += `
                <div class="obat-item">
                    <strong>${item.nama}</strong> - ${item.jumlah} ${
        item.satuan
      }<br>
                    Dosis: ${item.dosis}<br>
                    Harga: ${this.formatRupiah(item.subtotal)}
                    <button onclick="app.hapusObatResep(${index})" class="btn btn-danger" style="float:right;">Hapus</button>
                </div>
            `;
    });
    html += `<div class="payment-summary"><strong>Total Biaya Obat: ${this.formatRupiah(
      total
    )}</strong></div>`;
    document.getElementById("daftarResep").innerHTML = html;
  }

  hapusObatResep(index) {
    this.currentResepObat.splice(index, 1);
    this.updateDaftarResep();
  }

  async simpanResep() {
    if (this.currentResepObat.length === 0) {
      this.showAlert("danger", "Tambahkan minimal 1 obat!");
      return;
    }

    if (!this.currentPemeriksaan) {
      this.showAlert("danger", "Data pemeriksaan tidak ditemukan!");
      return;
    }

    try {
      const totalBiaya = this.currentResepObat.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      console.log("=== SIMPAN RESEP ===");
      console.log("Current Pemeriksaan:", this.currentPemeriksaan);
      console.log("Obat List:", this.currentResepObat);
      console.log("Total Biaya:", totalBiaya);

      const resep = await this.db.addResep({
        pemeriksaanId: this.currentPemeriksaan.id,
        pasienId: this.currentPemeriksaan.pasien_id,
        obatList: this.currentResepObat,
        totalBiaya: totalBiaya,
      });

      console.log("Resep berhasil disimpan:", resep);

      this.showAlert(
        "success",
        "Resep berhasil dikirim ke apotek! Pasien dapat melakukan pembayaran di apotek."
      );

      this.currentResepObat = [];
      this.currentPemeriksaan = null;
      document.getElementById("resepPatientInfo").innerHTML = "";
      document.getElementById("daftarResep").innerHTML = "";

      await this.showSection("pemeriksaanPasien");
      await this.loadDoctorQueue();
    } catch (error) {
      console.error("Error saat menyimpan resep:", error);
      this.showAlert("danger", "Gagal menyimpan resep: " + error.message);
    }
  }

  async refreshPembayaran() {
    await this.loadPembayaran();
    this.showAlert("info", "Data berhasil di-refresh!");
  }

  async loadPembayaran() {
    const db = await this.db.get();

    console.log("=== LOAD PEMBAYARAN ===");
    console.log("Total Resep:", db.resep.length);
    console.log("Resep:", db.resep);

    const resepMenunggu = db.resep.filter((r) => r.status === "menunggu");
    const resepDibayar = db.resep.filter((r) => r.status === "dibayar");

    console.log("Resep Menunggu:", resepMenunggu.length);
    console.log("Resep Dibayar:", resepDibayar.length);

    // Section 1: Resep menunggu pembayaran
    let htmlMenunggu = "";
    if (resepMenunggu.length === 0) {
      htmlMenunggu = `<div class="alert alert-info">Tidak ada resep yang menunggu pembayaran.<br><small>Total resep di database: ${db.resep.length}</small></div>`;
    } else {
      for (const r of resepMenunggu) {
        const pasien = await this.db.getPasienById(r.pasien_id);
        const pemeriksaan = db.pemeriksaan.find(
          (p) => p.id === r.pemeriksaan_id
        );

        if (!pasien || !pemeriksaan) continue;

        const antrian = db.antrian.find((a) => a.id === pemeriksaan.antrian_id);

        htmlMenunggu += `
                    <div class="payment-detail">
                        <h4>${pasien.nama}</h4>
                        <p>NIK: ${pasien.nik} | No. Antrian: ${
          antrian ? antrian.nomor_antrian : "N/A"
        }</p>
                        <p><strong>Diagnosis:</strong> ${
                          pemeriksaan.diagnosis
                        }</p>
                        <div class="payment-row">
                            <span>Biaya Pemeriksaan:</span>
                            <span>${this.formatRupiah(pemeriksaan.biaya)}</span>
                        </div>
                        <div class="form-group">
                            <label>Metode Pembayaran</label>
                            <select id="metode_${r.id}">
                                <option value="tunai">Tunai</option>
                                <option value="qris">QRIS</option>
                                <option value="transfer">Transfer Bank</option>
                                <option value="debit">Kartu Debit</option>
                                <option value="kredit">Kartu Kredit</option>
                            </select>
                        </div>
                        <button onclick="app.prosesPembayaran(${r.id}, ${
          pemeriksaan.id
        }, ${antrian ? antrian.id : 0}, ${pasien.id}, ${pemeriksaan.biaya}, ${
          r.total_biaya
        })" class="btn btn-primary">💰 Proses Pembayaran</button>
                    </div>
                `;
      }
    }

    // Section 2: Resep sudah dibayar
    let htmlSiapAmbil = "";
    if (resepDibayar.length === 0) {
      htmlSiapAmbil =
        '<div class="alert alert-info">Tidak ada resep yang siap diambil.</div>';
    } else {
      for (const r of resepDibayar) {
        const pasien = await this.db.getPasienById(r.pasien_id);
        const pemeriksaan = db.pemeriksaan.find(
          (p) => p.id === r.pemeriksaan_id
        );

        if (!pasien || !pemeriksaan) continue;

        htmlSiapAmbil += `
                    <div class="resep-item">
                        <h4>${pasien.nama}</h4>
                        <p><strong>Diagnosis:</strong> ${
                          pemeriksaan.diagnosis
                        }</p>
                        <p><span class="badge badge-success">✅ SUDAH DIBAYAR</span></p>
                        <div class="resep-obat-list">
                            ${r.obat_list
                              .map(
                                (o) => `
                                <div class="obat-item">
                                    <strong>${o.nama}</strong> - ${o.jumlah} ${o.satuan}<br>
                                    <small>${o.dosis}</small>
                                </div>
                            `
                              )
                              .join("")}
                        </div>
                        <div class="payment-summary">
                            <strong>Total Obat: ${this.formatRupiah(
                              r.total_biaya
                            )}</strong>
                        </div>
                        <button onclick="app.selesaikanResep(${
                          r.id
                        })" class="btn btn-success">📦 Serahkan Obat</button>
                    </div>
                `;
      }
    }

    document.getElementById("pembayaranList").innerHTML = htmlMenunggu;
    document.getElementById("apotekResepList").innerHTML = htmlSiapAmbil;
  }

  async prosesPembayaran(
    resepId,
    pemeriksaanId,
    antrianId,
    pasienId,
    biayaPemeriksaan,
    biayaObat
  ) {
    const metodePembayaran = document.getElementById(`metode_${resepId}`).value;
    const totalBiaya = biayaPemeriksaan + biayaObat;

    const db = await this.db.get();
    const resep = db.resep.find((r) => r.id === resepId);

    if (!resep) {
      this.showAlert("danger", "Resep tidak ditemukan!");
      return;
    }

    // Cek stok
    let stokCukup = true;
    let obatKurang = [];

    resep.obat_list.forEach((item) => {
      const obat = db.stokObat.find((o) => o.id === item.obatId);
      if (!obat || obat.stok < item.jumlah) {
        stokCukup = false;
        obatKurang.push(
          `${item.nama} (Butuh: ${item.jumlah}, Tersedia: ${
            obat ? obat.stok : 0
          })`
        );
      }
    });

    if (!stokCukup) {
      this.showAlert("danger", `Stok tidak cukup: ${obatKurang.join(", ")}`);
      return;
    }

    // Simpan pembayaran
    await this.db.addPembayaran({
      pasienId,
      antrianId,
      pemeriksaanId,
      resepId,
      biayaPemeriksaan,
      biayaObat,
      totalBiaya,
      metodePembayaran,
    });

    // Update status resep
    await this.db.updateResepStatus(resepId, "dibayar");

    // Kurangi stok
    for (const item of resep.obat_list) {
      await this.db.updateStokObat(item.obatId, -item.jumlah);
    }

    this.showAlert(
      "success",
      `Pembayaran berhasil! Total: ${this.formatRupiah(totalBiaya)}`
    );
    await this.loadPembayaran();
    await this.loadDashboard();
  }

  async selesaikanResep(resepId) {
    await this.db.updateResepStatus(resepId, "selesai");
    this.showAlert("success", "Obat berhasil diserahkan ke pasien!");
    await this.loadPembayaran();
  }

  async loadStokObat() {
    const stokList = await this.db.getAllStokObat();
    let html = "";
    stokList.forEach((o) => {
      const status =
        o.stok < 10 ? "danger" : o.stok < 30 ? "warning" : "success";
      const statusText =
        o.stok < 10
          ? "Stok Kritis"
          : o.stok < 30
          ? "Stok Rendah"
          : "Stok Cukup";

      html += `
                <tr>
                    <td>${o.nama}</td>
                    <td>${o.stok}</td>
                    <td>${o.satuan}</td>
                    <td>${this.formatRupiah(o.harga)}</td>
                    <td><span class="badge badge-${status}">${statusText}</span></td>
                    <td>
                        <button onclick="app.tambahStok(${
                          o.id
                        })" class="btn btn-success">+ Stok</button>
                    </td>
                </tr>
            `;
    });
    document.getElementById("stokObatBody").innerHTML = html;
  }

  async tambahStokObat() {
    const nama = document.getElementById("stokNamaObat").value;
    const jumlah = parseInt(document.getElementById("stokJumlah").value);
    const harga = parseInt(document.getElementById("stokHarga").value);
    const satuan = document.getElementById("stokSatuan").value;

    if (!nama || !jumlah || !harga) {
      this.showAlert("danger", "Lengkapi semua data obat!");
      return;
    }

    await this.db.addStokObat({ nama, stok: jumlah, harga, satuan });
    this.showAlert("success", "Obat berhasil ditambahkan!");
    this.clearForm(["stokNamaObat", "stokJumlah", "stokHarga"]);
    await this.loadStokObat();
  }

  async tambahStok(obatId) {
    const jumlah = prompt("Masukkan jumlah stok yang akan ditambahkan:");
    if (jumlah && parseInt(jumlah) > 0) {
      await this.db.updateStokObat(obatId, parseInt(jumlah));
      this.showAlert("success", "Stok berhasil ditambahkan!");
      await this.loadStokObat();
    }
  }

  initRekamMedis() {
    document.getElementById("searchRekamMedis").value = "";
    document.getElementById("searchRekamMedisResults").innerHTML = "";
    document.getElementById("detailRekamMedis").style.display = "none";
  }

  async cariRekamMedis() {
    const keyword = document.getElementById("searchRekamMedis").value;
    if (!keyword) {
      this.showAlert("warning", "Masukkan NIK atau Nama untuk mencari!");
      return;
    }

    let results = await this.db.searchPasien(keyword);

    // Strict Isolation: Filter patients for Doctors
    if (this.currentUser.role === "dokter") {
      const db = await this.db.get();
      results = results.filter((pasien) => {
        // 1. Check if patient has any medical record with this doctor
        const hasRecord = db.pemeriksaan.some(
          (p) =>
            p.pasien_id === pasien.id && p.dokter_id === this.currentUser.id
        );

        // 2. Check if patient is in the queue for this doctor's service (active or past)
        const hasQueue = db.antrian.some(
          (a) =>
            a.pasien_id === pasien.id &&
            a.layanan === this.currentUser.specialization
        );

        return hasRecord || hasQueue;
      });
    }

    let html = "";
    if (results.length === 0) {
      html =
        '<div class="alert alert-info" style="margin-top: 15px;">Data rekam medis tidak ditemukan (Akses terbatas atau pasien belum terdaftar).</div>';
    } else {
      html =
        '<div class="alert alert-success" style="margin-top: 15px;">Pasien ditemukan:</div>';
      results.forEach((p) => {
        html += `
                    <div class="queue-item" style="margin-bottom: 10px;">
                        <div>
                            <h4>${p.nama}</h4>
                            <p>NIK: ${p.nik} | Telp: ${p.telepon}</p>
                        </div>
                        <button onclick="app.tampilkanRekamMedis(${p.id})" class="btn btn-primary">Lihat Rekam Medis</button>
                    </div>
                `;
      });
    }
    document.getElementById("searchRekamMedisResults").innerHTML = html;
  }

  async tampilkanRekamMedis(pasienId) {
    const pasien = await this.db.getPasienById(pasienId);
    const db = await this.db.get();
    const riwayat = db.pemeriksaan
      .filter((p) => p.pasien_id === pasienId)
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    // Hitung umur
    const today = new Date();
    const birthDate = new Date(pasien.tanggal_lahir);
    const umur = today.getFullYear() - birthDate.getFullYear();

    // Info pasien
    document.getElementById("pasienRekamMedisInfo").innerHTML = `
            <div style="background: #f5f5f5; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                <h3 style="margin: 0 0 15px 0; color: #333;">${pasien.nama}</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                    <div>
                        <p style="margin: 5px 0; color: #666;"><strong>NIK:</strong> ${
                          pasien.nik
                        }</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Tanggal Lahir:</strong> ${
                          pasien.tanggal_lahir
                        } (${umur} tahun)</p>
                    </div>
                    <div>
                        <p style="margin: 5px 0; color: #666;"><strong>Jenis Kelamin:</strong> ${
                          pasien.jenis_kelamin === "L"
                            ? "Laki-laki"
                            : "Perempuan"
                        }</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Telepon:</strong> ${
                          pasien.telepon
                        }</p>
                    </div>
                    <div>
                        <p style="margin: 5px 0; color: #666;"><strong>Alamat:</strong> ${
                          pasien.alamat
                        }</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Total Kunjungan:</strong> ${
                          riwayat.length
                        }x</p>
                    </div>
                </div>
            </div>
        `;

    // Riwayat pemeriksaan
    if (riwayat.length === 0) {
      document.getElementById("riwayatPemeriksaanList").innerHTML =
        '<div class="alert alert-info">Belum ada riwayat pemeriksaan.</div>';
    } else {
      let html = "";
      riwayat.forEach((rm, index) => {
        const tanggal = new Date(rm.tanggal).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        const resep = db.resep.find((r) => r.pemeriksaan_id === rm.id);
        const antrian = db.antrian.find((a) => a.id === rm.antrian_id);

        html += `
                    <div style="background: white; padding: 20px; margin-bottom: 15px; border-radius: 10px; border: 2px solid ${
                      index === 0 ? "#4caf50" : "#e0e0e0"
                    }; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                            <div>
                                <h4 style="margin: 0; color: #333;">Kunjungan ${
                                  riwayat.length - index
                                }</h4>
                                <p style="margin: 5px 0 0 0; color: #666; font-size: 0.9em;">${tanggal}</p>
                            </div>
                            ${
                              index === 0
                                ? '<span style="background: #4caf50; color: white; padding: 5px 12px; border-radius: 15px; font-size: 0.85em;">Terbaru</span>'
                                : ""
                            }
                        </div>
                        
                        ${
                          antrian
                            ? `<p style="margin: 10px 0;"><strong>Keluhan:</strong> ${antrian.keluhan}</p>`
                            : ""
                        }
                        
                        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 10px 0;">
                            <h5 style="margin: 0 0 10px 0; color: #555;">Data Vital</h5>
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px;">
                                ${
                                  rm.tekanan_darah
                                    ? `<p style="margin: 0;"><strong>Tekanan Darah:</strong> ${rm.tekanan_darah}</p>`
                                    : ""
                                }
                                ${
                                  rm.suhu_tubuh
                                    ? `<p style="margin: 0;"><strong>Suhu:</strong> ${rm.suhu_tubuh}°C</p>`
                                    : ""
                                }
                                ${
                                  rm.berat_badan
                                    ? `<p style="margin: 0;"><strong>Berat Badan:</strong> ${rm.berat_badan} kg</p>`
                                    : ""
                                }
                                ${
                                  rm.tinggi_badan
                                    ? `<p style="margin: 0;"><strong>Tinggi Badan:</strong> ${rm.tinggi_badan} cm</p>`
                                    : ""
                                }
                            </div>
                        </div>
                        
                        <div style="margin: 15px 0;">
                            <p style="margin: 8px 0;"><strong>Diagnosis:</strong> <span style="color: #d32f2f;">${
                              rm.diagnosis
                            }</span></p>
                            ${
                              rm.catatan
                                ? `<p style="margin: 8px 0;"><strong>Catatan:</strong> ${rm.catatan}</p>`
                                : ""
                            }
                        </div>
                        
                        ${
                          resep
                            ? `
                            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; border-left: 4px solid #2196f3;">
                                <h5 style="margin: 0 0 10px 0; color: #1976d2;">💊 Resep Obat</h5>
                                ${resep.obat_list
                                  .map(
                                    (o) => `
                                    <div style="margin: 8px 0; padding: 8px; background: white; border-radius: 5px;">
                                        <strong>${o.nama}</strong> - ${o.jumlah} ${o.satuan}<br>
                                        <small style="color: #555;">${o.dosis}</small>
                                    </div>
                                `
                                  )
                                  .join("")}
                                <p style="margin: 10px 0 0 0;"><strong>Total Biaya:</strong> ${this.formatRupiah(
                                  rm.biaya + resep.total_biaya
                                )}</p>
                            </div>
                        `
                            : `
                            <p style="margin: 10px 0;"><strong>Biaya Pemeriksaan:</strong> ${this.formatRupiah(
                              rm.biaya
                            )}</p>
                        `
                        }
                    </div>
                `;
      });

      document.getElementById("riwayatPemeriksaanList").innerHTML = html;
    }

    document.getElementById("detailRekamMedis").style.display = "block";
    document
      .getElementById("detailRekamMedis")
      .scrollIntoView({ behavior: "smooth" });
  }

  initLaporanDate() {
    const today = new Date().toISOString().split("T")[0];
    const dateInput = document.getElementById("laporanTanggal");
    if (dateInput) {
      dateInput.value = today;
    }
  }

  async tampilkanLaporan() {
    const tanggal = document.getElementById("laporanTanggal").value;
    if (!tanggal) {
      this.showAlert("danger", "Pilih tanggal terlebih dahulu!");
      return;
    }

    const pembayaran = await this.db.getPembayaranByDate(tanggal);
    // Note: antrian might not be fully accurate if we only rely on today's queue in db.get().
    // But for now we will try to filter from what we have or just show payment count.
    // Ideally we should fetch antrian by date too, but let's stick to payment report for now which is more critical.

    const totalPendapatan = pembayaran.reduce(
      (sum, p) => sum + p.total_biaya,
      0
    );
    const totalPemeriksaan = pembayaran.reduce(
      (sum, p) => sum + p.biaya_pemeriksaan,
      0
    );
    const totalObat = pembayaran.reduce((sum, p) => sum + p.biaya_obat, 0);

    let html = `
            <div class="form-card">
                <h3>Laporan Tanggal ${tanggal}</h3>
                <div class="laporan-summary">
                    <div class="laporan-card">
                        <h4>Total Transaksi</h4>
                        <p>${pembayaran.length}</p>
                    </div>
                    <div class="laporan-card">
                        <h4>Pendapatan Pemeriksaan</h4>
                        <p>${this.formatRupiah(totalPemeriksaan)}</p>
                    </div>
                    <div class="laporan-card">
                        <h4>Pendapatan Obat</h4>
                        <p>${this.formatRupiah(totalObat)}</p>
                    </div>
                    <div class="laporan-card">
                        <h4>Total Pendapatan</h4>
                        <p>${this.formatRupiah(totalPendapatan)}</p>
                    </div>
                </div>
                
                <h3>Detail Transaksi</h3>
                <table>
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Pasien</th>
                            <th>Pemeriksaan</th>
                            <th>Obat</th>
                            <th>Total</th>
                            <th>Metode</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                          pembayaran.length === 0
                            ? '<tr><td colspan="6" style="text-align:center;">Tidak ada data transaksi</td></tr>'
                            : await Promise.all(
                                pembayaran.map(async (p, i) => {
                                  const pasien = await this.db.getPasienById(
                                    p.pasien_id
                                  );
                                  return `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td>${pasien ? pasien.nama : "Unknown"}</td>
                                    <td>${this.formatRupiah(
                                      p.biaya_pemeriksaan
                                    )}</td>
                                    <td>${this.formatRupiah(p.biaya_obat)}</td>
                                    <td><strong>${this.formatRupiah(
                                      p.total_biaya
                                    )}</strong></td>
                                    <td><span class="badge badge-info">${
                                      p.metode_pembayaran
                                    }</span></td>
                                </tr>
                            `;
                                })
                              ).then((rows) => rows.join(""))
                        }
                    </tbody>
                </table>
            </div>
        `;

    document.getElementById("laporanContent").innerHTML = html;
  }

  formatRupiah(angka) {
    if (angka === undefined || angka === null) return "Rp 0";
    return "Rp " + angka.toLocaleString("id-ID");
  }

  clearForm(fieldIds) {
    fieldIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    });
  }

  showAlert(type, message) {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = "fixed";
    alertDiv.style.top = "20px";
    alertDiv.style.right = "20px";
    alertDiv.style.zIndex = "9999";
    alertDiv.style.minWidth = "300px";
    alertDiv.style.maxWidth = "500px";

    document.body.appendChild(alertDiv);

    setTimeout(() => {
      alertDiv.remove();
    }, 3000);
  }
}

// Initialize App
const app = new KlinikApp();
