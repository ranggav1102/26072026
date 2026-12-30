
const daftarNama = ["saskia", "yulia", "andriani"];

let autoFollow = true;
let loveInterval = null;
let loadingInterval = null;
let rainInterval = null;

let loadingStarted = false;
let chatStarted = false;
let profileStarted = false;
let gameStarted = false;
let gameSedangBerjalan = false;

let ranggaScore = 0;
let saskiaScore = 0;
let streakSaskia = 0;

let jumlahKekalahanSaskia = 0;

let bukuSudahDibuka = false;
let halamanAktif = 0;
let sedangMembalikHalaman = false;
let prosesBuku = false;
let bukuPernahSampaiAkhir = false;

const pilihanGame = {
    batu: {
        emoji: "✊",
        mengalahkan: "gunting"
    },
    gunting: {
        emoji: "✌️",
        mengalahkan: "kertas"
    },
    kertas: {
        emoji: "✋",
        mengalahkan: "batu"
    }
};

const tunggu = ms => new Promise(resolve => setTimeout(resolve, ms));

/* VALIDASI NAMA */

function hampirSama(a, b) {
    a = a.toLowerCase().trim();
    b = b.toLowerCase().trim();

    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;

    let beda = 0;
    let i = 0;
    let j = 0;

    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            i++;
            j++;
        } else {
            beda++;

            if (beda > 1) return false;

            if (a.length > b.length) {
                i++;
            } else if (b.length > a.length) {
                j++;
            } else {
                i++;
                j++;
            }
        }
    }

    if (i < a.length || j < b.length) {
        beda++;
    }

    return beda <= 1;
}

function periksaNama() {
    if (loadingStarted || chatStarted || profileStarted) return;

    const inputNama = document.getElementById("nama");
    if (!inputNama) return;

    const nama = inputNama.value.trim().toLowerCase();

    if (!nama) {
        inputNama.focus();
        return;
    }

    const namaValid = daftarNama.some(item => {
        return nama === item || hampirSama(nama, item);
    });

    if (namaValid) {
        loadingStarted = true;
        mulaiLoading();
    } else {
        tampilkanError();
    }
}

const inputNama = document.getElementById("nama");

if (inputNama) {
    inputNama.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            periksaNama();
        }
    });
}

/* ERROR DAN HUJAN */

function tampilkanError() {
    const intro = document.getElementById("intro");
    const error = document.getElementById("error");

    if (intro) intro.style.display = "none";
    if (error) error.classList.add("show");

    mulaiHujan();
}

function mulaiHujan() {
    const container = document.getElementById("rainContainer");
    if (!container) return;

    container.classList.add("active");

    if (rainInterval) clearInterval(rainInterval);

    function buatHujan() {
        const drop = document.createElement("span");

        drop.className = "rain-drop";
        drop.style.left = Math.random() * 100 + "%";
        drop.style.height = (20 + Math.random() * 35) + "px";
        drop.style.opacity = 0.4 + Math.random() * 0.5;
        drop.style.animationDuration = (0.6 + Math.random() * 0.7) + "s";

        container.appendChild(drop);

        setTimeout(() => drop.remove(), 1600);
    }

    for (let i = 0; i < 35; i++) {
        setTimeout(buatHujan, i * 35);
    }

    rainInterval = setInterval(buatHujan, 45);
}

/* LOADING */

function mulaiLoading() {
    const loading = document.getElementById("loadingScreen");
    const intro = document.getElementById("intro");

    if (!loading || !intro) {
        loadingStarted = false;
        return;
    }

    intro.style.display = "none";
    loading.classList.add("show");

    let progress = 0;

    const percentage = document.getElementById("percentage");
    const progressFill = document.getElementById("progressFill");

    if (loadingInterval) clearInterval(loadingInterval);

    loadingInterval = setInterval(() => {
        progress++;

        if (percentage) percentage.textContent = progress + "%";
        if (progressFill) progressFill.style.width = progress + "%";

        if (progress >= 100) {
            clearInterval(loadingInterval);
            loadingInterval = null;

            setTimeout(() => {
                loading.classList.remove("show");
                mulaiChat();
            }, 500);
        }
    }, 35);
}

/* AUDIO */

const audioPertama = document.getElementById("harveyAudio");
const audioKedua = document.getElementById("secondAudio");

let laguKeduaAktif = false;

