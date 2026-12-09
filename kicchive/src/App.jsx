import { useState, useEffect } from 'react';
import './App.css';

const DATA_AWAL_SKRIPSI = [
  {
    id: 1,
    judul: 'Pengembangan Media Pembelajaran Interaktif Berbasis Web di Fakultas Ilmu Pendidikan',
    penulis: 'Ahmad Fauzi',
    nim: '2101024001',
    tahun: '2025',
    prodi: 'Teknologi Pendidikan',
    abstrak:
      'Penelitian ini bertujuan menghasilkan media pembelajaran interaktif berbasis web yang layak dan efektif digunakan dalam perkuliahan mahasiswa Fakultas Ilmu Pendidikan.',
    namaFile: 'skripsi_ahmad_fauzi.pdf',
  },
  {
    id: 2,
    judul: 'Efektivitas Layanan Konseling Kelompok untuk Meningkatkan Kepercayaan Diri Mahasiswa',
    penulis: 'Siti Nurhaliza',
    nim: '2101014015',
    tahun: '2026',
    prodi: 'Bimbingan dan Konseling',
    abstrak:
      'Penelitian eksperimen ini mengkaji pengaruh layanan konseling kelompok terhadap peningkatan efikasi dan kepercayaan diri mahasiswa baru.',
    namaFile: 'skripsi_siti_nurhaliza.pdf',
  },
];

