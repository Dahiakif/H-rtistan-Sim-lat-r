import { GangId } from './types';

export interface CivilianDialogueProfile {
  role: string;
  greetings: string[];
  chatReply: string;
  gossip: string;
  giveLines: string[];
  refuseLines: string[];
  alreadyAskedLines: string[];
  angryLines: string[];
}

export const CIVILIAN_DIALOGUES: Record<string, CivilianDialogueProfile> = {
  'Rıza Abi': {
    role: 'Mahalle Eskisi',
    greetings: [
      'Aleykümselam evlat, bu meydanda kırk yılım geçti.',
      'Hoş geldin yeğenim, yine bisikletle mi dolaşıyorsun?',
    ],
    chatReply: 'Bak sana söyleyeyim, eskiden burada ne Egzozcular vardı ne Goriller. Çeteler temizlenirse mahalle eski huzuruna kavuşur.',
    gossip: 'Taşçı’nın arka güneybatı sokağında sadece gece 21:00–05:00 arası kırmızı lamba yanar... Dilsiz Memo o saatte gelir.',
    giveLines: ['Al bakalım genç, çay paran olsun.', 'Temiz çocuğa benziyorsun, bunu al ama çarçur etme.'],
    refuseLines: ['Emekli maaşı yatmadı henüz yeğenim, kusura bakma.', 'Bende anca çay parası var, dükkanlardan iş al.'],
    alreadyAskedLines: ['Az önce konuşmadık mı evlat? Herkesten isteme öyle.', 'Bugünlük benden bu kadar, git biraz alın teri dök!'],
    angryLines: ['Bana bak, keko gibi herkesin yolunu kesme, ayıptır!'],
  },
  'Fatma Teyze': {
    role: 'Apartman Yöneticisi',
    greetings: [
      'Selam yavrum, merdivenlerden koşarak çıkma emi!',
      'Oy maşallah, yeni saçın mı güzel olmuş ne?',
    ],
    chatReply: 'Aman evladım bu mahallenin serserilerinden uzak dur. Hele o Egzozcular gece sabaha kadar motor bağırıyorlar, uyutmuyorlar!',
    gossip: 'Petshop’taki Hacite çok hanım kızdır, Gül Çiçekçi’den bir buket alıp uğrasan yüzü güler vallahi.',
    giveLines: ['Al yavrum, kendine güzel bir simit al.', 'Teyzenden sana harçlık, hayır duamı unutma.'],
    refuseLines: ['Aidatları bile toplayamadım ki kuzum, yok bende.', 'İsteme öyle teyzenden, gençsin çalışıp kazan.'],
    alreadyAskedLines: ['Ay evladım demin sormadın mı? Bende darphane yok!', 'Yavrum daha yeni konuştuk, ayıp oluyor ama.'],
    angryLines: ['Aaa! Yüzün gözün keko gibi olmuş, çekil bakayım önümden!'],
  },
  Kamil: {
    role: 'Genç Esnaf',
    greetings: [
      'Naber birader, işler nasıl gidiyor?',
      'Selam Çalık, bugün hava tam gezmelik.',
    ],
    chatReply: 'Pedmic’in yeni modeli çıkmış diyorlar, millette hep o var. Ben de para biriktirip alacağım.',
    gossip: 'Gece 23:00’ten sonra Sapkın Mahmut meydanın güney köşesinde dikiliyor. Uzak dur derim ama işler karışık.',
    giveLines: ['Al kardeşim, işin görülsün.', 'Bugün siftah güzel oldu, al ufak bir destek.'],
    refuseLines: ['Kira günü geldi birader, cepte delik kuruş yok.', 'Dükkanlar paket işi veriyor, oradan iyi ZHR gelir.'],
    alreadyAskedLines: ['Kanka demin de istedin, valla cüzdan boşaldı.', 'Sürekli para istersen mahallede adın çıkar.'],
    angryLines: ['Lan sen dilenci misin keko musun? Uzatmayalım!'],
  },
  'Zekiye Abla': {
    role: 'Komşu',
    greetings: [
      'Hoş geldin canım, hayırdır?',
      'Selam oğlum, annene selam söyle.',
    ],
    chatReply: 'Meydan çeşmesinin suyu buz gibi akıyor bugün, sıcak bastıysa oradan iç, boşuna para verme.',
    gossip: 'Kaptanlar batı bulvarında dolaşıyor, Başkanları Ali bayağı inatçıdır. Dikkatli geç.',
    giveLines: ['Al oğlum, karnını doyur.', 'Temiz giyinmişsin, abla kıyamadı.'],
    refuseLines: ['Pazar fileleri zaten ateş pahası canım, bende yok.', 'Başka kapıya bak oğlum, bugün zor geçiniyoruz.'],
    alreadyAskedLines: ['Oğlum demin vermedim mi/sormadın mı? Olmaz öyle.', 'Ablanın da bütçesi var evladım, biraz da kendin kazan.'],
    angryLines: ['Yeter ama, mahallenin huzurunu bozma!'],
  },
  Turgut: {
    role: 'Usta Şoför',
    greetings: [
      'Buyur kardeş, bir şey mi lazım?',
      'Selam delikanlı, yolun açık olsun.',
    ],
    chatReply: 'Bizim taksinin balatalar bitti, Usta Tamirci’ye bırakacağım. Adam işinin ehli.',
    gossip: 'Kuzeybatı depoda Goriller toplanıyor. Başkanları Saniye Mahir tam bir duvar, sakın elin boş gitme.',
    giveLines: ['Al genç, yakıt paran say.', 'Hadi al bakalım, bugün keyfim yerinde.'],
    refuseLines: ['Mazot fiyatları uçtu kardeş, cüzdan kuru.', 'Çalışmadan ekmek yok delikanlı, Dorites Pizza kurye arıyor.'],
    alreadyAskedLines: ['Kardeşim az önce konuştuk ya, sürekli para mı istenir?', 'Benden bu kadar bugün, git başka iş kovala.'],
    angryLines: ['Boş yapma da yürü git, sinirimi bozma!'],
  },
  'Hüseyin Dayı': {
    role: 'Kahvehane Müdavimi',
    greetings: [
      'Gel bakalım genç, otur soluklan.',
      'Selam evlat, çay söylediysen ben de içerim.',
    ],
    chatReply: 'Oyun havası oynayıp Cuguli dansı yapanı uzun zamandır görmemiştim, meydan neşelendi sayende.',
    gossip: 'Balıklar çetesi park kenarı göletin orada takılır, aralarında en sakinleri onlardır. Başkan Samet efendi adamdır.',
    giveLines: ['Al evlat, dayından ufak bir harçlık.', 'Delikanlı adamsın, bunu al cebinde dursun.'],
    refuseLines: ['Okeyde yenildim bugün, metelik kalmadı.', 'Git bakkalın önünü süpür, hem sevap hem ZHR.'],
    alreadyAskedLines: ['Yav demin de istedin, dayının cebini mi boşaltacaksın?', 'Olmaz öyle her dakika, ayıp denilen şey var.'],
    angryLines: ['Eskiden gençler büyükten para dilenmezdi, git işine!'],
  },
  Merve: {
    role: 'Üniversite Öğrencisi',
    greetings: [
      'Selam! Mahallede yeni misin?',
      'Hey, bisiklet hareketlerin bayağı havalı görünüyor!',
    ],
    chatReply: 'Dorites Pizza’nın çıtır kenarlısını denedin mi? Ben ders çalışırken hep ondan söylüyorum.',
    gossip: 'Kıyafetçi’den şık bir takım alırsan mahallede herkes sana çok daha fazla saygı duyuyor.',
    giveLines: ['Al bakalım, kahve parası olsun!', 'Ufak bir destek, iyi şanslar!'],
    refuseLines: ['KYK yatmadı ki ya, ben de zor idare ediyorum.', 'Bende anca yol param var, kusura bakma.'],
    alreadyAskedLines: ['Demin sormuştun zaten, gerçekten yok.', 'Aynı kişiden üst üste para istemek pek hoş değil.'],
    angryLines: ['Lütfen rahatsız etmeyin, uzaklaşır mısınız?'],
  },
  Osman: {
    role: 'Kurye',
    greetings: [
      'Selam reis, acelem var ama buyur.',
      'Eyvallah kardeşim, siparişler yetişmiyor bugün.',
    ],
    chatReply: 'Bisikletle meydanda tek teker çekersen millet bahşiş atıyor, ben bile arada yapıyorum!',
    gossip: 'Leylekler kuzeydoğu sokakta takılır, Kutay ve ekibi çok hızlı koşar ama pek tehlikeli değiller.',
    giveLines: ['Al kardeş, bahşişten payın.', 'Kısa günün kârı, al biraz.'],
    refuseLines: ['Bugün hep iptal yedim, cüzdan bomboş.', 'Dükkanlardan paket işi al, benim gibi kazan.'],
    alreadyAskedLines: ['Abi demin de sordun ya, bankamatik değilim ben.', 'Hadi kardeşim işim gücüm var, başka zaman.'],
    angryLines: ['Keko gibi önümü kesme, siparişim soğuyacak!'],
  },
  Bülent: {
    role: 'Apartman Sakini',
    greetings: [
      'Buyurun, ne vardı?',
      'Günaydın/tünaydın, dikkatli yürüyün.',
    ],
    chatReply: 'Güneydeki evler çok güzel, biriktirip alırsan içini kendi zevkine göre döşeyebilirsin.',
    gossip: 'Cami tarafı çok sakin ama akşamları hava kararmadan işlerini halletmeni tavsiye ederim.',
    giveLines: ['Buyur, ufak bir yardım.', 'Al bakalım, umarım işine yarar.'],
    refuseLines: ['Üzgünüm, yanımda nakit taşımıyorum.', 'Bugünlerde herkes kendi derdinde, kusura bakma.'],
    alreadyAskedLines: ['Biraz önce zaten yanıtlamıştım.', 'Israrcı olmaya gerek yok, bugünlük bu kadar.'],
    angryLines: ['İnsanları rahatsız etmeye devam edersen polisi ararım!'],
  },
  Nurcan: {
    role: 'Ev Hanımı',
    greetings: [
      'Selam evladım, nasılsın?',
      'Hoş geldin oğlum, bir eksiğin mi var?',
    ],
    chatReply: 'Petshop’ta o kadar tatlı kuşlar var ki... Hacite hepsine gözü gibi bakıyor.',
    gossip: 'Makas Berber’de saç sakal yaptırırsan hem karizman artar hem de kimse sana ters bakmaz.',
    giveLines: ['Al kuzum, ablandan ufak bir destek.', 'Hadi al bakalım, yemek ye.'],
    refuseLines: ['Vallahi ev masrafı anca yetiyor oğlum.', 'Seyyar Komagene’den acılı dürüm al, hem ucuz hem tok tutar.'],
    alreadyAskedLines: ['Az önce sormadın mı canım? Yok dedim ya.', 'Aynı kişiden tekrar isteme ayıp olur.'],
    angryLines: ['Hadi git başkasını darla, benim işim var!'],
  },
  'Çaycı Cemal': {
    role: 'Çay Ocağı Ustası',
    greetings: [
      'Taze demlendi! Buyur Çalık, ne alırsın?',
      'Selam genç, semaver fokur fokur kaynıyor!',
    ],
    chatReply: 'Bu meydanın bütün haberleri çay ocağından geçer. Çeteler temizlenmeden kimsenin ağzının tadı yok.',
    gossip: 'Taklacı Güvercinler’in kümesinin üstünde hep kuşlar döner, Başkanları Sedat güvercinlerine toz kondurmaz.',
    giveLines: ['Al evlat, çay parası benden olsun.', 'İyi adamsın Çalık, ufak bir destek.'],
    refuseLines: ['İki lira çay parasıyla zor dönüyor tezgah, kusura bakma.', 'Tepsiyi bırakıp para dağıtamam kardeşim!'],
    alreadyAskedLines: ['Çayı bile veresiye içen çok, demin de istedin zaten.', 'Kardeş üst üste isteme, ayıp oluyor.'],
    angryLines: ['Tezgahın önünde kekoluk yapma da uzaklaş!'],
  },
  'Simitçi İbo': {
    role: 'Seyyar Simitçi',
    greetings: [
      'Sıcak sıcak gevrek simit! Buyur abi!',
      'Taze susamlı simit, çıtır çıtır!',
    ],
    chatReply: 'Sabah altıda çıkıp bütün mahalleyi dolaşıyorum. Alın teriyle kazanılan ZHR en tatlısıdır.',
    gossip: 'Gece 23:00’te sokaklar boşalıyor, o saatte sadece Sapkın Mahmut ve polis devriyesi kalır.',
    giveLines: ['Al kardeşim, bugünkü siftah bereketliydi.', 'Ufak bir destek, helalinden.'],
    refuseLines: ['Yarım tabla simit kaldı elimde, veremem vallahi.', 'Bende anca hamur parası var abi.'],
    alreadyAskedLines: ['Abi az önce sordun ya, iki simit satamadık daha!', 'Dönüp dönüp benden isteme gözünü seveyim.'],
    angryLines: ['Simit tezgahını dağıtma da yoluna git!'],
  },
  'Öğrenci Berk': {
    role: 'Basketbolcu Genç',
    greetings: [
      'Selam bro, basket sahasına maç atmaya mı geldin?',
      'Hey! Şu bisikleti bir gün bana da versene!',
    ],
    chatReply: 'Mahalledeki en iyi oyun sahası bura. Ama Egzozcular yakındaki sanayiden gürültü yapıyor hep.',
    gossip: 'Silah işleriyle işin varsa gece 21:00’den sonra Taşçı’nın arka sokağına bak derler, Dilsiz Memo gündüz gelmez.',
    giveLines: ['Al kanka, kantin parası.', 'Hadi benden ufak bir ateşleme.'],
    refuseLines: ['Bro harçlık bitti, evde makarna yiyoruz.', 'Bisikletle şov yap, benden daha çok kazanırsın!'],
    alreadyAskedLines: ['Bro demin de istedin, cidden sıfırım.', 'Kanka spam atma, harçlığım yok!'],
    angryLines: ['Uza kanka, tadımızı kaçırma!'],
  },
  Ayla: {
    role: 'Pazar Alışverişçisi',
    greetings: [
      'Merhaba, poşetler çok ağırlaştı ya!',
      'Selam, bugün mahalle çok canlı.',
    ],
    chatReply: 'Semt pazarındaki taze sebzeler süper! Fiyatlar biraz artmış ama esnaf güler yüzlü.',
    gossip: 'Kız arkadaşın varsa Gül Çiçekçi’ye mutlaka uğra, gül demeti her zaman işe yarar.',
    giveLines: ['Buyur canım, ufak bir destek.', 'İyi niyetle al bakalım.'],
    refuseLines: ['Pazarda tüm nakiti bitirdim, kusura bakma.', 'Maalesef, yanımda bozuk bile kalmadı.'],
    alreadyAskedLines: ['Az önce sormuştun zaten, üzgünüm.', 'Tekrar tekrar sormak pek nazik değil.'],
    angryLines: ['Lütfen peşimi bırakır mısın?'],
  },
  'Emekli Yaşar': {
    role: 'Çardak Müdavimi',
    greetings: [
      'Buyur evlat, çardağın gölgesi serin.',
      'Selam genç, parkın havası ne güzel değil mi?',
    ],
    chatReply: 'Şu parktaki cami ve ağaçlar mahallenin nefes borusu. Çetelerden temizleyip güzelleştirmek lazım.',
    gossip: 'Cami avlusunun öbür tarafında gizli bir şeyler dönüyor diyorlar, gözünü dört aç.',
    giveLines: ['Al delikanlı, biraz destek olsun.', 'Gözüm tuttu seni, al bakalım.'],
    refuseLines: ['Emeklinin cebinde fazla olmaz evlat.', 'Sağlık olsun, çalışmak gençliğe yakışır.'],
    alreadyAskedLines: ['Evlat hafızam yerinde, demin de istedin!', 'Benden bugünlük bu kadar genç.'],
    angryLines: ['Büyüklerine saygısızlık etme, yürü!'],
  },
  'Manav Mustafa': {
    role: 'Bakkal & Manav',
    greetings: [
      'Buyur Çalık, taze meyve sebze geldi!',
      'Hoş geldin koçum, bugün ne lazımdı?',
    ],
    chatReply: 'Bakkaldaki tostları ve döneri mutlaka dene, aç karnına çetelerle uğraşılmaz.',
    gossip: 'Dükkanda süpürme ve paket götürme işi var, düzenli ZHR kazanmak istiyorsan uğra!',
    giveLines: ['Al bakalım, iyi müşterisin.', 'Hadi bugünkü siftahın şerefine.'],
    refuseLines: ['Kasada anca bozukluk var, iş verelim istersen?', 'Dükkanın önünü süpürürsen helalinden 650 ZHR veririm!'],
    alreadyAskedLines: ['Az önce de sordun koçum, gel iş yap para kazan!', 'Her dakika harçlık dağıtırsam batarız be Çalık.'],
    angryLines: ['Git işine gücüne bak, tezgahı meşgul etme!'],
  },
};

