
const API_URL = "https://script.google.com/macros/s/AKfycbxwMuEGJxGuNItvZGo5ShhtRFKjd3-xly1KHGp4W-9Z4u12832Huv3XaiXhWJ-nschdQg/exec";

(function () {
  function galat(teks) {
    const e = new Error(teks);
    e.jelas = true;
    return e;
  }

  function badanPermintaan(nama, a) {
    if (nama === "apiHmti") return { token: a[0], aksi: a[1], args: a[2] };
    if (nama === "masukHmti") return { aksi: "masuk", args: a };
    if (nama === "cekSesiHmti") return { aksi: "cekSesi", token: a[0] };
    if (nama === "keluarHmti") return { aksi: "keluar", token: a[0] };
    return null;
  }

  function kirim(nama, a) {
    const badan = badanPermintaan(nama, a);
    if (!badan) return Promise.reject(galat("Fungsi tidak dikenal: " + nama));
    if (API_URL.indexOf("GANTI_") === 0) {
      return Promise.reject(galat("API_URL di file api.js belum diisi."));
    }
    // text/plain menghindari permintaan pendahuluan (preflight) yang tidak didukung Apps Script
    return fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(badan)
        }).then(function (r) { return r.text(); }).then(function (t) {       try { return JSON.parse(t); }       catch (e) { throw galat("Server mengirim jawaban yang tidak valid. Cek izin deployment atau kesalahan di Code.gs."); }     });
  }

  function buat(ok, gagal) {
    return new Proxy({}, {
      get: function (_, nama) {
        if (typeof nama !== "string") return undefined;
        if (nama === "withSuccessHandler") return function (f) { return buat(f, gagal); };
        if (nama === "withFailureHandler") return function (f) { return buat(ok, f); };
        return function () {
          const argumen = Array.prototype.slice.call(arguments);
          kirim(nama, argumen).then(function (r) {
            if (r && r.ok) {
              if (ok) ok(r.data);
            } else if (gagal) {
              gagal({ message: (r && r.error) || "Terjadi kesalahan di server." });
            } else {
              console.error(r && r.error);
            }
          }, function (e) {
            const pesan = e && e.jelas ? e.message : "Tidak dapat terhubung ke server. Periksa koneksi internet.";
            if (gagal) gagal({ message: pesan }); else console.error(pesan);
          });
        };
      }
    });
  }

  window.google = { script: { run: buat(null, null) } };
})();
