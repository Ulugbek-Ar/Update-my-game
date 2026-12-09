/** O'zbekcha (asosiy til). Yangi kalit shu yerga qo'shiladi — ru.ts va en.ts da ham bo'lishi shart. */
export const uz = {
  // umumiy
  "common.close": "YOPISH",
  "common.closeAria": "Yopish",
  // sozlamalar
  "settings.lang": "Til / Язык / Language",
  // qahramonlar va rollar
  "role.tank.name": "TANK",
  "role.tank.desc": "Dushman va bossni o'ziga tortadi, zarbani ko'taradi",
  "role.warrior.name": "JANGCHI",
  "role.warrior.desc": "Yaqin jangda tez va chaqqon uradi",
  "role.caster.name": "SEHRGAR",
  "role.caster.desc": "Sehr bilan katta zarar beradi",
  "role.ranged.name": "UZOQDAN",
  "role.ranged.desc": "Masofadan turib otadi",
  "hero.knight.name": "RITSAR",
  "hero.knight.desc": "Qilich, aylana zarba va dash. 6 yurak — eng chidamli.",
  "hero.mage.name": "SEHRGAR",
  "hero.mage.desc": "Sehrli shar, olovli halqa va teleport. Uzoqdan uradi.",
  "hero.hunter.name": "OVCHI",
  "hero.hunter.desc": "O'q, teshuvchi o'q, orqaga sakrash va tuzoq. Eng tez yuradi.",
  "hero.gunner.name": "MERGAN",
  "hero.gunner.desc":
    "Chaqmoqtoshli to'pponcha: barabanda 6 o'q, bosib tursang hammasini yelpig'ich qilib otadi. Sirpanish va tutun bombasi.",
  "hero.paladin.name": "PALADIN",
  "hero.paladin.desc":
    "Qalqonsiz tank: ikki metrlik ulkan qilich. SHANG — yo'lak bo'ylab zarba, Osmon hukmi gangitadi, Qasam dushmanlarni o'ziga tortadi. 8 yurak.",
  "hero.samurai.name": "SAMURAY",
  "hero.samurai.desc":
    "Samuray qiz: tez katana kombosi. IAI — bosib tursang zaryadlanadi, qo'yib yuborsang chaqmoqdek kesib o'tadi. O'z vaqtida dash — vaqt sekinlashadi, o'z vaqtida zarba — dushman hujumi qaytadi. 4 yurak.",
  "hero.shinobi.name": "NINJA",
  "hero.shinobi.desc":
    "Yashirin qotil: ikki katana bilan tez chap-o'ng zarbalar. Bosib tursang — 3 ta shuriken yelpig'ich bo'lib uchadi. Dash — tutun bombasi: 1 s ko'rinmaysan, dushmanlar seni yo'qotadi, keyingi zarba 2 baravar (orqadan zarba). 4 yurak.",
  "hero.priestess.name": "ROHIBA",
  "hero.priestess.desc":
    "Davolovchi jangchi: kaftlar bilan chap-o'ng zarbalar — qisqa oltin nur to'lqini. Bosib tursang — NUR KAFTI: oldinga uzun oltin nur. Dash — muqaddas qadam: ortida 2 s yonib turuvchi oltin iz qoladi, izda tursang jon tiklanadi. Har 10 zarbada 1 yurak. 6 yurak.",
  "hero.wolf.name": "BO'RI-QIZ",
  "hero.wolf.desc": "Panja zarbalari, bo'ri sakrashi va g'azab. Eng tez yaqin jangchi.",
  "hero.moon.name": "OY KOHINI",
  "hero.moon.desc": "Hilol snaryadlari, Oy nuri va davolovchi doira. Uzoqdan uradi.",
  "hero.necro.name": "NEKROMANT",
  "hero.necro.desc": "Zaharli yashil sehr va o'liklar ruhini chaqiradi. Kapalyonli, jozibali libosli. Uzoqdan va yaqindan uradi.",
  // superlar
  "super.paladin.name": "ILOHIY HUKM",
  "super.paladin.desc": "Osmondan har bir dushmanga quyosh nuri tushadi",
  "super.samurai.name": "MING KESIM",
  "super.samurai.desc":
    "Ekran kesiklarga to'ladi — katana qinga qaytgach hamma dushman ikkiga bo'linadi",
  "super.knight.name": "UFQ KESIMI",
  "super.knight.desc": "Ulkan kesim to'lqini yo'lidagi hamma dushmanni ikkiga bo'ladi",
  "super.mage.name": "OSMON TOSHI",
  "super.mage.desc": "Ulkan meteorit dushmanlar to'dasiga qulaydi",
  "super.hunter.name": "O'N O'Q OVI",
  "super.hunter.desc": "O'nta o'q osmonga uchadi — har biri o'z nishonini o'zi topadi",
  "super.gunner.name": "CHEKSIZ O'Q",
  "super.gunner.desc": "Uch yarim soniya baraban tugamaydi — o'qlashsiz tez otish",
  "super.shinobi.name": "SOYA BO'RONI",
  "super.shinobi.desc":
    "Ninja tutunga aylanadi — har dushman yonida soya-nusxa paydo bo'lib uni kesadi",
  "super.priestess.name": "OLTIN LOTOS",
  "super.priestess.desc":
    "Rohiba havoga ko'tariladi, ostida oltin lotos ochiladi — gulbarglardan nur har dushmanga uriladi, Rohiba 3 yurak tiklaydi",
  "super.necro.name": "O'LIKLAR CHAQIRUVI",
  "super.necro.desc": "Yashil olov ichida o'liklar ruhini chaqiradi — atrofdagi dushmanlarga zarar beradi",
};

export type Key = keyof typeof uz;