if (audioKedua) {
    audioKedua.loop = true;
}

function putarLagu() {
    const tombol = document.getElementById("playFallback");

    const audioAktif = laguKeduaAktif ? audioKedua : audioPertama;

    if (!audioAktif) return;

    const hasilPutar = audioAktif.play();

    if (!hasilPutar) return;

    hasilPutar.then(() => {
        if (tombol) tombol.classList.remove("show");
    }).catch(() => {
        if (tombol) tombol.classList.add("show");
    });
}

/* LAGU KEDUA OTOMATIS SETELAH HARVEY SELESAI */

if (audioPertama) {
    audioPertama.addEventListener("ended", function() {
        if (!audioKedua) {
            console.error("Elemen audio lagu kedua tidak ditemukan.");
            return;
        }

        laguKeduaAktif = true;
        audioKedua.currentTime = 0;
        audioKedua.loop = true;

        audioKedua.play()
            .then(() => {
                const tombol = document.getElementById("playFallback");

                if (tombol) tombol.classList.remove("show");
            })
            .catch(error => {
                console.log("Lagu kedua tidak dapat diputar:", error);

                const tombol = document.getElementById("playFallback");

                if (tombol) tombol.classList.add("show");
            });
    });
}

/* CHAT */

function mulaiChat() {
    if (chatStarted || profileStarted) return;

    const chatScreen = document.getElementById("chatScreen");
    const chatBody = document.getElementById("chatBody");

    if (!chatScreen || !chatBody) {
        console.error("Elemen chat tidak ditemukan.");
        return;
    }

    chatStarted = true;

    chatScreen.classList.add("show");
    chatBody.scrollTop = chatBody.scrollHeight;

    chatBody.addEventListener("scroll", () => {
        const jarakBawah =
            chatBody.scrollHeight -
            chatBody.scrollTop -
            chatBody.clientHeight;

        autoFollow = jarakBawah < 100;
    });

    putarLagu();
    mulaiLove();

    const pesan = [
        { id: "harveyMessage", waktu: 3000 },
        { id: "secondMessage", waktu: 5000 },
        { id: "thirdMessage", waktu: 8000 },
        { id: "fourthMessage", waktu: 12000 },
        { id: "fifthMessage", waktu: 17000 },
        { id: "sixthMessage", waktu: 19000 },
        { id: "seventhMessage", waktu: 22000 },
        { id: "eighthMessage", waktu: 25000 }
    ];

    const typing = document.getElementById("typingMessage");

    if (typing) typing.classList.add("show");

    pesan.forEach(item => {
        setTimeout(() => {
            if (profileStarted) return;

            if (typing) typing.classList.remove("show");

            const elemen = document.getElementById(item.id);
            if (!elemen) return;

            elemen.classList.add("show");

            const waktu = elemen.querySelector(".message-time");

            if (waktu) waktu.textContent = waktuSekarang();

            if (autoFollow) {
                chatBody.scrollTo({
                    top: chatBody.scrollHeight,
                    behavior: "smooth"
                });
            }

            if (item.id !== "eighthMessage") {
                setTimeout(() => {
                    if (profileStarted) return;

                    if (autoFollow && typing) {
                        typing.classList.add("show");

                        chatBody.scrollTo({
                            top: chatBody.scrollHeight,
                            behavior: "smooth"
                        });
                    }
                }, 650);
            }
        }, item.waktu);
    });

    setTimeout(() => {
        if (typing) typing.classList.remove("show");
    }, 26000);

    setTimeout(() => {
        tampilkanProfile();
    }, 31000);
}