export default function App() {
  // Identitas Perpustakaan
  const [profil, setProfil] = useState(() => {
    const saved = localStorage.getItem('profil_kicchive');
    return saved
      ? JSON.parse(saved)
      : {
          nama: 'Perpustakaan Digital Kicchive',
          logo: '🏛️',
          email: 'perpustakaan.kicchive@kampus.ac.id',
          alamat: 'Gedung FIP Lt. 1, Kampus Utama',
        };
  });

  // Data Skripsi Lokal
  const [daftarSkripsi, setDaftarSkripsi] = useState(() => {
    const saved = localStorage.getItem('data_skripsi_kicchive');
    return saved ? JSON.parse(saved) : DATA_AWAL_SKRIPSI;
  });

  // Data Buku dari Open Library API
  const [daftarBuku, setDaftarBuku] = useState([]);
  const [loadingBuku, setLoadingBuku] = useState(false);
  const [kategoriApi, setKategoriApi] = useState('education');

  // Login Admin
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('is_admin_perpus') === 'true';
  });

  // Navigasi Tab & Modal
  const [tabAktif, setTabAktif] = useState('buku'); // 'buku' | 'skripsi'
  const [modalAktif, setModalAktif] = useState(null); // 'login' | 'upload' | 'profil' | 'detail'
  const [itemTerpilih, setItemTerpilih] = useState(null);
  const [cari, setCari] = useState('');
  const [filterProdi, setFilterProdi] = useState('Semua');

  // Form States
  const [loginInput, setLoginInput] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [formProfil, setFormProfil] = useState(profil);
  const [formSkripsi, setFormSkripsi] = useState({
    judul: '',
    penulis: '',
    nim: '',
    tahun: '2026',
    prodi: 'Teknologi Pendidikan',
    abstrak: '',
    namaFile: '',
  });

  useEffect(() => {
    localStorage.setItem('profil_kicchive', JSON.stringify(profil));
  }, [profil]);

  useEffect(() => {
    localStorage.setItem('data_skripsi_kicchive', JSON.stringify(daftarSkripsi));
  }, [daftarSkripsi]);

  useEffect(() => {
    localStorage.setItem('is_admin_perpus', String(isAdmin));
  }, [isAdmin]);

  // Ambil data buku gratis dari Open Library API
  useEffect(() => {
    let aktif = true;
    const kataKunci = cari.trim() !== '' ? cari.trim() : kategoriApi;

    const timer = setTimeout(async () => {
      setLoadingBuku(true);
      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(kataKunci)}&limit=12`
        );
        const data = await res.json();
        if (!aktif) return;

        const hasilBuku = (data.docs || []).map((b, idx) => ({
          id: b.key || idx,
          judul: b.title || 'Tanpa Judul',
          penulis: b.author_name ? b.author_name.slice(0, 2).join(', ') : 'Penulis Tidak Diketahui',
          tahun: b.first_publish_year || '-',
          kategori: b.subject ? b.subject[0] : 'Koleksi Umum',
          coverUrl: b.cover_i
            ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`
            : null,
          bahasa: b.language ? b.language[0].toUpperCase() : 'EN',
          infoLengkap: `Penerbit: ${b.publisher ? b.publisher[0] : 'Open Library Archive'} • Edisi: ${
            b.edition_count || 1
          } versi terbitan.`,
          linkBaca: b.key ? `https://openlibrary.org${b.key}` : 'https://openlibrary.org',
        }));

        setDaftarBuku(hasilBuku);
      } catch {
        if (aktif) setDaftarBuku([]);
      } finally {
        if (aktif) setLoadingBuku(false);
      }
    }, 450);

    return () => {
      aktif = false;
      clearTimeout(timer);
    };
  }, [cari, kategoriApi]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginInput.username === 'admin' && loginInput.password === 'fip2026') {
      setIsAdmin(true);
      setLoginError('');
      setLoginInput({ username: '', password: '' });
      setModalAktif(null);
    } else {
      setLoginError('Username atau password salah!');
    }
  };

  const handleTambahSkripsi = (e) => {
    e.preventDefault();
    const baru = {
      id: Date.now(),
      ...formSkripsi,
      namaFile: formSkripsi.namaFile || 'naskah_skripsi.pdf',
    };
    setDaftarSkripsi([baru, ...daftarSkripsi]);
    setFormSkripsi({
      judul: '',
      penulis: '',
      nim: '',
      tahun: '2026',
      prodi: 'Teknologi Pendidikan',
      abstrak: '',
      namaFile: '',
    });
    setTabAktif('skripsi');
    setModalAktif(null);
  };

  const handleSimpanProfil = (e) => {
    e.preventDefault();
    setProfil(formProfil);
    setModalAktif(null);
  };

  const handleLogoFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormProfil({ ...formProfil, logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleHapusSkripsi = (id) => {
    setDaftarSkripsi(daftarSkripsi.filter((item) => item.id !== id));
  };

  const daftarProdi = ['Semua', ...new Set(daftarSkripsi.map((s) => s.prodi))];

  const skripsiFilter = daftarSkripsi.filter((s) => {
    const cocokKata =
      s.judul.toLowerCase().includes(cari.toLowerCase()) ||
      s.penulis.toLowerCase().includes(cari.toLowerCase());
    const cocokProdi = filterProdi === 'Semua' || s.prodi === filterProdi;
    return cocokKata && cocokProdi;
  });

  const isImageLogo = profil.logo.startsWith('data:image') || profil.logo.startsWith('http');

  return (
    <div>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="brand">
            <div className="brand-icon">
              {isImageLogo ? <img src={profil.logo} alt="Logo" /> : profil.logo}
            </div>
            <div className="brand-info">
              <h1>{profil.nama}</h1>
              <p>
                {profil.email} • {profil.alamat}
              </p>
            </div>
          </div>

          <div className="nav-actions">
            {isAdmin ? (
              <button type="button" className="btn btn-outline" onClick={() => setIsAdmin(false)}>
                Keluar (Admin)
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setLoginError('');
                  setModalAktif('login');
                }}
              >
                🔐 Login Pustakawan
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* HERO & SEARCH */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">Perpustakaan Digital & Repositori</span>
          <h2>Temukan Buku & Referensi Akademik</h2>
          <p>
            Jelajahi ribuan koleksi buku digital internasional maupun skripsi mahasiswa FIP dalam satu tempat.
          </p>

          <div className="search-box">
            <input
              type="text"
              placeholder={
                tabAktif === 'buku'
                  ? 'Cari judul buku, penulis, atau topik (misal: psychology, pendidikan)...'
                  : 'Cari judul skripsi atau nama mahasiswa...'
              }
              value={cari}
              onChange={(e) => setCari(e.target.value)}
            />
            {tabAktif === 'buku' ? (
              <select value={kategoriApi} onChange={(e) => setKategoriApi(e.target.value)}>
                <option value="education">Kategori: Pendidikan</option>
                <option value="psychology">Kategori: Psikologi</option>
                <option value="technology">Kategori: Teknologi</option>
                <option value="indonesia">Kategori: Indonesia</option>
                <option value="literature">Kategori: Sastra</option>
              </select>
            ) : (
              <select value={filterProdi} onChange={(e) => setFilterProdi(e.target.value)}>
                {daftarProdi.map((prodi) => (
                  <option key={prodi} value={prodi}>
                    {prodi === 'Semua' ? 'Semua Prodi' : prodi}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="main-container">
        {/* PANEL ADMIN */}
        {isAdmin && (
          <div className="admin-bar">
            <div className="admin-status">
              <span className="dot-online" />
              <span>Mode Pustakawan Aktif</span>
            </div>
            <div className="admin-buttons">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setFormProfil(profil);
                  setModalAktif('profil');
                }}
              >
                ⚙️ Ubah Logo & Email
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalAktif('upload')}
              >
                + Unggah Skripsi
              </button>
            </div>
          </div>
        )}

        {/* TAB PILIHAN: KATALOG BUKU vs SKRIPSI FIP */}
        <div className="tabs-bar">
          <button
            type="button"
            className={`tab-btn ${tabAktif === 'buku' ? 'active' : ''}`}
            onClick={() => setTabAktif('buku')}
          >
            📚 Katalog Buku Digital ({daftarBuku.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tabAktif === 'skripsi' ? 'active' : ''}`}
            onClick={() => setTabAktif('skripsi')}
          >
            🎓 Repositori Skripsi FIP ({skripsiFilter.length})
          </button>
        </div>

        {/* KONTEN TAB 1: KATALOG BUKU DARI API */}
        {tabAktif === 'buku' && (
          <>
            <div className="toolbar-row">
              <h3>Koleksi Buku Perpustakaan</h3>
              <span className="count-pill">Sumber: Open Library API</span>
            </div>

            {loadingBuku ? (
              <div className="empty-state">
                <p>⏳ Sedang memuat rak buku dari perpustakaan digital...</p>
              </div>
            ) : daftarBuku.length === 0 ? (
              <div className="empty-state">
                <p>Buku tidak ditemukan. Coba ketik kata kunci lain di kolom pencarian.</p>
              </div>
            ) : (
              <div className="grid-cards">
                {daftarBuku.map((buku) => (
                  <article key={buku.id} className="card">
                    <div className="book-card-layout">
                      {buku.coverUrl ? (
                        <img src={buku.coverUrl} alt={buku.judul} className="book-cover" />
                      ) : (
                        <div className="book-cover-placeholder">📖</div>
                      )}
                      <div>
                        <div className="card-top" style={{ marginBottom: '6px' }}>
                          <span className="badge-prodi">{buku.bahasa}</span>
                          <span className="badge-year">{buku.tahun}</span>
                        </div>
                        <h4 className="card-title">{buku.judul}</h4>
                        <p className="card-author" style={{ marginBottom: 0 }}>
                          {buku.penulis}
                        </p>
                      </div>
                    </div>

                    <div className="card-footer">
                      <span className="file-tag">{buku.kategori}</span>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          setItemTerpilih({ tipe: 'buku', data: buku });
                          setModalAktif('detail');
                        }}
                      >
                        Detail Buku
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* KONTEN TAB 2: REPOSITORI SKRIPSI FIP */}
        {tabAktif === 'skripsi' && (
          <>
            <div className="toolbar-row">
              <h3>Koleksi Skripsi Mahasiswa</h3>
              <span className="count-pill">{skripsiFilter.length} Dokumen</span>
            </div>

            {skripsiFilter.length === 0 ? (
              <div className="empty-state">
                <p>Belum ada skripsi yang cocok dengan pencarian.</p>
              </div>
            ) : (
              <div className="grid-cards">
                {skripsiFilter.map((skripsi) => (
                  <article key={skripsi.id} className="card">
                    <div>
                      <div className="card-top">
                        <span className="badge-prodi">{skripsi.prodi}</span>
                        <span className="badge-year">{skripsi.tahun}</span>
                      </div>
                      <h4 className="card-title">{skripsi.judul}</h4>
                      <p className="card-author">
                        Oleh <strong>{skripsi.penulis}</strong>
                        {skripsi.nim ? ` (${skripsi.nim})` : ''}
                      </p>
                      <p className="card-excerpt">{skripsi.abstrak}</p>
                    </div>

                    <div className="card-footer">
                      <span className="file-tag">📄 {skripsi.namaFile}</span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => {
                            setItemTerpilih({ tipe: 'skripsi', data: skripsi });
                            setModalAktif('detail');
                          }}
                        >
                          Detail
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="btn btn-danger-soft"
                            onClick={() => handleHapusSkripsi(skripsi.id)}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <strong>{profil.nama}</strong> • {profil.email} • {profil.alamat}
      </footer>

      {/* MODAL LOGIN */}
      {modalAktif === 'login' && (
        <div className="modal-backdrop" onClick={() => setModalAktif(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Login Pustakawan</h3>
              <button type="button" className="close-btn" onClick={() => setModalAktif(null)}>
                ✕
              </button>
            </div>
            <div className="hint-box">
              Akun Demo: Username <strong>admin</strong> • Password <strong>fip2026</strong>
            </div>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={loginInput.username}
                  onChange={(e) => setLoginInput({ ...loginInput, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={loginInput.password}
                  onChange={(e) => setLoginInput({ ...loginInput, password: e.target.value })}
                />
              </div>
              {loginError && <p className="error-text">{loginError}</p>}
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Masuk ke Dashboard
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UNGGAH SKRIPSI */}
      {modalAktif === 'upload' && (
        <div className="modal-backdrop" onClick={() => setModalAktif(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Unggah Skripsi Baru</h3>
              <button type="button" className="close-btn" onClick={() => setModalAktif(null)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleTambahSkripsi}>
              <div className="form-group">
                <label>Judul Skripsi *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formSkripsi.judul}
                  onChange={(e) => setFormSkripsi({ ...formSkripsi, judul: e.target.value })}
                />
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Nama Mahasiswa *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formSkripsi.penulis}
                    onChange={(e) => setFormSkripsi({ ...formSkripsi, penulis: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>NIM</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formSkripsi.nim}
                    onChange={(e) => setFormSkripsi({ ...formSkripsi, nim: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Program Studi</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formSkripsi.prodi}
                    onChange={(e) => setFormSkripsi({ ...formSkripsi, prodi: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Tahun Lulus</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formSkripsi.tahun}
                    onChange={(e) => setFormSkripsi({ ...formSkripsi, tahun: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Abstrak Singkat</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formSkripsi.abstrak}
                  onChange={(e) => setFormSkripsi({ ...formSkripsi, abstrak: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>File Naskah (PDF)</label>
                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    setFormSkripsi({
                      ...formSkripsi,
                      namaFile: e.target.files[0] ? e.target.files[0].name : '',
                    })
                  }
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Simpan & Publikasikan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UBAH LOGO & EMAIL */}
      {modalAktif === 'profil' && (
        <div className="modal-backdrop" onClick={() => setModalAktif(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Pengaturan Identitas Perpustakaan</h3>
              <button type="button" className="close-btn" onClick={() => setModalAktif(null)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSimpanProfil}>
              <div className="form-group">
                <label>Upload Gambar Logo (.png/.jpg)</label>
                <input type="file" className="form-control" accept="image/*" onChange={handleLogoFile} />
              </div>
              <div className="form-group">
                <label>Atau Gunakan Emoji / URL Logo</label>
                <input
                  type="text"
                  className="form-control"
                  value={formProfil.logo}
                  onChange={(e) => setFormProfil({ ...formProfil, logo: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Nama Perpustakaan</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formProfil.nama}
                  onChange={(e) => setFormProfil({ ...formProfil, nama: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Alamat Email Resmi</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={formProfil.email}
                  onChange={(e) => setFormProfil({ ...formProfil, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Alamat Lokasi</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formProfil.alamat}
                  onChange={(e) => setFormProfil({ ...formProfil, alamat: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL (BUKU & SKRIPSI) */}
      {modalAktif === 'detail' && itemTerpilih && (
        <div className="modal-backdrop" onClick={() => setModalAktif(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="badge-prodi">
                {itemTerpilih.tipe === 'buku' ? 'Koleksi Buku Digital' : itemTerpilih.data.prodi}
              </span>
              <button type="button" className="close-btn" onClick={() => setModalAktif(null)}>
                ✕
              </button>
            </div>

            {itemTerpilih.tipe === 'buku' ? (
              <div>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  {itemTerpilih.data.coverUrl && (
                    <img
                      src={itemTerpilih.data.coverUrl}
                      alt={itemTerpilih.data.judul}
                      style={{ width: '90px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                  )}
                  <div>
                    <h3 style={{ fontSize: '18px', marginBottom: '6px' }}>
                      {itemTerpilih.data.judul}
                    </h3>
                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                      Penulis: <strong>{itemTerpilih.data.penulis}</strong>
                    </p>
                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                      Tahun Terbit: {itemTerpilih.data.tahun}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: '#334155',
                    marginBottom: '16px',
                  }}
                >
                  {itemTerpilih.data.infoLengkap}
                </div>
                <a
                  href={itemTerpilih.data.linkBaca}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ width: '100%', textDecoration: 'none' }}
                >
                  Buka & Baca di Open Library ↗
                </a>
              </div>
            ) : (
              <div>
                <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{itemTerpilih.data.judul}</h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
                  Penulis: <strong>{itemTerpilih.data.penulis}</strong>{' '}
                  {itemTerpilih.data.nim && `• NIM ${itemTerpilih.data.nim}`} • Tahun{' '}
                  {itemTerpilih.data.tahun}
                </p>
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '14px',
                    borderRadius: '10px',
                    marginBottom: '16px',
                  }}
                >
                  <strong style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                    Abstrak:
                  </strong>
                  <p style={{ fontSize: '13px', color: '#334155' }}>{itemTerpilih.data.abstrak}</p>
                </div>
                <p style={{ fontSize: '13px', color: '#2563eb', fontWeight: '600' }}>
                  📎 File Lampiran: {itemTerpilih.data.namaFile}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}