/** O'yin versiyasi — bitta manba. Versiyani faqat shu yerda o'zgartiring. */
/** Shu versiyaning "Yangiliklar" oynasi ko'rsatilganmi (localStorage) */
export const SEEN_VERSION_KEY = "pixel-rpg-seen-version";
export const GAME_VERSION = "3.26.0";

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "3.26.0",
    date: "2026-12-05",
    notes:
      "Kunlik sinovga har kuni almashinuvchi qo'shimcha vazifa qo'shildi. 10 kombo qiling, 12 dushmanni yenging yoki dastlabki ikki to'lqinni jarohatsiz o'ting. Kunlik vazifa uchun 20 oltin, sinovda g'alaba qilgani uchun 30 oltin beriladi. Vazifa jarayoni o'yin ekranida ko'rinadi va olingan mukofot kunlik natijada saqlanadi.",
  },
  {
    version: "3.25.0",
    date: "2026-12-04",
    notes:
      "Yangi dushman — Miko-shifokor. Sakura bog'ida u yaqin yarali dushmanlarga 2 jon qaytaradi, o'zini va boshqa Mikoni davolamaydi. Kritik zarba endi oltin halqa, chaqnash va ancha aniq silkinish bilan ko'rinadi. Har bir superning zarba bosqichida qahramon atrofida rangli puls paydo bo'ladi. Effektlarni kamaytirish sozlamasi yoqilganda qo'shimcha chaqnash va silkinish ishlamaydi.",
  },
  {
    version: "3.24.0",
    date: "2026-12-02",
    notes:
      "Yangi 10-qahramon — Oy kohini. Hilol snaryadlari va kuchli Oy nuri bilan uzoqdan jang qiladi. Oy soyasi teleport qiladi, Oy doirasi ichida jon tiklaydi. To'lin oy superi barcha dushmanlarga kumush nurlar bilan uradi va yaqin do'stlarni davolaydi. Oy kohini uchun uch yangi skin qo'shildi. Onlayn olamda ham uning barcha kuchlari ishlaydi.",
  },
  {
    version: "3.23.3",
    date: "2026-12-03",
    notes:
      "Eski qahramonlar yangi uslubda: Ritsar, Sehrgar va Ovchi effektlari yangilandi. Qilich kesimi, sehrli shar va o'qlar endi yangi qahramonlar darajasida chiroyliroq. Eski xarakter va ranglar saqlangan.",
  },
  {
    version: "3.23.2",
    date: "2026-12-03",
    notes: "Versiya tuzatish va yangilanish.",
  },
  {
    version: "3.23.1",
    date: "2026-11-26",
    notes:
      "Xatolar tuzatildi. Telefonda kuch kartasi tanlangandan keyin joystik va tugmalar yo'qolib qolmaydi.",
  },
  {
    version: "3.23.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Bo'ri-qiz varvar: panja zarbalari, bo'ri sakrashi va g'azab; superi — Bo'ri uvlashi, ruhiy bo'rilar har bir dushmanni tishlab o'tadi. O'yinning yangi ikonkasi — tosh arka ichidagi qorong'i portal. Rohibaning kaft zarbalari endi o'ziga xos: oltin kaft izi, lotos chaqnashi va qo'ng'iroq ovozi. Super portretlari tanlangan skin rangida chiqadi, Ninja portreti yangidan chizildi. Samuray superidagi qotish tuzatildi. Telefonda kuch kartasi tanlanayotganda tugmalar endi kartalarni yopmaydi.",
  },
  {
    version: "3.22.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Rohiba. Kaft zarbalari bilan oltin nur to'lqinlarini otadi va jang paytida o'zini davolaydi. Muqaddas qadami ortida davolovchi nur izi qoladi. Superi — Oltin lotos: ulkan gul ochilib, barcha dushmanlarni nur bilan uradi va jonni tiklaydi.",
  },
  {
    version: "3.21.0",
    date: "2026-11-24",
    notes:
      "O'yin endi uch tilda: o'zbek, rus va ingliz. Til birinchi ochilishda telefon yoki Telegram tiliga qarab o'zi tanlanadi. Istalgan payt Sozlamalarda almashtirish mumkin. Onlayn olam topshiriqlari va dialoglari ham tarjima qilindi.",
  },
  {
    version: "3.20.0",
    date: "2026-11-24",
    notes:
      "Yangi qahramon — Ninja: ikki katana, shurikenlar va tutun bombasi bilan ko'rinmas bo'lib qoladi. Ninjaning superi — Soya bo'roni: soya-nusxalari har bir dushmanni kesib o'tadi. O'yin yangi effektlar bilan jonlandi: zarba uchqunlari, dushmanlarning parchalanib yoki ruh bo'lib yo'qolishi, tanga, sandiq va bosslar effektlari. Do'stingizni chaqiring — ikkalangiz ham 100 oltin olasiz, besh do'st chaqirganlarga maxsus skin. O'rmon Shohi jangi telefonda silliqroq ishlaydi.",
  },
  {
    version: "3.14.0",
    date: "2026-11-20",
    notes:
      "Hamma qahramonlarning superi tayyor. Ovchining o'n o'qi nishonini o'zi topadi. Mergan uch yarim soniya cheksiz o'q otadi. Superlar endi onlayn olamda ham ishlaydi.",
  },
  {
    version: "3.13.0",
    date: "2026-11-20",
    notes:
      "Bosslar yangi hujumlarni o'rgandi. Qor Malikasi muz nusxalari yasaydi va arenani muz halqa bilan toraytiradi. O'rmon Shohi ildiz panjarasi chiqaradi va daraxt qo'riqchilari ortiga yashirinadi. Oni kaltagini bumerangdek otadi. Iblis yerdan olov ustunlari chiqaradi.",
  },
  {
    version: "3.12.0",
    date: "2026-11-19",
    notes:
      "Test qiluvchilar fikri bo'yicha balans. Ritsarning Ufq kesimi bossga ko'proq zarar beradi. Qor Malikasi va O'rmon Shohi ancha kuchliroq — endi ularni yengish qiyin. Birinchi dunyo Iblisi o'zgarmadi.",
  },
  {
    version: "3.11.0",
    date: "2026-11-17",
    notes:
      "Ritsar kuchaydi — test qiluvchilar fikri bo'yicha. Kuchli aylana zarba endi 2.5 barobar uradi. Qilich uzoqroqqa yetadi. Uchta Ritsar kartasi sinergiyasi 3.5 barobar. Paladinning SHANG yo'lagi ham uzaydi — u baribir Ritsarnikidan ikki barobar uzun.",
  },
  {
    version: "3.10.0",
    date: "2026-11-16",
    notes:
      "Yangi superlar — endi to'rt qahramonning o'z ulkan zarbasi bor. Ritsar ufqni bir zarbada kesadi. Sehrgar osmondan yovuz meteorit tushiradi. Samuray qiz ming kesim bilan hammani gulbargga aylantiradi. Paladin yangi dubulg'a kiydi. Sehrgarning yangi yovuz skinlari: Muzlagan Lich va Tutilgan Oy Sehrgari. Ovchi va Merganning superlari tez orada.",
  },
  {
    version: "3.9.0",
    date: "2026-11-15",
    notes:
      "Birinchi super keldi — Paladinning Ilohiy hukmi. Paladin qilichini osmonga ko'taradi va har bir dushmanga quyosh nuri tushiradi. Super shari zarba bergan sari to'lib boradi. Boshqa qahramonlarning superlari tez orada.",
  },
  {
    version: "3.8.0",
    date: "2026-11-14",
    notes:
      "Yangi qahramon — Samuray qiz. Iai zarbasi bilan chaqmoqdek kesib o'tadi. Mukammal chetlanish vaqtni sekinlashtiradi va keyingi zarbani kritik qiladi. Parry dushman zarbasini qaytaradi. Yangi dunyo — Sakura bog'i. Yangi dushmanlar: Ninja-soya, Tengu-qush va Kitsune-olov. Yangi boss — Oni. Samuray qiz uchun uchta skin. O'yin bo'ylab yangi animatsiyalar: qahramonlar, dushmanlar, muhit, menyu va interfeys jonlandi. Bosslar endi o'z kirish sahnasi bilan chiqadi.",
  },
  {
    version: "3.7.0",
    date: "2026-11-07",
    notes:
      "Skinlar jonlandi — endi har skin qahramonning qobiliyatlari, izlari va zarbalarini ham o'zgartiradi. Uch daraja: oddiy, noyob va afsonaviy. Afsonaviy skinlar o'z animatsiyasi, maxsus zarba effekti va ovozi bilan. Do'konda skinni jonli ko'rib tanlang. Sozlamalarda yangi: effektlarni kamaytirish.",
  },
  {
    version: "3.6.0",
    date: "2026-11-06",
    notes:
      "Kuch kartalari endi teglarga ega — bir xil tegdan 3 ta yig'sangiz SINERGIYA ochiladi. Yangi: artefaktlar — o'yin qoidasini o'zgartiradigan noyob buyumlar, sandiq va bossdan tushadi. Kritik zarba — 2 baravar zarar va KRIT! yozuvi. Boss o'lganda sekin harakat va tanga yomg'iri. Do'konda yangi SKINLAR bo'limi — har qahramonga 3 ta yangi ko'rinish.",
  },
  {
    version: "3.5.0",
    date: "2026-11-06",
    notes:
      "Zarar raqamlari: dushmanga zarba tekkanda qancha jon ketgani uning ustidan uchib chiqadi va so'nadi. Bossga berilgan zarar ham raqam bilan ko'rinadi.",
  },
  {
    version: "3.4.1",
    date: "2026-11-02",
    notes:
      "Telefonda bosh menyu tartibga keltirildi: qahramon kartalari endi siljimaydi va qirqilmaydi.",
  },
  {
    version: "3.4.0",
    date: "2026-11-02",
    notes:
      "Yangi: ekspeditsiya — o'yinda yo'qligingizda qahramoningiz sarguzashtga chiqadi va oltin, tajriba hamda sovg'alar olib qaytadi. Ko'pi bilan 8 soatlik mukofot to'planadi. Sovg'a qutisi — muallifdan kelgan sovg'alarni shu yerdan olasiz.",
  },
  {
    version: "3.3.0",
    date: "2026-11-02",
    notes:
      "Gildiyalar keldi! O'z gildiyangizni tuzing — nomi, tegi va gerbini o'zingiz yarating. 20 tagacha a'zo, rahbar va o'rinbosarlar. Gildiya xazinasi, darajalari va haftalik umumiy topshiriqlar. Gildiya chati va Abadiyat olamida o'z Gildiya zalingiz. Gildiyalar reytingi — eng kuchli gildiya bayrog'i vodiyda hilpiraydi.",
  },
  {
    version: "3.2.0",
    date: "2026-11-01",
    notes:
      "Telegram orqali kirish — parol kerak emas. Progressingiz bulutda saqlanadi: sayt, Telegram, telefon va kompyuterda bir xil. Yangi: o'yinchi darajasi, unvonlar va profil. Do'stlar ro'yxati — kim onlayn ekanini ko'ring va yoniga kiring. Haftalik reyting: har qahramon bo'yicha eng zo'rlar. Akkauntsiz ham avvalgidek o'ynash mumkin.",
  },
  {
    version: "3.1.0",
    date: "2026-10-31",
    notes:
      "Paladin endi oltin rangda, uning barcha qobiliyatlari muqaddas nur bilan porlaydi. Abadiyat olamida yangi hudud: Kul tog'i — Iblis kaliti bilan ochiladi. Lava daryolari, 3 ta yangi dushman va yangi sirlar. Birinchi reyd boss: Kul qiroli — do'stlar bilan jamoa bo'lib yenging, tank uni ushlab tursin. Kul qirolini yengganlarga maxsus unvon.",
  },
  {
    version: "3.0.0",
    date: "2026-10-31",
    notes:
      "Piksel Qal'a 3.0! Yangi qahramon: Paladin — qalqonsiz, ikki metrlik ulkan qilichli tank. SHANG — qilichni ko'tarib yerga uradi va yo'lidagi hammani uloqtiradi. Osmon hukmi atrofdagi dushmanlarni gangitadi, Qasam esa dushmanlarni o'ziga tortadi. Yangi rollar tizimi: tank, jangchi, sehrgar va uzoqdan otuvchilar. Onlayn olamda tank bossni ushlab turadi — do'stlar bilan jamoa bo'lib o'ynang.",
  },
  {
    version: "2.9.0",
    date: "2026-10-31",
    notes:
      "Bosslar qayta tug'ildi — endi ancha qiyin. Har bossda 3 ta faza va yangi hujumlar. Boss kuchi sizning kuchingizga moslashadi. Iblis olov yo'lagi va torayuvchi olov arenasi bilan. Qor Malikasi muz qamoq va ko'zgu nusxalari bilan. O'rmon Shohi hayot gullari va to'liq qorong'ulik bilan. Har boss katta kirish sahnasi bilan chiqadi.",
  },
  {
    version: "2.8.0",
    date: "2026-10-30",
    notes:
      "Piksel Qal'a endi kompyuterda! Windows uchun o'rnatishsiz ishlaydigan dastur. Har qanday kompyuterda internetsiz ochiladigan portativ versiya. Kompyuteringiz uchun 3 ta fon rasmi.",
  },
  {
    version: "2.7.0",
    date: "2026-10-30",
    notes:
      "Abadiyat olami endi onlayn! Internet bo'lsa olamga kirganingizda boshqa o'yinchilarni ko'rasiz. Do'stni chaqirish: xona kodi yoki havolani yuboring va birga o'ynang. Internet bo'lmasa o'yin avvalgidek oflayn ishlaydi.",
  },
  {
    version: "2.6.0",
    date: "2026-10-30",
    notes:
      "Yangi: progressni ko'chirish kodi. Sayt, Telegram va Android ilova o'rtasida oltin, qahramonlar va yutuqlaringizni ko'chiring. Sozlamalar → Umumiy → Progressni ko'chirish. Kunlik sovg'a: har kuni kirib oltin oling, 7-kuni katta sovg'a. Yangi yutuq: Sodiq o'yinchi.",
  },
  {
    version: "2.5.0",
    date: "2026-10-30",
    notes:
      "Yangi: boshqaruv sozlamalari. Telefonda joystik va tugmalar o'lchamini, shaffofligini va joyini o'zingizga moslang. Suzuvchi joystik — barmoq qayerga tegsa o'sha yerda paydo bo'ladi. Chapaqaylar uchun rejim va tebranish. Kompyuterda tugmalarni qayta belgilash mumkin. Sozlamalarni o'yin ichida pauzadan ham ochsa bo'ladi. Tugma yozuvlari endi tugmaga sig'adi.",
  },
  {
    version: "2.4.0",
    date: "2026-10-30",
    notes:
      "Yangi qahramon: Mergan — chaqmoqtoshli to'pponchali o'qchi. Barabanda 6 o'q, bosib tursang barcha o'qlarni yelpig'ich qilib otadi. Sirpanish o'qni to'ldiradi, tutun bombasi dushmanlardan yashiradi. Do'konda yangi QAHRAMONLAR bo'limi: 4-qahramondan boshlab qahramonlar oltinga sotiladi. Merganning 11 ta o'z kuch kartasi, jumladan Katta baraban va Rikoshet. Olam qishlog'ida yangi NPC: Qari Mergan.",
  },
  {
    version: "2.3.0",
    date: "2026-10-29",
    notes:
      "Piksel Qal'a Android ilovasiga tayyorlandi. Ilovada o'yin to'liq ekranda va faqat gorizontal holatda ochiladi. Telefonning Orqaga tugmasi o'yinni pauza qiladi. Ilova oflayn ishlaydi.",
  },
  {
    version: "2.2.2",
    date: "2026-10-29",
    notes: "Xaroba Sardori endi yerda yuradi: qadam tashlaydi va har qadamda chang ko'tariladi.",
  },
  {
    version: "2.2.1",
    date: "2026-10-29",
    notes:
      "Abadiyat olamiga kirish uchun avval Iblisni yeng — darvoza ochiladi. Asosiy bosslar olamdagi yangi hududlar kalitini beradi. Yangi topshiriq: Iblisning shoxi. Bosslar zarba berishdan oldin yerda ogohlantirish belgisi chiqadi. Kechasi yorug'lik yumshoqroq. Telefonda menyu va olam ekrani tartibga keltirildi.",
  },
  {
    version: "2.2.0",
    date: "2026-10-29",
    notes:
      "Abadiyat olami — kelajakdagi ko'p o'yinchili olamning birinchi sinov versiyasi. Ochiq xarita, Boshlang'ich vodiy hududi, NPC'lar va topshiriqlar. Olamda yashirin sirlar bor — ularni o'zingiz toping. Kecha va kunduz almashadi. Dash, teleport va sakrash endi mob ustidan xavfsiz o'tkazadi.",
  },
  {
    version: "2.1.0",
    date: "2026-10-29",
    notes:
      "Har qahramonning qobiliyatlari o'z rangida: Ritsar ko'k, Sehrgar qizil, Ovchi yashil. Telefon tugmalari tanlangan qahramon rangida. Telefonda o'yin gorizontal holatda o'ynaladi, vertikal holatda telefonni aylantirish haqida ko'rsatma chiqadi. Telegram ichida o'yin to'liq ekranga ochiladi. Yutuq xabari endi kuch tanlash ekranini yopmaydi.",
  },
  {
    version: "2.0.0",
    date: "2026-10-28",
    notes:
      "Piksel Qal'a 2.0: Sarguzasht xaritasi. Yangi 3-dunyo: Zulmat o'rmoni — o'z moblari va O'rmon Shohi bossi bilan. Yangi moblar: O'rmon o'rgimchagi, Zaharli qo'ziqorin, Daraxt odam va Tungi boyo'g'li. Yangi qahramon: Ovchi — o'q, teshuvchi o'q va tuzoq. Yangi bosh menyu sahnasi.",
  },
  {
    version: "1.9.0",
    date: "2026-10-28",
    notes:
      "Har dunyoning o'z dushmanlari: 1-dunyoda faqat zindon moblari, 2-dunyoda faqat muz moblari. Muz golemi endi Qor odam: o'lganda 2 ta Muz slime'ga bo'linadi. Yangi mob: Muz slime — tegsa sekinlashtiradi. Yangi mob: Qor bo'risi — juft yuradi va sakrab tashlanadi. Qalqonli skelet 2-dunyoga ko'chdi va muz qiyofasini oldi. Bosh menyudan 2-dunyoni tanlash mumkin.",
  },
  {
    version: "1.8.0",
    date: "2026-10-28",
    notes:
      "Yangi 2-bob: Muz sardobasi — Iblisdan keyin 5 ta yangi to'lqin. Yangi xona: muz plitalar, qor va sovuq kristallar. Yangi dushmanlar: Muz ruhi — sovuq nafas bilan sekinlashtiradi, Muz golemi — o'lganda bo'laklarga bo'linadi. Yangi Boss: Qor Malikasi — muz nayzalari, bo'ron va ruh chaqirish. 3 ta yangi yutuq.",
  },
  {
    version: "1.7.2",
    date: "2026-10-28",
    notes:
      "O'yin oxirida statistika: to'lqinlar, o'ldirilgan dushmanlar, eng uzun kombo, oltin, sandiqlar va vaqt.",
  },
  {
    version: "1.7.1",
    date: "2026-10-28",
    notes: "Sehrgar kuch kartalari va ikonkalari yangi qizil-qora uslubga moslashdi.",
  },
  {
    version: "1.7.0",
    date: "2026-10-28",
    notes:
      "Sehrgar yangi qiyofada: qora-qizil to'n va uzun kumushrang soqol. Sehrgarning shari, halqasi va teleporti qizil-qora rangda. Yangi dushman: Qalqonli skelet — oldidan urilgan zarbani to'sadi, uni yonidan yoki orqasidan uring. Xazina sandig'i: ba'zi to'lqinlarda chiqadi, ichidan oltin, yurak yoki kuch kartasi tushadi. Yangi yutuq: Xazinachi.",
  },
  {
    version: "1.6.1",
    date: "2026-10-27",
    notes: "Menyu tugmalari sichqoncha ustiga borganda ham aniq o'qiladi.",
  },
  {
    version: "1.6.0",
    date: "2026-10-27",
    notes:
      "Yutuqlar: 10 ta yutuq, masalan Benuqson to'lqin, Iblisni yeng, 50 kombo va Sehrgar bilan yut. Yutuq ochilganda o'yin ichida xabar chiqadi, bosh menyuda YUTUQLAR ro'yxati bor. Kunlik sinov: har kuni hamma uchun bir xil to'lqinlar va kuch kartalari. Kunlik sinovga kuniga bitta urinish beriladi va natijasi menyuda ko'rinadi. Yangi versiyaga birinchi kirishda Yangiliklar oynasi chiqadi.",
  },
  {
    version: "1.5.1",
    date: "2026-10-27",
    notes:
      "Sehrgar uchun alohida kuchlar va ikonkalar, ochko xatosi tuzatildi. Sehrgar kartalarida o'z nomlari, ranglari va kod bilan chizilgan ikonkalari bor: sehrli yurak, olovli shar, keng halqa, afsun kitobi, qanotli yulduz, ruh alangasi, muz kristali, portal va iksir. Yangi Sehrgar kuchlari: Uch shar va Teshuvchi shar. Muz qalqoni: jon yo'qotsang, atrofdagi dushmanlar 1.5 soniya sekinlashadi. Sehrgarda teleport chizig'i, sensor tugmalari va AI maslahatchi matni shar, halqa va teleportga moslashdi.",
  },
  {
    version: "1.5.0",
    date: "2026-10-27",
    notes:
      "Bosh menyuda qahramon tanlash: Ritsar yoki yangi Sehrgar, tanlov saqlanadi. Sehrgar: 5 yurak va biroz tezroq yuradi. Sehrgar zarbasi — qarab turgan tomonga uchadigan sehrli shar. Hujumni bosib tursa — atrofga 2x zararli sehrli halqa. Dash o'rniga qisqa teleport. Sehrgar uchun binafsha-ko'k to'n, uchli qalpoq va tayoqli yangi sprite. Kuch kartalari ikkala qahramonga mos: Uzun tig' Sehrgarda sharni tezlashtiradi. Rekordlar har qahramon uchun alohida saqlanadi.",
  },
  {
    version: "1.4.0",
    date: "2026-10-27",
    notes:
      "Dushmanlardan oltin tanga tushadi: slime va ko'rshapalak 1, skelet jangchi va kamonchi 2, Boss 25. Terilgan oltin HUD'ning o'ng pastki burchagida ko'rinadi. To'lqin tozalanganda yerda qolgan tangalar o'zi teriladi. O'yin tugaganda oltin umumiy hisobga qo'shiladi. Bosh menyuda DO'KON: boshlang'ich yurak +1, dash tezroq qaytishi, boshlang'ich zarar +1 va yurak tushish ehtimoli +5% kabi doimiy kuchaytirishlar. Kuchaytirishlar 3 bosqichli, narxi har bosqichda oshadi. Do'konsiz ham o'yin avvalgidek yutiladi, do'kon faqat yengillashtiradi.",
  },
  {
    version: "1.3.0",
    date: "2026-10-27",
    notes:
      "Fon musiqasi: oddiy to'lqinlarda sarguzasht kuyi, Boss to'lqinida tezroq va qo'rqinchliroq kuy, pauzada to'xtaydi. Bosh menyuda SOZLAMALAR: musiqa va effektlar ovozi, ekran silkinishini o'chirish. Birinchi o'yinda 1-to'lqinda qisqa ko'rsatmalar",
  },
  {
    version: "1.2.1",
    date: "2026-10-26",
    notes: "Kamonchi skelet: kamon va tortib otish animatsiyasi, qora suyak ko'rinishi",
  },
  {
    version: "1.2.0",
    date: "2026-10-26",
    notes:
      "Yangi dushman: Kamonchi skelet. Boss g'alabasidan keyin CHEKSIZ REJIM (alohida rekord). Kuchli aylana zarba (Space'ni bosib turish). Yangi kuchlar: Tikanli zirh, Ikki karra dash. Har to'lqinda xona bezagi o'zgaradi. Kuch kartalarida piksel ikonkalar. Pauzada \"Bosh menyuga qaytish\" tugmasi. Telefonda pauza ekranida sensor ko'rsatmasi",
  },
  {
    version: "1.1.0",
    date: "2026-10-25",
    notes:
      "5 to'lqin va oxirida Boss. Har to'lqindan so'ng 3 tadan 1 kuch tanlash. Dash (Shift) qo'shildi. Boss 2-fazada olov sochadi. Ochko, kombo va rekord. Yurak tushumlari, zarrachalar, ekran silkinishi. Telefon uchun sensorli boshqaruv",
  },
  { version: "1.0.3", date: "2026-10-11", notes: "Pauza tugmasi qo'shildi" },
  { version: "1.0.2", date: "2026-10-11", notes: "Ovoz effektlari qo'shildi" },
  {
    version: "1.0.1",
    date: "2026-10-08",
    notes: "O'yin oynasi ekranga to'liq moslashtirildi. O'lim bug'i tuzatildi",
  },
  { version: "1.0.0", date: "2026-10-08", notes: "Birinchi to'liq versiya" },
];