function waktuSekarang() {
    const sekarang = new Date();

    return sekarang.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

/* LOVE TERBANG DI CHAT */

function mulaiLove() {
    const container = document.getElementById("loveContainer");
    if (!container) return;

    if (loveInterval) clearInterval(loveInterval);

    loveInterval = setInterval(() => {
        if (!chatStarted || profileStarted) return;

        const love = document.createElement("span");

        love.className = "floating-love";
        love.textContent = ["♡", "♥", "💗", "💕"][
            Math.floor(Math.random() * 4)
        ];

        love.style.left = Math.random() * 95 + "%";
        love.style.fontSize = (13 + Math.random() * 17) + "px";
        love.style.animationDuration = (4 + Math.random() * 4) + "s";

        container.appendChild(love);

        setTimeout(() => love.remove(), 8500);
    }, 350);
}

/* ANIMASI LOVE DAN JUDUL */

async function tampilkanProfile() {
    if (profileStarted) return;

    const loveContainer = document.getElementById("loveContainer");
    const overlay = document.getElementById("profileOverlay");
    const movingLove = document.getElementById("movingLove");
    const finalContent = document.getElementById("finalContent");
    const targetHeart = document.getElementById("titleHeart");
    const avatar = document.querySelector(".chat-avatar");
    const chatScreen = document.getElementById("chatScreen");

    if (
        !loveContainer ||
        !overlay ||
        !movingLove ||
        !finalContent ||
        !targetHeart ||
        !avatar ||
        !chatScreen
    ) {
        console.error("Elemen transisi profil tidak lengkap.");
        return;
    }

    profileStarted = true;

    if (loveInterval) {
        clearInterval(loveInterval);
        loveInterval = null;
    }

    chatStarted = false;

    loveContainer.innerHTML = "";

    const posisiAvatar = avatar.getBoundingClientRect();
    const awalX = posisiAvatar.left + posisiAvatar.width / 2;
    const awalY = posisiAvatar.top + posisiAvatar.height / 2;

    chatScreen.classList.remove("show");
    chatScreen.style.display = "none";

    overlay.classList.add("show");

    movingLove.style.transition = "none";
    movingLove.style.left = awalX + "px";
    movingLove.style.top = awalY + "px";
    movingLove.style.opacity = "1";

    movingLove.getBoundingClientRect();

    finalContent.style.transition = "none";
    finalContent.style.top = "50%";
    finalContent.style.transform = "translateY(-50%)";
    finalContent.classList.remove("title-names-show", "title-show");

    targetHeart.style.opacity = "0";

    await tunggu(100);

    const posisiHeart = targetHeart.getBoundingClientRect();
    const targetX = posisiHeart.left + posisiHeart.width / 2;
    const targetY = posisiHeart.top + posisiHeart.height / 2;

    movingLove.style.transition =
        "left 1.5s cubic-bezier(0.22, 1, 0.36, 1), top 1.5s cubic-bezier(0.22, 1, 0.36, 1)";

    movingLove.style.left = targetX + "px";
    movingLove.style.top = targetY + "px";

    await tunggu(1550);

    finalContent.classList.add("title-names-show", "title-show");
    targetHeart.style.opacity = "";

    await tunggu(450);

    movingLove.style.opacity = "0";

    await tunggu(450);

    const judulProfile = finalContent.querySelector(".couple-title");
    const game = document.getElementById("gamePage");
    const judulGame = document.querySelector(".game-couple-title");

    if (judulProfile && game && judulGame) {
        game.classList.add("show");
        game.style.visibility = "hidden";

        const posisiJudul = judulProfile.getBoundingClientRect();
        const posisiGame = judulGame.getBoundingClientRect();

        game.classList.remove("show");
        game.style.visibility = "";

        const selisih = posisiGame.top - posisiJudul.top;

        finalContent.style.transition =
            "transform 1.3s cubic-bezier(0.22, 1, 0.36, 1)";

        finalContent.style.transform =
            `translateY(calc(-50% + ${selisih}px))`;
    }

    await tunggu(1400);

    bukaHalamanGame();
}

/* PINDAH KE GAME */

function bukaHalamanGame() {
    const profile = document.getElementById("profileOverlay");
    const game = document.getElementById("gamePage");

    if (profile) profile.classList.remove("show");

    if (game) {
        game.classList.add("show");
        game.style.visibility = "";
    } else {
        console.error("Elemen gamePage tidak ditemukan.");
        return;
    }

    gameStarted = true;
    perbaruiScore();
}

/* MINI GAME BATU GUNTING KERTAS */

function mainGame(pilihanSaskia) {
    if (!gameStarted || gameSedangBerjalan) return;
    if (!pilihanGame[pilihanSaskia]) return;

    gameSedangBerjalan = true;

    const tombol = document.querySelectorAll(".choice-button");

    tombol.forEach(btn => {
        btn.disabled = true;
    });

    let peluangMenang;

    if (jumlahKekalahanSaskia === 0) {
        peluangMenang = 0.5;
    } else if (jumlahKekalahanSaskia === 1) {
        peluangMenang = 0.8;
    } else {
        peluangMenang = 1;
    }

    const pilihanRangga = tentukanPilihanRangga(
        pilihanSaskia,
        peluangMenang
    );

    const ranggaChoice = document.getElementById("ranggaChoice");
    const saskiaChoice = document.getElementById("saskiaChoice");

    const gameResult = document.getElementById("gameResult");
    const gameDescription = document.getElementById("gameDescription");

    if (!ranggaChoice || !saskiaChoice || !gameResult || !gameDescription) {
        gameSedangBerjalan = false;

        tombol.forEach(btn => {
            btn.disabled = false;
        });

        console.error("Elemen mini-game tidak lengkap.");
        return;
    }

    ranggaChoice.textContent = "✊";
    saskiaChoice.textContent = "✊";

    gameResult.textContent = "Bersiap...";
    gameDescription.textContent = "Rangga memilih...";

    setTimeout(() => {
        ranggaChoice.textContent = pilihanGame[pilihanRangga].emoji;
        saskiaChoice.textContent = pilihanGame[pilihanSaskia].emoji;

        ranggaChoice.classList.remove("reveal");
        saskiaChoice.classList.remove("reveal");

        void ranggaChoice.offsetWidth;

        ranggaChoice.classList.add("reveal");
        saskiaChoice.classList.add("reveal");

        jalankanHasil(pilihanRangga, pilihanSaskia);
    }, 650);
}

/* MENENTUKAN PILIHAN RANGGA */

function tentukanPilihanRangga(pilihanSaskia, peluangMenang) {
    const pilihanYangDikalahkanSaskia =
        pilihanGame[pilihanSaskia].mengalahkan;

    const pilihanYangMengalahkanSaskia = Object.keys(pilihanGame).find(
        pilihan => pilihanGame[pilihan].mengalahkan === pilihanSaskia
    );

    if (Math.random() < peluangMenang) {
        return pilihanYangDikalahkanSaskia;
    }

    return pilihanYangMengalahkanSaskia;
}

/* HASIL GAME */

async function jalankanHasil(rangga, saskia) {
    const hasil = tentukanPemenang(rangga, saskia);

    const gameResult = document.getElementById("gameResult");
    const gameDescription = document.getElementById("gameDescription");

    if (!gameResult || !gameDescription) {
        gameSedangBerjalan = false;

        document.querySelectorAll(".choice-button").forEach(btn => {
            btn.disabled = false;
        });

        console.error("Elemen hasil game tidak ditemukan.");
        return;
    }

    const pujianMenang = [
        "Waww jago banget sayangku 💗",
        "Ihh hebatnya cewekku 💗",
        "Hehehe, cewekku ini jago banget 💗",
        "Udah imut, jago juga 💗"
    ];

    const semangatKalah = [
        "Gapapa sayang, coba lagi yaa 💗",
        "Semangat sayang 💗",
        "Yahh, semangat ya manis 💗",
        "Gapapa cantik, aku bangga sama kamu 💗"
    ];

    const kataSeri = [
        "Hehehe seri sayang, coba lagi yaa 💗",
        "Wihh sengit nih ❤️‍🔥",
        "Ayo ulang sayang 💗"
    ];

    const ambilKata = daftar => {
        return daftar[Math.floor(Math.random() * daftar.length)];
    };

    if (hasil === "seri") {
        gameResult.textContent = "Seri! 🤍";
        gameDescription.textContent = ambilKata(kataSeri);

        await tunggu(650);

    } else if (hasil === "saskia") {
        saskiaScore++;
        streakSaskia++;

        gameResult.textContent = "Saskia menang! 💗";
        gameDescription.textContent = ambilKata(pujianMenang);

        await jalankanEfekPertarungan(rangga, saskia);

    } else {
        ranggaScore++;
        jumlahKekalahanSaskia++;

        streakSaskia = 0;

        gameResult.textContent = "Rangga menang! 🤍";
        gameDescription.textContent = ambilKata(semangatKalah);

        await jalankanEfekPertarungan(rangga, saskia);
    }

    perbaruiScore();

    if (streakSaskia >= 3) {
        gameResult.textContent = "Kamu berhasil! 💗";

        gameDescription.textContent =
            "Waww, cewekku menang 3 kali berturut-turut! Bangga banget sama kamu sayanggg! 💗";

        gameSedangBerjalan = true;

        document.querySelectorAll(".choice-button").forEach(btn => {
            btn.disabled = true;
        });

        await tunggu(1200);

        bukaHalamanBuku();
        return;
    }

    await tunggu(350);

    gameSedangBerjalan = false;

    document.querySelectorAll(".choice-button").forEach(btn => {
        btn.disabled = false;
    });
}

function tentukanPemenang(rangga, saskia) {
    if (rangga === saskia) return "seri";

    if (pilihanGame[saskia].mengalahkan === rangga) {
        return "saskia";
    }

    return "rangga";
}

/* UPDATE SCORE DAN STREAK */

function perbaruiScore() {
    const rangga = document.getElementById("ranggaScore");
    const saskia = document.getElementById("saskiaScore");
    const streak = document.getElementById("streakCount");

    if (rangga) rangga.textContent = ranggaScore;
    if (saskia) saskia.textContent = saskiaScore;
    if (streak) streak.textContent = streakSaskia + " / 3";

    for (let i = 1; i <= 3; i++) {
        const bar = document.getElementById("streak" + i);

        if (bar) {
            bar.classList.toggle("active", i <= streakSaskia);
        }
    }
}

/* ANIMASI PERTARUNGAN */

async function jalankanEfekPertarungan(rangga, saskia) {
    const arena = document.getElementById("gameArena");
    if (!arena) return;

    const efekLama = arena.querySelector(".battle-effect");
    if (efekLama) efekLama.remove();

    const efek = document.createElement("div");
    efek.className = "battle-effect";

    const objectRangga = document.createElement("span");
    const objectSaskia = document.createElement("span");

    objectRangga.className = "battle-object left choice-" + rangga;
    objectSaskia.className = "battle-object right choice-" + saskia;

    objectRangga.textContent = pilihanGame[rangga].emoji;
    objectSaskia.textContent = pilihanGame[saskia].emoji;

    efek.appendChild(objectRangga);
    efek.appendChild(objectSaskia);

    let kelasEfek = "";

    if (
        (rangga === "batu" && saskia === "gunting") ||
        (rangga === "gunting" && saskia === "batu")
    ) {
        kelasEfek = "battle-rock";

    } else if (
        (rangga === "gunting" && saskia === "kertas") ||
        (rangga === "kertas" && saskia === "gunting")
    ) {
        kelasEfek = "battle-cut";

    } else if (
        (rangga === "kertas" && saskia === "batu") ||
        (rangga === "batu" && saskia === "kertas")
    ) {
        kelasEfek = "battle-paper";
    }

    if (!kelasEfek) return;

    efek.classList.add(kelasEfek);
    arena.appendChild(efek);

    void efek.offsetWidth;
    efek.classList.add("play");

    await tunggu(950);

    efek.remove();
}

/* MENAMPILKAN BUKU */

function bukaHalamanBuku() {
    if (prosesBuku) return;

    const gamePage = document.getElementById("gamePage");
    const bookPage = document.getElementById("bookPage");
    const bookContainer = document.getElementById("bookContainer");
    const instruction = document.getElementById("bookInstruction");
    const book = document.getElementById("book");
    const navigation = document.getElementById("bookNavigation");
    const hint = document.getElementById("bookHint");

    if (!gamePage || !bookPage || !bookContainer || !instruction || !book) {
        console.error("Bagian buku tidak ditemukan. Periksa ID elemen HTML.");
        gameSedangBerjalan = false;
        return;
    }

    prosesBuku = true;
    gameStarted = false;
    gameSedangBerjalan = false;

    gamePage.classList.remove("show");
    gamePage.style.visibility = "";

    halamanAktif = 0;
    bukuSudahDibuka = false;
    sedangMembalikHalaman = false;
    bukuPernahSampaiAkhir = false;

    book.classList.remove("open", "finished");
    bookContainer.classList.remove("show");

    instruction.classList.remove("show");

    if (navigation) navigation.classList.remove("show");
    if (hint) hint.classList.remove("show");

    dapatkanLembarBuku().forEach(lembar => {
        lembar.classList.remove("flipped");
        lembar.style.zIndex = "";
    });

    aturSusunanLembar();

    bookPage.classList.add("show");

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            bookContainer.classList.add("show");
        });
    });

    setTimeout(() => {
        instruction.classList.add("show");
        prosesBuku = false;
    }, 1200);

    perbaruiNavigasiBuku();
}

