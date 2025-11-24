// =====================================================
// SUPABASE CONFIGURATION
// =====================================================

const SUPABASE_URL = "https://lcasjnfqikrukbefkufi.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjYXNqbmZxaWtydWtiZWZrdWZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwMDA1MzAsImV4cCI6MjA3OTU3NjUzMH0.bf0DJY4b7zdrsD_TlxXNBuwNroJYVLY9Xg4qw96xJNY";

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =====================================================
// SUPABASE DATABASE CLASS
// =====================================================

class SupabaseDatabase {
  constructor() {
    this.supabase = supabase;
    this.currentUser = null;
  }

  // =====================================================
  // AUTHENTICATION
  // =====================================================

  async signUp(email, password, userData) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (error) throw error;

      // Create user profile
      if (data.user) {
        const { error: profileError } = await this.supabase
          .from("user_profiles")
          .insert([
            {
              id: data.user.id,
              username: userData.username,
              role: userData.role,
              name: userData.name,
              specialization: userData.specialization || null,
            },
          ]);

        if (profileError) throw profileError;
      }

      return { data, error: null };
    } catch (error) {
      console.error("Signup error:", error);
      return { data: null, error };
    }
  }

  async signIn(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;

      // Get user profile
      if (data.user) {
        const { data: profile, error: profileError } = await this.supabase
          .from("user_profiles")
          .select("*")
          .eq("id", data.user.id)
          .single();

        if (profileError) throw profileError;

        this.currentUser = { ...data.user, profile };
        return { data: this.currentUser, error: null };
      }

      return { data, error: null };
    } catch (error) {
      console.error("Login error:", error);
      return { data: null, error };
    }
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    this.currentUser = null;
    return { error };
  }

  async getCurrentUser() {
    const {
      data: { user },
    } = await this.supabase.auth.getUser();

    if (user) {
      const { data: profile } = await this.supabase
        .from("user_profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      this.currentUser = { ...user, profile };
      return this.currentUser;
    }

    return null;
  }

  // =====================================================
  // LEGACY METHOD FOR COMPATIBILITY
  // =====================================================

  async getUser(username, password, role) {
    // This method is kept for backward compatibility
    // In production, use email-based authentication
    // For demo: username@klinik.com format
    const email = `${username}@klinik.com`;

    const result = await this.signIn(email, password);

    if (result.data && result.data.profile.role === role) {
      return result.data.profile;
    }

    return null;
  }

  // =====================================================
  // PASIEN (PATIENTS)
  // =====================================================

  async addPasien(data) {
    const { data: pasien, error } = await this.supabase
      .from("pasien")
      .insert([
        {
          nik: data.nik,
          nama: data.nama,
          tanggal_lahir: data.tanggalLahir,
          jenis_kelamin: data.jenisKelamin,
          telepon: data.telepon,
          alamat: data.alamat,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding pasien:", error);
      throw error;
    }

    return pasien;
  }

  async searchPasien(keyword) {
    const { data, error } = await this.supabase
      .from("pasien")
      .select("*")
      .or(`nik.ilike.%${keyword}%,nama.ilike.%${keyword}%`);

    if (error) {
      console.error("Error searching pasien:", error);
      return [];
    }

    return data || [];
  }

  async getPasienById(id) {
    const { data, error } = await this.supabase
      .from("pasien")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error getting pasien:", error);
      return null;
    }

    return data;
  }

  async getAllPasien() {
    const { data, error } = await this.supabase
      .from("pasien")
      .select("*")
      .order("tanggal_daftar", { ascending: false });

    if (error) {
      console.error("Error getting all pasien:", error);
      return [];
    }

    return data || [];
  }

  // =====================================================
  // ANTRIAN (QUEUE)
  // =====================================================

  async addAntrian(pasienId, keluhan, layanan) {
    const today = new Date().toISOString().split("T")[0];

    // Get current queue number for today and service type
    const { data: existingQueue } = await this.supabase
      .from("antrian")
      .select("nomor_antrian")
      .eq("tanggal", today)
      .eq("layanan", layanan)
      .order("nomor_antrian", { ascending: false })
      .limit(1);

    const nomorAntrian =
      existingQueue && existingQueue.length > 0
        ? existingQueue[0].nomor_antrian + 1
        : 1;

    const { data, error } = await this.supabase
      .from("antrian")
      .insert([
        {
          nomor_antrian: nomorAntrian,
          pasien_id: pasienId,
          keluhan: keluhan,
          layanan: layanan,
          tanggal: today,
          status: "menunggu",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding antrian:", error);
      throw error;
    }

    return data;
  }

  async getAntrianToday() {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await this.supabase
      .from("antrian")
      .select("*")
      .eq("tanggal", today)
      .order("nomor_antrian", { ascending: true });

    if (error) {
      console.error("Error getting antrian:", error);
      return [];
    }

    return data || [];
  }

  async getAntrianByStatus(status) {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await this.supabase
      .from("antrian")
      .select("*")
      .eq("tanggal", today)
      .eq("status", status)
      .order("nomor_antrian", { ascending: true });

    if (error) {
      console.error("Error getting antrian by status:", error);
      return [];
    }

    return data || [];
  }

  async updateAntrianStatus(id, status) {
    const { data, error } = await this.supabase
      .from("antrian")
      .update({ status: status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating antrian status:", error);
      return null;
    }

    return data;
  }

  // =====================================================
  // PEMERIKSAAN (MEDICAL RECORDS)
  // =====================================================

  async addPemeriksaan(data) {
    const { data: pemeriksaan, error } = await this.supabase
      .from("pemeriksaan")
      .insert([
        {
          antrian_id: data.antrianId,
          pasien_id: data.pasienId,
          dokter_id: data.dokterId,
          tekanan_darah: data.tekananDarah,
          suhu_tubuh: data.suhuTubuh,
          berat_badan: data.beratBadan,
          tinggi_badan: data.tinggiBadan,
          diagnosis: data.diagnosis,
          catatan: data.catatan,
          biaya: data.biaya,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding pemeriksaan:", error);
      throw error;
    }

    return pemeriksaan;
  }

  async getPemeriksaanByPasien(pasienId, dokterId = null) {
    let query = this.supabase
      .from("pemeriksaan")
      .select("*")
      .eq("pasien_id", pasienId)
      .order("tanggal", { ascending: false });

    // Filter by doctor if specified (for scoped access)
    if (dokterId) {
      query = query.eq("dokter_id", dokterId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error getting pemeriksaan:", error);
      return [];
    }

    return data || [];
  }

  // =====================================================
  // RESEP (PRESCRIPTIONS)
  // =====================================================

  async addResep(data) {
    const { data: resep, error } = await this.supabase
      .from("resep")
      .insert([
        {
          pemeriksaan_id: data.pemeriksaanId,
          pasien_id: data.pasienId,
          obat_list: data.obatList,
          total_biaya: data.totalBiaya,
          status: "menunggu",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding resep:", error);
      throw error;
    }

    return resep;
  }

  async getResepByStatus(status) {
    const { data, error } = await this.supabase
      .from("resep")
      .select("*")
      .eq("status", status)
      .order("tanggal", { ascending: false });

    if (error) {
      console.error("Error getting resep:", error);
      return [];
    }

    return data || [];
  }

  async updateResepStatus(id, status) {
    const { data, error } = await this.supabase
      .from("resep")
      .update({ status: status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating resep status:", error);
      return null;
    }

    return data;
  }

  async getResepByPemeriksaanId(pemeriksaanId) {
    const { data, error } = await this.supabase
      .from("resep")
      .select("*")
      .eq("pemeriksaan_id", pemeriksaanId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Error getting resep:", error);
    }

    return data;
  }

  // =====================================================
  // STOK OBAT (MEDICINE INVENTORY)
  // =====================================================

  async getAllStokObat() {
    const { data, error } = await this.supabase
      .from("stok_obat")
      .select("*")
      .order("nama", { ascending: true });

    if (error) {
      console.error("Error getting stok obat:", error);
      return [];
    }

    return data || [];
  }

  async addStokObat(data) {
    const { data: obat, error } = await this.supabase
      .from("stok_obat")
      .insert([
        {
          nama: data.nama,
          stok: data.stok,
          satuan: data.satuan,
          harga: data.harga,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding stok obat:", error);
      throw error;
    }

    return obat;
  }

  async updateStokObat(id, jumlah) {
    // Get current stock
    const { data: currentObat } = await this.supabase
      .from("stok_obat")
      .select("stok")
      .eq("id", id)
      .single();

    if (!currentObat) return null;

    const newStok = currentObat.stok + jumlah;

    const { data, error } = await this.supabase
      .from("stok_obat")
      .update({ stok: newStok })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating stok obat:", error);
      return null;
    }

    return data;
  }

  async getObatByName(nama) {
    const { data, error } = await this.supabase
      .from("stok_obat")
      .select("*")
      .ilike("nama", nama)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error getting obat by name:", error);
    }

    return data;
  }

  // =====================================================
  // PEMBAYARAN (PAYMENTS)
  // =====================================================

  async addPembayaran(data) {
    const { data: pembayaran, error } = await this.supabase
      .from("pembayaran")
      .insert([
        {
          pasien_id: data.pasienId,
          antrian_id: data.antrianId,
          pemeriksaan_id: data.pemeriksaanId,
          resep_id: data.resepId,
          biaya_pemeriksaan: data.biayaPemeriksaan,
          biaya_obat: data.biayaObat,
          total_biaya: data.totalBiaya,
          metode_pembayaran: data.metodePembayaran,
          status: "lunas",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding pembayaran:", error);
      throw error;
    }

    return pembayaran;
  }

  async getPembayaranToday() {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await this.supabase
      .from("pembayaran")
      .select("*")
      .gte("tanggal", `${today}T00:00:00`)
      .lte("tanggal", `${today}T23:59:59`)
      .order("tanggal", { ascending: false });

    if (error) {
      console.error("Error getting pembayaran today:", error);
      return [];
    }

    return data || [];
  }

  async getPembayaranByDate(date) {
    // Create start and end date objects in local time
    const startDate = new Date(`${date}T00:00:00`);
    const endDate = new Date(`${date}T23:59:59`);

    // Convert to UTC ISO strings for Supabase query
    const startISO = startDate.toISOString();
    const endISO = endDate.toISOString();

    const { data, error } = await this.supabase
      .from("pembayaran")
      .select("*")
      .gte("tanggal", startISO)
      .lte("tanggal", endISO)
      .order("tanggal", { ascending: false });

    if (error) {
      console.error("Error getting pembayaran by date:", error);
      return [];
    }

    return data || [];
  }

  // =====================================================
  // HELPER METHOD TO GET ALL DATA (for compatibility)
  // =====================================================

  async get() {
    // This method provides backward compatibility with LocalStorage structure
    const [pasien, antrian, pemeriksaan, resep, stokObat, pembayaran] =
      await Promise.all([
        this.getAllPasien(),
        this.getAntrianToday(),
        this.supabase
          .from("pemeriksaan")
          .select("*")
          .then((r) => r.data || []),
        this.supabase
          .from("resep")
          .select("*")
          .then((r) => r.data || []),
        this.getAllStokObat(),
        this.getPembayaranToday(),
      ]);

    return {
      pasien,
      antrian,
      pemeriksaan,
      resep,
      stokObat,
      pembayaran,
    };
  }
}

// Export for use in main application
window.SupabaseDatabase = SupabaseDatabase;