export interface BossDialogueProfile {
  greeting: string;
  joinedGreeting: string;
  infoReply: string;
}

export const BOSS_DIALOGUES: Record<GangId, BossDialogueProfile> = {
  baliklar: {
    greeting: 'Su gibi sakin ol Çalık... Biz Balıklar kimseye bulaşmayız ama göletimize de saygı isteriz.',
    joinedGreeting: 'Hoş geldin Çalık! Akvaryumun suyunu değiştirdik, burası artık senin de mekanın.',
    infoReply: 'Biz en sakin çeteyiz. Ama yukarıda Goriller ve Egzozcular mahallenin başına bela oldu.',
  },
  taklaci_guvercinler: {
    greeting: 'Havaya bak Çalık! Kuşlarım seni izliyor. Burası Taklacı Güvercinler’in çatısıdır!',
    joinedGreeting: 'Ooo bizim kanatlı Çalık gelmiş! Yukarıda her şey temiz, gözümüz senin üzerinde.',
    infoReply: 'Güvercinlik Parkı’ndan tüm mahalleyi görürüz. Katılmak istersen sembolik bir aidatımız var.',
  },
  leylekler: {
    greeting: 'Adımlarını denk at genç. Leylekler’in sokağında hızlı olan kazanır!',
    joinedGreeting: 'Selam ortak! Bugün sokak sessiz, Kaptanlar bile buraya uğramaya çekiniyor.',
    infoReply: 'Biz orta şeker takılırız ama elimiz de hızlıdır. Ters düşmezsen sorun yok.',
  },
  kaptanlar: {
    greeting: 'Dümeni kırmadan konuş Çalık! Batı Bulvarı Kaptanlar’dan sorulur.',
    joinedGreeting: 'Eyvallah tayfa! Gemimiz sağlam, arkanda Kaptanlar var.',
    infoReply: 'Bizden sonra bir tek Goriller ve Egzozcular daha belalı. O ikisine dikkat et.',
  },
  goriller: {
    greeting: 'Çekil önümden ufaklık! Goriller’in deposuna herkes elini kolunu sallayıp giremez!',
    joinedGreeting: '...',
    infoReply: 'Ben Saniye Mahir. Burada bileği bükülen olmaz. Katılım falan da yok, uza!',
  },
  egzozcular: {
    greeting: 'Egzozun sesini duyuyor musun? Hırtistan’ın en tehlikeli sokağındasın. Bas git!',
    joinedGreeting: '...',
    infoReply: 'Ben Nevzat. Motorlarımıza da, mekanımıza da dokunanın sonu iyi olmaz!',
  },
};

export const HACITE_LINES = {
  greetingsNew: [
    'Merhaba Çalık! Petshop’a hoş geldin. Kuşlara mı bakmaya geldin yoksa benimle sohbet etmeye mi?',
    'Aaa hoş geldin! Bugün kuşlar çok neşeli, senin gelişini mi beklediler acaba?',
  ],
  greetingsLover: [
    'Hoş geldin sevgilim ♥ Bugün mahallede başını belaya sokmadın değil mi?',
    'Canım Çalık! Seni görünce günüm güzelleşiyor ♥',
  ],
  flirtReplies: [
    'Ay Çalık, çok tatlı konuşuyorsun... Ama keko olmadığına gerçekten inanayım mı?',
    'Yüzün kızardı bak! Biraz daha efendi takılırsan benden kaçışın yok.',
    'Sözlerin güzel de bakalım mahallede de böyle kibar mısın?',
  ],
  petReplies: [
    'Buradaki muhabbet kuşları taklacı soyundan! Yemlerini her sabah tazeliyorum.',
    'Kangal yavrusu o kadar tatlı ki, keşke hepsini eve götürebilsem!',
  ],
};

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