/* MEMBUKA SAMPUL BUKU */

async function bukaBuku() {
    if (bukuSudahDibuka || sedangMembalikHalaman || prosesBuku) return;

    const book = document.getElementById("book");
    const instruction = document.getElementById("bookInstruction");
    const hint = document.getElementById("bookHint");

    if (!book || !instruction) return;

    bukuSudahDibuka = true;
    sedangMembalikHalaman = true;

    instruction.classList.remove("show");

    if (hint) hint.classList.remove("show");

    book.classList.add("open");

    instruction.innerHTML = `
        Awww, khusus buat kamu sayanggg 💗
        <span>Baca pelan-pelan yaa, ini semua untuk kamu...</span>
    `;

    await tunggu(1650);

    sedangMembalikHalaman = false;

    instruction.classList.remove("show");

    if (hint) hint.classList.remove("show");

    perbaruiNavigasiBuku();
}

/* NAVIGASI HALAMAN BUKU */

function dapatkanLembarBuku() {
    return Array.from(
        document.querySelectorAll("#bookPages .flip-sheet")
    );
}

function aturSusunanLembar() {
    const lembar = dapatkanLembarBuku();

    lembar.forEach((item, index) => {
        if (item.classList.contains("flipped")) {
            item.style.zIndex = 10 + index;
        } else {
            item.style.zIndex = 100 - index;
        }
    });
}

