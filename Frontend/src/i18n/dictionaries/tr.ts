const tr = {
  meta: {
    defaultTitle: 'Prof. Dr. Mustafa Özdemir | Dermatoloji & Lazer Kliniği Bakırköy',
    titleTemplate: '%s | Prof. Dr. Mustafa Özdemir',
    defaultDescription:
      "Bakırköy Ataköy Towers'ta Prof. Dr. Mustafa Özdemir: akne, leke, lazer tedavileri, ben taraması, HPV genital siğil ve saç hastalıkları tedavisi.",
  },
  nav: {
    skipToContent: 'İçeriğe atla',
    home: 'Anasayfa',
    about: 'Hakkımızda',
    clinic: 'Kliniğimiz',
    branches: {
      dermatoloji: 'Dermatoloji',
      'kozmetik-dermatoloji': 'Kozmetik Dermatoloji',
      'sac-hastaliklari': 'Saç Hastalıkları',
      lazer: 'Lazer',
    },
    articles: 'Makaleler',
    contact: 'İletişim',
    viewAll: 'Tümünü Gör',
    exploreBranchSuffix: 'tedavilerini inceleyin',
    branchesHeadingMobile: 'Uzmanlık Branşları & Tedaviler',
    callNow: 'Hemen Ara',
    menu: 'Menü',
    languageLabel: 'Dil Seçimi',
    logoAria: 'Prof. Dr. Mustafa Özdemir Ana Sayfa',
  },
  hero: {
    line1: 'Cildinize Değer Verin',
    line2: 'Sağlıklı ve Pürüzsüz Bir Cilt Hayal Değil',
    subtitlePrefix:
      'En etkili ve güvenli dermatolojik tedavi yöntemleri, ileri lazer teknolojileri ve',
    subtitleBold: '30 yılı aşkın',
    subtitleSuffix:
      'akademik tıp deneyimimiz ile İstanbul Ataköy kliniğimizde sizleri bekliyoruz.',
    whatsappCta: 'WhatsApp ile Randevu Al',
    exploreCta: 'Tedavi & Uzmanlık Alanlarımız ↓',
  },
  treatmentsShowcase: {
    badge: 'Uzmanlık Branşları & Tedavilerimiz',
    title: 'Dermatolojik Hastalık Tedavileri, Kozmetik ve Lazer Uygulamaları',
    subtitle:
      'Cildinizin tüm ihtiyaçlarına kanıta dayalı modern dermatoloji ile cevap veriyoruz. İlgilendiğiniz uzmanlık dalını seçebilir veya tüm klinik tedavi başlıklarımızı doğrudan inceleyebilirsiniz.',
    allTreatments: 'Tüm Tedaviler',
    goToCategoryPage: 'Kategori Sayfasına Git',
    categoryFallbacks: {
      dermatoloji: {
        title: 'Dermatoloji',
        description:
          'Akne, rozasea, sedef, egzama, vitiligo, HPV tedavisi ve dermatoskopik ben taraması gibi klinik dermatoloji uygulamaları.',
      },
      'kozmetik-dermatoloji': {
        title: 'Kozmetik Dermatoloji',
        description:
          'Botoks, dolgu, gençlik aşısı, mezoterapi ve cilt kalitesini artıran kişiye özel medikal estetik protokolleri.',
      },
      'sac-hastaliklari': {
        title: 'Saç Hastalıkları',
        description:
          'Saç dökülmesi, alopesi, PRP, mezoterapi ve saçlı deri hastalıklarında bilimsel tanı ve tedavi çözümleri.',
      },
      lazer: {
        title: 'Lazer',
        description:
          'Leke, dövme silme, damar, akne izi ve cilt gençleştirme için yeni nesil FDA onaylı lazer sistemleri.',
      },
    } as Record<string, { title: string; description: string }>,
  },
  doctorAbout: {
    badge: 'Hakkımda • 1995 Cerrahpaşa Tıp Mezuniyeti • 2015 Profesörlük Unvanı',
    portraitSubtitle: 'Dermatoloji (Deri ve Zührevi Hastalıkları) & Lazer Uzmanı',
    zoomLabel: 'Büyüt',
    zoomAria: 'Prof. Dr. Mustafa Özdemir fotoğrafını büyüt',
    bioParagraphs: [
      '11 Haziran 1970 tarihinde Yozgat’ta doğdu. İlk, orta ve lise öğrenimini Yozgat ve Kayseri’de tamamladı. 1995 yılında İstanbul Üniversitesi, Cerrahpaşa Tıp Fakültesi’nden mezun oldu.',
      'Dermatoloji uzmanlık eğitimini 1996-2000 yılları arasında yine Cerrahpaşa Tıp Fakültesi Dermatoloji Anabilim Dalı’nda “Vitiligo’da cerrahi tedavi yöntemlerinin karşılaştırılması ve basic fibroblast growth factor (bFGF) düzeyi” konulu teziyle tamamladı. Takiben Kıbrıs’ta Girne 200 yataklı Askeri Hastanesi’nde askerlik görevini yaptı.',
      'İstanbul’da özel bir hastanede 4 yıl dermatoloji uzmanı olarak çalıştıktan sonra 2005-2010 yıllarında Selçuk Üniversitesi Meram Tıp Fakültesi ve Selçuklu Tıp Fakültesi Dermatoloji Anabilim Dalı’nda Yardımcı Doçent olarak çalıştı. 2010 yılında Doçentlik unvanını kazandı. 2010-2012 yılları arasında Bezmialem Üniversitesi Tıp Fakültesi’nde çalıştı. 2012 tarihinde İstanbul Medipol Üniversitesi, Tıp Fakültesi, Deri ve Zührevi Hastalıklar AD, Kürsü Başkanı olarak atandı.',
      'Ağustos 2015 yılında Profesör oldu. Dermatoloji alanında ilgi alanları; Vitiligo, Behçet hastalığı, saç hastalıkları, alerjik deri hastalıkları, psoriasis, biyolojik tedaviler ve akne hastalığıdır. Kozmetik dermatoloji alanında botulinum toksini uygulamaları, dolgu maddeleri uygulamaları, lazerler, yüz ve cilt gençleştirme sistemleri, ip ile yüz germe, lipoliz ve mezoterapi ile ilgilenmektedir.',
      'Ulusal/uluslararası düzeyde birçok kongrede sunumlar yapmış ve makaleler yayınlamıştır. Editörlüğünü yapmış olduğu “Psoriasis güncel yaklaşımlar” ve “Dermatolojide klinik metrik ölçümler ve sınıflama kriterleri” adlı iki kitabı vardır. Ayrıca birçok kitapta bölüm yazarlığı yapmıştır. Birçok tıbbi derneğe üyeliği vardır ve iyi derecede İngilizce bilmektedir.',
    ],
    stats: [
      {
        value: '30+',
        title: 'Yıllık Mesleki Tecrübe',
        description:
          '1995 Cerrahpaşa Tıp Fakültesi mezuniyetiyle başlayan; deri ve zührevi hastalıklar, lazer ve kozmetik dermatolojide 30 yılı aşkın akademik ve klinik deneyim.',
      },
      {
        value: '40+',
        title: 'Uzmanlık Alanı',
        description:
          'Klinik dermatoloji, ileri lazer tedavileri, dermatoskopik ben taraması, HPV tedavisi, saç hastalıkları ve medikal estetik uygulamalarında üst düzey birikim.',
      },
      {
        value: '%100',
        title: 'Kişiye Özel Tedavi',
        description:
          'Her danışanın cilt yapısı ve tıbbi ihtiyaçları farklıdır; tüm dermatolojik ve lazer uygulamalarımız tamamen size özel planlanır.',
      },
      {
        value: '10.000+',
        title: 'Mutlu Hasta',
        description:
          'Prof. Dr. Mustafa Özdemir ile kanıta dayalı tıbbi protokoller eşliğinde sağlıklı, estetik ve genç bir cilde kavuşan binlerce mutlu danışan.',
      },
    ],
  },
  clinicHighlights: {
    badge: 'Klinik & Akademik Dermatoloji',
    titlePrefix: 'Kanıta Dayalı Tıp ve İleri Teknoloji:',
    subtitle:
      'Prof. Dr. Mustafa Özdemir Kliniği; 30 yılı aşkın akademik birikim ve ileri teknoloji lazer donanımıyla, klinik ve estetik dermatoloji alanında uluslararası kılavuzlara uygun, güvenilir ve kişiye özel tedavi protokolleri sunmaktadır.',
    leftFeatures: [
      {
        title: 'Dermatoskopik Değerlendirme',
        description:
          'Deri hastalıkları ve ben taramalarında yüksek çözünürlüklü dermatoskopik analiz ile erken ve doğru teşhis.',
      },
      {
        title: 'Kişiye Özel Tedavi Protokolü',
        description:
          'Her hastanın cilt yapısı, lezyon tipi ve klinik geçmişine özel olarak kurgulanan bilimsel tedavi planlaması.',
      },
      {
        title: 'Birebir Uzman Hekim Takibi',
        description:
          'Tüm muayene, tanı ve uygulama süreçlerinde Prof. Dr. Mustafa Özdemir tarafından doğrudan klinik değerlendirme.',
      },
    ],
    rightFeatures: [
      {
        title: 'Yeni Nesil Lazer Teknolojileri',
        description:
          'Leke, dövme silme, damar ve skar tedavilerinde çevre dokuya zarar vermeyen FDA onaylı lazer sistemleri.',
      },
      {
        title: 'Akademik & Kanıta Dayalı Yaklaşım',
        description:
          'Ulusal ve uluslararası dermatoloji kılavuzlarının önerdiği güncel ve güvenilir tıp uygulamaları.',
      },
      {
        title: 'Uluslararası Akreditasyon',
        description:
          'T.C. Sağlık Bakanlığı ve Health Türkiye onaylı standartlarda steril, konforlu ve mahremiyete saygılı klinik hizmeti.',
      },
    ],
    contactEyebrow: 'Bize Ulaşın',
    assistantNote:
      '* Mesai saatleri içerisinde klinik asistanımız tarafından en kısa sürede dönüş sağlanmaktadır.',
    imageAltSuffix: 'Klinik Uygulama',
  },
  clinicGallery: {
    badge: 'Klinik Atmosferi & Teknoloji Donanımı',
    title: 'Modern Mimari, Steril Konfor ve İleri Teknoloji',
    subtitle:
      "Ataköy Towers'ta yer alan kliniğimizde; hasta mahremiyetini, hijyeni ve konforu ön planda tutan muayene odalarımızı, lazer ünitelerimizi ve dinlenme alanlarımızı yakından inceleyin.",
    items: {
      'clinic-tour': {
        badge: 'Sanal Klinik Turu',
        title: 'Kliniğimize Hoş Geldiniz',
        subtitle:
          'Ataköy Towers B-Blok Kat 13’te yer alan ferah karşılama ve hasta kabul alanımız.',
      },
      'consultation-room': {
        badge: 'Hekim Odası',
        title: 'Hekim Görüşme & Muayene Odası',
        subtitle:
          'Panoramik İstanbul manzaralı, mahremiyet ve konfor odaklı uzman hekim konsültasyon alanı.',
      },
      'laser-room': {
        badge: 'Lazer Teknolojisi',
        title: 'Lazer & Dermatolojik Uygulama Ünitesi',
        subtitle:
          'FDA onaylı yeni nesil lazer sistemleri ile steril ve güvenli uygulama odamız.',
      },
      'dermatoscopy-room': {
        badge: 'Dijital Tanı',
        title: 'Dermatoskopi & Klinik Muayene Odası',
        subtitle:
          'Ben taraması ve deri hastalıklarında yüksek çözünürlüklü dijital görüntüleme ünitesi.',
      },
      'waiting-lounge': {
        badge: 'Konfor Alanı',
        title: 'Hasta Dinlenme & Bekleme Salonu',
        subtitle:
          'Randevu öncesi misafirlerimizin huzurla ağırlanması için tasarlanan geniş bekleme alanı.',
      },
      'clinic-entrance': {
        badge: 'Ataköy Towers',
        title: 'Klinik Girişi & Karşılama',
        subtitle:
          'Uluslararası sağlık standartlarına uygun, kolay ulaşılabilir modern klinik girişimiz.',
      },
      'reception-desk': {
        badge: 'Hasta Kabul',
        title: 'Danışma & Randevu Koordinasyonu',
        subtitle:
          'Tedavi ve kontrol süreçlerinizin titizlikle planlandığı karşılama bankomuz.',
      },
    } as Record<string, { badge: string; title: string; subtitle: string }>,
    expandAriaSuffix: 'görselini tam ekran incele',
    pauseVideoAria: 'Klinik turu videosunu duraklat',
    playVideoAria: 'Klinik turu videosunu oynat',
    pauseTitle: 'Duraklat',
    playTitle: 'Oynat',
    closeAria: 'Galeriyi kapat',
    prevAria: 'Önceki görsel',
    nextAria: 'Sonraki görsel',
    jumpToAriaSuffix: 'görünümüne geç',
  },
  healthTourism: {
    badge: 'Resmi Yetki & Uluslararası Akreditasyon',
    title: 'Uluslararası Standartlarda, Bakanlık Onaylı Dermatoloji Kliniği',
    subtitle:
      "Prof. Dr. Mustafa Özdemir Kliniği; T.C. Sağlık Bakanlığı tarafından verilen Uluslararası Sağlık Turizmi Yetki Belgesi'ne sahip olup, hem Türkiye'den hem de dünyanın dört bir yanından gelen hastalarına küresel tıp standartlarında tanı ve tedavi hizmeti sunmaktadır.",
    ministryCertTitle: 'T.C. Sağlık Bakanlığı Yetki Belgesi',
    ministryCertSubtitle:
      'Uluslararası Sağlık Turizmi Yetki Belgesi (Belge No: ST-3619)',
    ministryCertTriggerAria: 'T.C. Sağlık Bakanlığı Yetki Belgesini büyüt',
    ministryCertFooterAction: 'Belgeyi İncele',
    zoomLabel: 'Büyüt',
    healthTurkiyeLabel: 'Health Türkiye Resmi Profilimiz',
    healthTurkiyeAria: 'Health Türkiye Resmi Profilini Görüntüle',
    viewProfile: 'Profili Görüntüle',
  },
  contact: {
    badge: 'Bize Ulaşın',
    title: 'İletişim & Konum',
    subtitle:
      "Prof. Dr. Mustafa Özdemir Kliniği'ne telefonla ulaşabilir, WhatsApp üzerinden hızlıca randevu alabilir veya klinik konumumuzu haritada inceleyebilirsiniz.",
    addressTitle: 'Klinik Adresi',
    phonesTitle: 'Telefon Numaraları',
    callChip: 'Ara',
    emailTitle: 'E-Posta',
    hoursTitle: 'Çalışma Saatleri',
    infoNote:
      'Randevu ve bilgi talepleriniz için bize dilediğiniz zaman ulaşabilirsiniz. Ekibimiz, mesai saatleri içerisinde en kısa sürede sizinle iletişime geçecektir.',
    mapTitle: 'Haritada Kliniğimiz',
    mapBadge: 'Ataköy Towers',
    mapIframeTitle: 'Prof. Dr. Mustafa Özdemir Klinik Haritası',
    mapConsentText:
      'Harita Google Haritalar’dan yüklenir; bu sırada IP adresiniz Google’a iletilir.',
    mapLoadButton: 'Haritayı Göster',
    mapOpenInGoogle: "Google Haritalar'da Aç",
  },
  buttons: {
    callUs: 'Bizi Arayın',
    callClinic: 'Kliniği Arayın',
    whatsappReach: "WhatsApp'tan Ulaşın",
    whatsappDefaultMsg:
      'Merhaba Prof. Dr. Mustafa Özdemir Kliniği, randevu ve tedavi süreçleri hakkında bilgi almak istiyorum.',
    whatsappTreatmentMsg:
      "Merhaba Prof. Dr. Mustafa Özdemir Kliniği, '{title}' hakkında bilgi ve randevu almak istiyorum.",
    whatsappArticleMsg:
      "Merhaba Prof. Dr. Mustafa Özdemir Kliniği, '{title}' makalesi hakkında bilgi ve randevu almak istiyorum.",
    phoneAriaSuffix: 'numarasını ara',
    floatingWhatsappAria: 'WhatsApp ile Hemen İletişime Geçin',
    floatingWhatsappTitle: 'WhatsApp Randevu Hattı',
    stickyBarAria: 'Hızlı İletişim Çubuğu',
    closeModalAria: 'Görseli Kapat',
  },
  footer: {
    specialtyLabel: 'Dermatoloji Uzmanı',
    brandBio:
      '1995 Cerrahpaşa Tıp mezunu, 2015 Profesör. Klinik dermatoloji, lazer tedavileri, ben taraması ve estetik dermatolojide kanıta dayalı, hasta odaklı tıp yaklaşımı.',
    ministryApprovedBadge: 'T.C. Sağlık Bakanlığı Onaylı Muayenehane',
    treatmentsHeading: 'Tedavi Alanları',
    blogLink: 'Dermatoloji Blog & Makaleler',
    corporateHeading: 'Kurumsal & Bilgi',
    cvLink: 'Prof. Dr. Mustafa Özdemir Özgeçmiş',
    locationLink: 'Klinik Konumu & Ulaşım',
    kvkkLink: 'KVKK & Aydınlatma Metni',
    cookieLink: 'Çerez Politikası',
    contactHeading: 'İletişim & Randevu',
    noticeHeading: 'Bilgilendirme',
    lastUpdatedLabel: 'Son Güncellenme Tarihi',
    copyrightRights: 'Tüm Hakları Saklıdır.',
    locationPrefix: 'Ataköy Towers, Bakırköy / İstanbul • Web Yazılım:',
    defaultWorkingHours: 'Pazartesi - Cumartesi: 10:00 - 17:00',
    defaultLegalNotice:
      'T.C. Sağlık Bakanlığı yönergeleri gereği sitemizde işlem fiyatları belirtilmemekte olup, tüm içerikler yalnızca bilgilendirme amaçlıdır. Tanı ve tedavi için mutlaka hekiminize başvurunuz.',
  },
  treatmentDetail: {
    home: 'Ana Sayfa',
    specialtyEyebrow: 'Uzmanlık Branşı',
    treatmentCountSuffix: 'Tedavi',
    mobileOtherTreatments: 'Branşındaki Diğer Tedaviler',
    appointmentCardTitle: 'Muayene & Bilgi Planlaması',
    appointmentCardSubtitle: 'Prof. Dr. Mustafa Özdemir Kliniği',
    appointmentCardDescSuffix:
      'uygulaması ve kişiye özel tedavi protokollerimiz hakkında bilgi almak için kliniğimizle doğrudan iletişime geçebilirsiniz.',
    faqTitleSuffix: 'Hakkında Merak Edilenler',
    faqSubtitle:
      "Dermatoloji Uzmanı Prof. Dr. Mustafa Özdemir'in yanıtladığı en sık sorular",
    ministryNoticeTitle: 'T.C. Sağlık Bakanlığı Bilgilendirmesi:',
    notFoundTitle: 'Tedavi Sayfası Bulunamadı',
    notFoundDesc: 'Aradığınız tedavi veya dermatoloji sayfası bulunamadı.',
  },
  notFoundPage: {
    code: '404',
    title: 'Sayfa Bulunamadı',
    description:
      'Aradığınız sayfa taşınmış, kaldırılmış veya hiç var olmamış olabilir. Ana sayfadan tedavilerimize göz atabilir ya da bizimle iletişime geçebilirsiniz.',
    homeCta: 'Ana Sayfaya Dön',
    blogCta: 'Blog Yazıları',
  },
  errorPage: {
    title: 'Sayfa Şu An Yüklenemiyor',
    description:
      'Geçici bir teknik sorun yaşıyoruz. Lütfen birkaç saniye sonra tekrar deneyin; randevu ve sorularınız için bize WhatsApp veya telefonla her zaman ulaşabilirsiniz.',
    retryCta: 'Tekrar Dene',
    homeCta: 'Ana Sayfaya Dön',
  },
  categoryDetail: {
    home: 'Ana Sayfa',
    badge: 'Klinik Uzmanlık Alanı',
    titleSuffix: 'Tedavilerimiz — Modern Yöntemler ve Kişiselleştirilmiş Çözümler',
    emptyState: 'Bu kategoride henüz yayınlanmış tedavi bulunmamaktadır.',
    treatmentsMetaSuffix: 'Tedavileri',
    notFoundTitle: 'Kategori Bulunamadı',
    notFoundDesc: 'İlgili dermatoloji kategorisi bulunamadı.',
  },
  blog: {
    metaTitle: 'Dermatoloji Blog & Makaleler | Prof. Dr. Mustafa Özdemir',
    metaDesc:
      'Prof. Dr. Mustafa Özdemir tarafından kaleme alınan güncel dermatoloji makaleleri, leke tedavileri, ben takibi, akne ve cilt sağlığı rehberi.',
    home: 'Ana Sayfa',
    articlesBreadcrumb: 'Makaleler',
    badge: 'Bilimsel Dermatoloji Yazıları',
    pageTitle: 'Sağlık Rehberi & Dermatoloji Makaleleri',
    pageSubtitle:
      "Dermatoloji Uzmanı Prof. Dr. Mustafa Özdemir tarafından hazırlanan; deri hastalıkları, lazer uygulamaları, ben taraması ve cilt sağlığı üzerine kanıta dayalı bilgilendirici rehberler.",
    emptyState: 'Henüz yayınlanmış makale bulunmamaktadır.',
    readingTimeShort: 'dk',
    readingTimeLong: 'dk okuma',
    readArticle: 'Makaleyi Oku',
    tagsLabel: 'Etiketler:',
    guideEyebrow: 'Dermatoloji Rehberi',
    sidebarTitle: 'Bilimsel Makaleler',
    articleCountSuffix: 'Yazı',
    viewAllArticles: 'Tüm Makaleleri Gör',
    mobileOtherArticles: 'Sağlık Rehberindeki Diğer Makaleler',
    appointmentCardDescSuffix:
      'konusu ve kişiye özel dermatolojik değerlendirme hakkında bilgi almak için kliniğimizle doğrudan iletişime geçebilirsiniz.',
    notFoundTitle: 'Makale Bulunamadı',
    notFoundDesc: 'Aradığınız blog yazısı bulunamadı.',
  },
  kvkk: {
    metaTitle: 'KVKK, Çerez Politikası & Yasal Uyarı | Prof. Dr. Mustafa Özdemir',
    metaDesc:
      'Prof. Dr. Mustafa Özdemir Muayenehanesi KVKK aydınlatma metni, çerez politikası ve T.C. Sağlık Bakanlığı yasal bilgilendirmeleri.',
    pageTitle: 'KVKK & Yasal Aydınlatma Metni',
    pageSubtitle:
      'Kişisel Verilerin Korunması, Çerezler ve Sağlık Bakanlığı Mevzuatı',
    sections: [
      {
        heading: '1. Veri Sorumlusu',
        paragraphs: [
          '6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca, Prof. Dr. Mustafa Özdemir Muayenehanesi (“Klinik”) olarak, veri sorumlusu sıfatıyla tarafımıza iletilen kişisel verileriniz işbu metin kapsamında işlenmektedir.',
        ],
        bullets: [] as string[],
      },
      {
        heading: '2. Kişisel Verilerin İşlenme Amacı',
        paragraphs: [
          'Web sitemizde yer alan randevu formları, telefon veya WhatsApp iletişim hatları aracılığıyla paylaştığınız ad, soyad, telefon numarası, e-posta adresi gibi kişisel verileriniz;',
        ],
        bullets: [
          'Muayene ve danışmanlık randevularınızın oluşturulması,',
          'Talep ettiğiniz klinik hizmet hakkında bilgilendirme yapılması,',
          'Randevu hatırlatma ve hasta iletişim süreçlerinin yürütülmesi,',
        ],
        afterBullets: 'amaçlarıyla sınırlı olarak işlenmektedir.',
      },
      {
        heading: '3. T.C. Sağlık Bakanlığı Zorunlu Yasal Uyarısı',
        paragraphs: [
          'Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri Hakkında Yönetmelik hükümleri uyarınca; sitemizde tedavi fiyatları belirtilmemektedir ve sunulan bilgiler hiçbir şekilde hekim muayenesi yerine geçmez. Sitede yer alan metin ve görseller yalnızca genel tıbbi bilgilendirme amacı taşımaktadır.',
        ],
        bullets: [] as string[],
      },
      {
        heading: '4. Çerez (Cookie) Politikası',
        paragraphs: [
          'Sitemizde yalnızca sitenin çalışması için zorunlu olan çerezler ve benzeri teknolojiler onay aranmaksızın kullanılır. Ziyaret istatistikleri (Google Analytics) ve reklam ölçümü (Google Ads) için kullanılan çerezler ise ancak açık rızanızla, ilk ziyaretinizde gösterilen çerez onay panelinden verdiğiniz tercihe göre etkinleştirilir. Ayrıntılar ve tercihlerinizi değiştirme yolları için sayfanın altındaki “Çerez Politikası” bağlantısını inceleyebilirsiniz.',
        ],
        bullets: [] as string[],
      },
    ],
  },
  cookieConsent: {
    dialogLabel: 'Çerez onayı',
    title: 'Çerez Tercihleriniz',
    description:
      'İstatistik, reklam ölçümü ve Google Haritalar için çerezleri yalnızca onayınızla kullanıyoruz.',
    policyLink: 'Çerez Politikası',
    accept: 'Kabul Et',
    reject: 'Reddet',
    preferences: 'Tercihler',
    save: 'Seçimleri Kaydet',
    alwaysOn: 'Her zaman açık',
    necessaryTitle: 'Zorunlu',
    necessaryDesc:
      'Sitenin güvenli çalışması ve çerez tercihinizin hatırlanması için gereklidir; kapatılamaz.',
    analyticsTitle: 'Analitik',
    analyticsDesc:
      'Google Analytics ile hangi sayfaların ziyaret edildiğini istatistiksel olarak ölçmemizi sağlar.',
    marketingTitle: 'Pazarlama',
    marketingDesc:
      'Google Ads reklamlarımızın randevu taleplerine dönüşümünü ölçmemizi ve iletişim bölümündeki Google Haritalar’ın otomatik yüklenmesini sağlar.',
    manage: 'Çerez Tercihleri',
    close: 'Kapat',
  },
  cookiePolicy: {
    metaTitle: 'Çerez Politikası | Prof. Dr. Mustafa Özdemir',
    metaDesc:
      'Prof. Dr. Mustafa Özdemir Muayenehanesi web sitesinde kullanılan çerezler, kullanım amaçları ve çerez tercihlerinizi nasıl yönetebileceğiniz.',
    pageTitle: 'Çerez Politikası',
    pageSubtitle: 'Sitemizde hangi çerezlerin, hangi amaçla ve ne kadar süreyle kullanıldığı',
    manageCta: 'Çerez Tercihlerini Değiştir',
    sections: [
      {
        heading: '1. Çerez Nedir?',
        paragraphs: [
          'Çerezler, ziyaret ettiğiniz web sitesi tarafından tarayıcınıza kaydedilen küçük metin dosyalarıdır. Bu politikada tarayıcı depolama alanı (localStorage / sessionStorage) gibi benzer teknolojiler de çerez kapsamında değerlendirilmektedir.',
        ],
        bullets: [] as string[],
      },
      {
        heading: '2. Zorunlu Çerezler (onay gerektirmez)',
        paragraphs: [
          'Aşağıdaki kayıtlar sitenin çalışması ve tercihlerinizin hatırlanması için kullanılır ve kapatılamaz:',
        ],
        bullets: [
          'clinic_cookie_consent (localStorage): Çerez tercihinizi saklar; siz silene kadar tutulur.',
          'clinic_utm_data (sessionStorage): Siteye hangi kampanya bağlantısıyla geldiğinizi tarayıcı oturumu boyunca saklar; çerez içermez ve tarayıcı kapanınca silinir.',
        ],
      },
      {
        heading: '3. Analitik Çerezler (yalnızca onayınızla)',
        paragraphs: [
          'Google Analytics 4, sayfa ziyaretlerini istatistiksel olarak ölçmek için aşağıdaki çerezleri kullanır:',
        ],
        bullets: [
          '_ga ve _ga_<kimlik>: Ziyaretçileri ayırt etmek için kullanılır; saklama süresi 2 yıldır.',
        ],
      },
      {
        heading: '4. Pazarlama Çerezleri (yalnızca onayınızla)',
        paragraphs: [
          'Google Ads ve Google Etiket Yöneticisi, reklamlarımızın randevu taleplerine dönüşümünü ölçmek için aşağıdaki çerezleri kullanır:',
        ],
        bullets: [
          '_gcl_au: Reklam tıklamasının dönüşümle eşleştirilmesi için kullanılır; saklama süresi 90 gündür.',
        ],
      },
      {
        heading: '5. Üçüncü Taraf İçerikler',
        paragraphs: [
          'İletişim bölümündeki Google Haritalar, çerezleri kabul ettiyseniz (Pazarlama) otomatik olarak, aksi hâlde yalnızca “Haritayı Göster” düğmesine tıkladığınızda yüklenir; bundan önce Google’a hiçbir istek gönderilmez. Sitemizdeki yazı tipleri kendi sunucumuzdan sunulur.',
        ],
        bullets: [] as string[],
      },
      {
        heading: '6. Yurt Dışına Aktarım',
        paragraphs: [
          'Analitik ve pazarlama çerezlerine onay vermeniz hâlinde, bu çerezler aracılığıyla toplanan veriler Google LLC’nin yurt dışındaki sunucularına aktarılabilir. Bu aktarım, 6698 sayılı KVKK’nın 9. maddesi kapsamında açık rızanıza dayanır.',
        ],
        bullets: [] as string[],
      },
      {
        heading: '7. Tercihlerinizi Yönetme',
        paragraphs: [
          'Verdiğiniz onayı dilediğiniz zaman sayfanın altındaki “Çerez Tercihleri” bağlantısından veya aşağıdaki düğmeden geri alabilir ya da değiştirebilirsiniz. Tarayıcınızın ayarlarından da çerezleri silebilir veya engelleyebilirsiniz. Kişisel verilerinize ilişkin haklarınız için KVKK Aydınlatma Metnimizi inceleyebilirsiniz.',
        ],
        bullets: [] as string[],
      },
    ],
  },
};

export type Dictionary = typeof tr;
export default tr;
