// NPC dialogue trees. Each NPC has lines that pick themselves from the game state
// (first matching condition wins), plus optional choices the player can click.
export const DIALOGUE = {
  ibu: {
    name: 'Ibu',
    color: '#ff8fab',
    lines: [
      {
        when: (s) => s.flags.lampLit,
        text: 'Terang, Nak! Warung kita hidup lagi. Terima kasih, Nara!',
      },
      {
        when: (s) => s.inventory.includes('lampuSiap'),
        text: 'Cepat, Nak — nyalakan lampunya! Tamu sudah menunggu di meja.',
      },
      {
        when: (s) => s.inventory.includes('minyak') && s.inventory.includes('sumbu'),
        text: 'Minyak dan sumbu sudah ada. Tinggal korek — coba tanya Pak Dedi di kebun.',
      },
      {
        when: (s) => s.inventory.includes('kerupuk'),
        text: 'Kerupuk itu kesukaan Pak Dedi. Dia pasti mau menukar koreknya.',
      },
      {
        when: () => true,
        text: 'Nara, lampunya mati! Tamu sore bentar lagi datang. Sumbu ada di kebun, di bawah pot melati.',
      },
    ],
    choices: [
      { text: 'Minyaknya di mana, Bu?', reply: 'Minyak tanah ada di gudang, Nak. Hati-hati, gelap di sana.' },
      { text: 'Aku berangkat!', reply: 'Cepat ya, Nak. Senja tidak menunggu siapa-siapa.' },
    ],
  },
  dedi: {
    name: 'Pak Dedi',
    color: '#90be6d',
    lines: [
      {
        when: (s) => s.flags.gaveKerupuk,
        text: 'Kerupuknya enak, Nara! Korek ini sekarang milikmu. Nyalakan lampunya!',
      },
      {
        when: (s) => s.inventory.includes('kerupuk'),
        text: 'Wah, kerupuk! Tukar dengan korekku, ya? (Klik "Tukar Kerupuk")',
        trade: true,
      },
      {
        when: () => true,
        text: 'Aduh, lapar sekali... Kalau ada kerupuk, korek api ini buatmu.',
      },
    ],
    choices: [
      { text: 'Tukar Kerupuk', trade: true, when: (s) => s.inventory.includes('kerupuk') && !s.flags.gaveKerupuk },
      { text: 'Sumbu di mana, Pak?', reply: 'Di bawah pot melati, Nak. Ibumu yang menaruhnya di sana.' },
    ],
  },
};

/** Examine texts for non-NPC hotspots. */
export const EXAMINE = {
  meja: 'Meja makan sudah rapi. Tamu sore pasti senang duduk di sini.',
  pohon: 'Pohon mangga tua. Ada yang berkilau di antara daunnya... kunang-kunang!',
  peti: 'Peti kayu tua. Isinya hanya kain lap dan kenangan masa kecil.',
  lampu: 'Lampu minyak warung. Mati — butuh minyak, sumbu, dan korek.',
  lampuReady: 'Lampu sudah terisi dan siap. Klik lampunya untuk menyalakan!',
};