/* HALAMAN BERIKUTNYA */

function halamanBerikutnya() {
    if (!bukuSudahDibuka || sedangMembalikHalaman) return;

    const lembar = dapatkanLembarBuku();

    if (halamanAktif >= lembar.length) return;

    sedangMembalikHalaman = true;

    lembar[halamanAktif].classList.add("flipped");

    halamanAktif++;

    if (halamanAktif >= lembar.length) {
        bukuPernahSampaiAkhir = true;
    }

    aturSusunanLembar();
    perbaruiNavigasiBuku();

    setTimeout(() => {
        sedangMembalikHalaman = false;
    }, 1200);
}

/* HALAMAN SEBELUMNYA */

function halamanSebelumnya() {
    if (!bukuSudahDibuka || sedangMembalikHalaman) return;

    const lembar = dapatkanLembarBuku();

    if (halamanAktif <= 0) return;

    sedangMembalikHalaman = true;

    halamanAktif--;

    lembar[halamanAktif].classList.remove("flipped");

    aturSusunanLembar();
    perbaruiNavigasiBuku();

    setTimeout(() => {
        sedangMembalikHalaman = false;
    }, 1200);
}

/* UPDATE STATUS BUKU */

function perbaruiNavigasiBuku() {
    const lembar = dapatkanLembarBuku();
    const book = document.getElementById("book");
    const hint = document.getElementById("bookHint");

    if (!book) return;

    if (halamanAktif >= lembar.length) {
        bukuPernahSampaiAkhir = true;
    }

    book.classList.toggle("finished", bukuPernahSampaiAkhir);

    if (hint) hint.classList.remove("show");

    const indikator = document.getElementById("pageIndicator");

    if (indikator) {
        if (halamanAktif === 0) {
            indikator.textContent = "Sampul — 01";
        } else if (halamanAktif >= lembar.length) {
            indikator.textContent = "Halaman terakhir";
        } else {
            const halamanKiri = halamanAktif * 2;
            const halamanKanan = halamanKiri + 1;

            indikator.textContent =
                String(halamanKiri).padStart(2, "0") +
                " — " +
                String(halamanKanan).padStart(2, "0");
        }
    }
}

/* KLIK SAMPUL UNTUK MEMBUKA */

const bookCover = document.getElementById("bookCover");

if (bookCover) {
    bookCover.addEventListener("click", bukaBuku);
}

/* KLIK BAGIAN KIRI / KANAN UNTUK MEMBALIK HALAMAN */

const bookPages = document.getElementById("bookPages");

if (bookPages) {
    bookPages.addEventListener("click", function(event) {
        if (!bukuSudahDibuka || sedangMembalikHalaman) return;

        const posisi = bookPages.getBoundingClientRect();
        const posisiKlik = event.clientX - posisi.left;
        const titikTengah = posisi.width / 2;

        if (posisiKlik >= titikTengah) {
            halamanBerikutnya();
        } else {
            halamanSebelumnya();
        }
    });
}
