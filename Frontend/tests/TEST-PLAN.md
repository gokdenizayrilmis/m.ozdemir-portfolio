# Prof. Dr. Mustafa Özdemir Kliniği — Uçtan Uca (E2E) Test Planı

> **Durum:** v1 — 2026-12-01
> **Araç:** Playwright CLI (`@playwright/cli` 0.1.25, global kurulu) → keşif testleri
> **Sonraki aşama:** `@playwright/test` ile otomatik regresyon testleri (bkz. Bölüm 16)
> **Kapsam:** Public site (TR / EN / AR) + Admin CMS paneli + backend API davranışı (tarayıcı üzerinden)

Bu doküman hem insan test yapan kişi hem de testi yürüten AI ajanı (Claude Code + `playwright-cli` skill'i) için **tek doğruluk kaynağıdır**. Her test turu bu plana göre yürütülür, bulgular Bölüm 14'teki formatta raporlanır.

---

## İçindekiler

1. [Amaç ve başarı kriterleri](#1-amaç-ve-başarı-kriterleri)
2. [Test ortamı](#2-test-ortamı)
3. [Güvenlik ve veri koruma kuralları (ZORUNLU)](#3-güvenlik-ve-veri-koruma-kuralları-zorunlu)
4. [Cihaz, tarayıcı ve çözünürlük matrisi](#4-cihaz-tarayıcı-ve-çözünürlük-matrisi)
5. [Dil (locale) matrisi ve RTL](#5-dil-locale-matrisi-ve-rtl)
6. [Her sayfada uygulanacak genel kontrol listesi](#6-her-sayfada-uygulanacak-genel-kontrol-listesi)
7. [Public site — sayfa sayfa test senaryoları](#7-public-site--sayfa-sayfa-test-senaryoları)
8. [Yönlendirme (routing) ve middleware testleri](#8-yönlendirme-routing-ve-middleware-testleri)
9. [Dönüşüm (WhatsApp / telefon) ve lead takibi](#9-dönüşüm-whatsapp--telefon-ve-lead-takibi)
10. [SEO, meta ve yapılandırılmış veri](#10-seo-meta-ve-yapılandırılmış-veri)
11. [Erişilebilirlik (a11y)](#11-erişilebilirlik-a11y)
12. [Performans ve kaynak sağlığı](#12-performans-ve-kaynak-sağlığı)
13. [Admin CMS paneli](#13-admin-cms-paneli)
14. [Bulgu raporlama formatı ve önem dereceleri](#14-bulgu-raporlama-formatı-ve-önem-dereceleri)
15. [Yürütme sırası (fazlar)](#15-yürütme-sırası-fazlar)
16. [Otomasyona geçiş (`@playwright/test`)](#16-otomasyona-geçiş-playwrighttest)
17. [Playwright CLI komut referansı](#17-playwright-cli-komut-referansı)
18. [Ekler: referans tablolar](#18-ekler-referans-tablolar)

---

## 1. Amaç ve başarı kriterleri

### 1.1 Amaç
- Public sitenin **üç dilde** (TR, EN, AR) ve **masaüstü / tablet / mobil** görünümlerde doğru çalıştığını doğrulamak.
- Görsel/yerleşim (layout) hatalarını, çeviri eksiklerini, RTL bozulmalarını, kırık linkleri, konsol hatalarını ve başarısız API çağrılarını tespit etmek.
- Admin panelinin temel akışlarının (giriş, listeleme, modal açma, çeviri sekmeleri, filtreler) bozulmadığını doğrulamak.
- Bulguları, daha sonra otomatik testlere dönüştürülebilecek şekilde **tekrarlanabilir adımlarla** kayıt altına almak.

### 1.2 Başarı kriterleri (bir tur "geçti" sayılır, eğer)
- [ ] Hiçbir sayfada **P0/P1** bulgu yok (bkz. Bölüm 14.2).
- [ ] Tüm public sayfalarda konsolda **error** seviyesinde mesaj yok (hydration hatası dahil).
- [ ] Tüm sayfalar beklenen HTTP durumunu döndürüyor (200 / 308 / 404 — Bölüm 8).
- [ ] Hiçbir görünümde yatay kaydırma (horizontal overflow) yok.
- [ ] `/en` ve `/ar` sayfalarında arayüz metinlerinde Türkçe kalıntı yok (içerik çevirisi eksikse ayrıca listelenir — bkz. 5.4).
- [ ] `/ar` sayfalarında `dir="rtl"` ve `lang="ar"` doğru, yerleşim aynalanmış.
- [ ] Admin girişi, listeleme ve modal akışları hatasız.

### 1.3 Kapsam dışı (bu turda)
- Gerçek cihaz testleri (iOS/Android fiziksel cihaz) — emülasyon yeterli kabul edilir.
- Yük / stres testi (rate limit'e kasıtlı yüklenme yapılmaz).
- Production (`drmustafaozdemir.com`) ortamına **hiçbir test yapılmaz**.
- Üçüncü taraf servislerin (WhatsApp, Google Maps, GTM/GA4) kendi işlevleri.
- Backend birim testleri (xUnit vb.) — ayrı bir iş kalemi.

---

## 2. Test ortamı

### 2.1 Servisler

| Servis | Adres | Başlatma | Not |
|---|---|---|---|
| Frontend (Next.js 15) | `http://localhost:3000` | `cd Frontend && npm run dev` | Dev modunda sol altta Next.js "N" göstergesi görünür; kırmızı rozet = hata |
| Backend (.NET Web API) | `http://localhost:5145` (HTTP) / `https://localhost:7290` | Visual Studio veya `dotnet run --project Backend/Presentation/Clinic.WebAPI` | `ASPNETCORE_ENVIRONMENT=Development` |
| API taban yolu | `http://localhost:5145/api` | — | `NEXT_PUBLIC_API_URL` ile override edilir |
| Veritabanı | MongoDB | — | Koleksiyonlar: `categories`, `treatments`, `blog_posts`, `site_settings`, `leads`, `admin_users`, `refresh_tokens` |
| Medya | `http://localhost:5145/uploads/**` | — | Backend `wwwroot/uploads` |
| Statik görseller | `/clinic/*`, `/corporate/*` | — | `Frontend/public` altında; middleware bu yolları atlar |

### 2.2 Ön koşul kontrolü (her turdan önce)

```bash
curl -s -o /dev/null -w "frontend %{http_code}\n" http://localhost:3000/
curl -s -o /dev/null -w "backend  %{http_code}\n" http://localhost:5145/api/categories
curl -s -o /dev/null -w "settings %{http_code}\n" http://localhost:5145/api/settings
```
Üçü de `200` değilse test **başlatılmaz**, kullanıcıya bildirilir.

### 2.3 Ortam değişkenleri (değerler asla rapora/loga yazılmaz)

| Değişken | Dosya | Kullanım |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `Frontend/.env.local` | API adresi |
| `NEXT_PUBLIC_SITE_URL` | `Frontend/.env.local` | canonical / hreflang / sitemap mutlak URL'leri |
| `REVALIDATION_SECRET` | `Frontend/.env.local` | `/api/revalidate` |
| `INTERNAL_API_KEY` | `Frontend/.env.local` | SSR isteklerinin backend rate limit'inden muaf tutulması |
| `NEXT_PUBLIC_ALLOW_INDEXING` | (opsiyonel) | `robots.txt` davranışı |
| `E2E_ADMIN_EMAIL` | `Frontend/.env.test.local` (**git'e girmez**) | Admin test kullanıcısı |
| `E2E_ADMIN_PASSWORD` | `Frontend/.env.test.local` (**git'e girmez**) | Admin test şifresi |

> `.env.test.local` kök `.gitignore` tarafından zaten yok sayılıyor. Kimlik bilgileri **bu dokümana, rapora, ekran görüntüsüne veya commit'e asla yazılmaz.**

### 2.4 Dev vs. production benzeri mod
- **Keşif turları:** `npm run dev` üzerinde yapılır (hızlı, hata overlay'i görünür).
- **Performans ve son kontrol turu:** `npm run build && npm run start` üzerinde tekrarlanır. Dev modunda ölçülen performans değerleri gerçekçi değildir, yalnızca kıyas amaçlı not edilir.

### 2.5 Çıktı klasörleri

| Klasör | İçerik | Git |
|---|---|---|
| `.playwright-cli/` (repo kökü) | CLI'ın ham snapshot, konsol ve ağ logları | Yok sayılır |
| `.playwright-cli/auth/admin.json` | Admin oturum durumu (storage state) | Yok sayılır, **gizli** |
| `Frontend/tests/exploratory-reports/YYYY-MM-DD/` | Tur raporu (`REPORT.md`) + ekran görüntüleri | Yok sayılır (varsayılan) |

---

## 3. Güvenlik ve veri koruma kuralları (ZORUNLU)

Bu kurallar her fazda geçerlidir. İhlal eden adım **çalıştırılmaz**, kullanıcıya sorulur.

1. **Yalnızca localhost.** `localhost:3000` ve `localhost:5145` dışındaki hiçbir siteye test trafiği gönderilmez. Dış linkler (wa.me, tel:, Google Maps, sosyal medya) **tıklanmaz**, yalnızca `href` değerleri doğrulanır.
2. **Admin'de yazma yasak (varsayılan).** Kayıt oluşturma, düzenleyip kaydetme, silme, yayın durumunu değiştirme (`toggle-publish`), ayarları kaydetme, medya yükleme/silme, şifre değiştirme **yapılmaz.** Modallar açılır, incelenir, **"İptal"/kapat** ile kapatılır.
3. **Yazma testleri yalnızca Faz 6'da ve kullanıcının açık onayı ile** yapılır; yalnızca `E2E-TEST-` önekli kayıtlar üzerinde çalışılır ve tur sonunda temizlenir (bkz. 13.9).
4. **Lead kayıtları gerçek olarak test edilir (karar: 2026-12-01).** WhatsApp/telefon tıklamaları `POST /api/leads/track-click` ile veritabanına gerçek kayıt yazar; bu kayıtların **gerçekten gittiği** doğrulanır (istek, yanıt kodu, gövde ve admin dashboard'a yansıması). Test trafiği ayırt edilebilsin diye tıklamalar `utm_source=e2e-test` parametresiyle yapılır. `leads-track` limiti 8/dk olduğundan tıklamalar aralıklı yapılır.
5. **Login denemesi bütçesi.** Backend login rate limit'i **5 istek/dakika**'dır. Bir turda en fazla **3 login denemesi** yapılır (1 hatalı şifre testi + 1 başarılı giriş + 1 yedek). Sonrasında oturum `state-save` / `state-load` ile tekrar kullanılır.
6. **Rate limit'e yüklenme yok.** `429` görülürse 60 sn beklenir, bulgu olarak not edilir, döngü tekrar edilmez.
7. **Analitik kirliliği.** GTM/GA4 kimlikleri backend `site_settings` üzerinden geliyorsa test trafiği analitiğe düşebilir. Turun başında `requests` çıktısında `googletagmanager.com` / `google-analytics.com` istekleri kontrol edilir; varsa `route` ile engellenir (bkz. 9.3).
8. **Gizli bilgi sızdırma yok.** Token, cookie değerleri, `.env` değerleri, şifreler rapora yazılmaz; ekran görüntüsü alınırken şifre alanı dolu bırakılmaz.
9. **Kalıcı profil yok.** Tarayıcı varsayılan olarak bellek içi profille açılır (`--persistent` kullanılmaz); her tur temiz başlar.

---

## 4. Cihaz, tarayıcı ve çözünürlük matrisi

### 4.1 Görünüm (viewport) seti

| Kod | Ad | Boyut | Tarayıcı / emülasyon | Neden kritik |
|---|---|---|---|---|
| **D1** | Geniş masaüstü | 1920×1080 | Chrome | Ana tasarım çözünürlüğü (kullanıcının ekran görüntüsü) |
| **D2** | Standart masaüstü | 1440×900 | Chrome | En yaygın dizüstü |
| **D3** | Küçük dizüstü | 1366×768 | Chrome | Hero yüksekliği, ekrana sığma |
| **D4** | Kırılma noktası (lg) | 1280×800 | Chrome | `xl:` sınıflarının devreye girdiği sınır |
| **D5** | Kırılma noktası (lg alt sınır) | **1024×768** | Chrome | Masaüstü menü burada açılıyor (`hidden lg:flex`); 9 menü öğesi + dil seçici + logo → **taşma riski en yüksek** |
| **T1** | Tablet dikey | 768×1024 | Chrome (iPad emülasyonu) | Mobil menü + geniş içerik |
| **T2** | Tablet yatay | 1023×768 | Chrome | lg'nin hemen altı: mobil menü geniş ekranda |
| **M1** | iPhone | `--device="iphone 15"` | **WebKit** | Safari motoru, sticky bar, safe-area |
| **M2** | Android | `--device="pixel 7"` veya `--mobile` | Chrome | Android Chrome |
| **M3** | Küçük telefon | 360×740 | Chrome | Yaygın düşük çözünürlük |
| **M4** | En dar | 320×568 | Chrome | iPhone SE 1. nesil; taşma testi |

### 4.2 Öncelik
- **Her sayfa:** D1, D5, M1, M3 (zorunlu çekirdek set)
- **Ana sayfa + kritik akışlar:** tüm matris
- **Admin:** D2 + M2 (admin mobil kullanımı ikincil)

### 4.3 Ek emülasyonlar (Faz 5'te, ana sayfa + 1 tedavi sayfası)
- `set-reduced-motion reduce` → animasyonlar (motion) kapanıyor mu, içerik görünür mü?
- `set-color-scheme dark` → site koyu modu desteklemiyorsa bile okunabilirlik bozulmamalı.
- `set-forced-colors active` → Windows yüksek kontrast modu.
- `network-state-set offline` (sayfa yüklendikten sonra) → istemci tarafı hata yönetimi.

---

## 5. Dil (locale) matrisi ve RTL

### 5.1 URL yapısı (middleware'e göre)

| Dil | Kök URL | Örnek iç sayfa | `<html lang>` | `dir` |
|---|---|---|---|---|
| TR (varsayılan) | `/` | `/blog`, `/kategori/dermatoloji`, `/<tedavi-slug>` | `tr` | `ltr` |
| EN | `/en` | `/en/blog`, `/en/kategori/dermatoloji` | `en` | `ltr` |
| AR | `/ar` | `/ar/blog`, `/ar/kategori/dermatoloji` | `ar` | `rtl` |

> TR için önek kullanılmaz; `/tr` ve `/tr/*` **308** ile öneksiz adrese yönlenir.

### 5.2 Dil değiştirici testleri (her sayfa tipinde)
- [ ] Masaüstü header'daki TR | EN | AR hapı görünür ve aktif dil vurgulu (`aria-current="true"`).
- [ ] Mobil header'daki küçük hap + mobil menüdeki dil şeridi (yerel adlarla: Türkçe / English / العربية) çalışıyor.
- [ ] Dil değiştirince **aynı sayfanın** diğer dildeki karşılığına gidiliyor (ör. `/kategori/lazer` → `/en/kategori/lazer`), ana sayfaya atmıyor.
- [ ] Hash'li konumda (ör. `/#iletisim`) dil değişince davranış tutarlı.
- [ ] Linklerde `hrefLang` özniteliği var.
- [ ] Dil değişiminde konsolda hata / hydration uyarısı yok.

### 5.3 RTL (yalnızca `/ar`) kontrol listesi
- [ ] `document.documentElement.dir === 'rtl'` ve `lang === 'ar'`.
- [ ] Header: logo sağda, menü sırası aynalanmış; dropdown paneli (`start-0`) tetikleyicinin sağ kenarına hizalı ve ekrandan taşmıyor.
- [ ] Yön okları (`ArrowRight`, `ChevronRight`, `ArrowLeft`) `rtl:rotate-180` ile ters çevrilmiş — breadcrumb, "Tümünü gör", "geri" linkleri.
- [ ] Metin hizası sağa; listeler, FAQ akordeon ikonları, kart içerikleri aynalanmış.
- [ ] Telefon numaraları, tarihler, sayılar (`30+ yıl` vb.) bozuk sırada görünmüyor (bidi karışıklığı yok).
- [ ] Mobil menüde girinti çizgisi (`border-s-2`, `ps-3`) sağ tarafta.
- [ ] Sabit WhatsApp yüzen butonu ve sticky mobil bar RTL'de içerikle çakışmıyor.
- [ ] Arapça font yükleniyor, karakterler kare/kutu (tofu) olarak görünmüyor.
- [ ] Galeri lightbox'ında ok tuşları RTL'de mantıklı yönde çalışıyor (← / → beklentisi not edilir).
- [ ] Footer kolonları aynalanmış.

### 5.4 Çeviri bütünlüğü
- **Arayüz metinleri** (`src/i18n/dictionaries/{tr,en,ar}.ts`): `/en` ve `/ar` sayfalarında Türkçe arayüz metni kalmamalı.
  - Sezgisel kontrol: `eval` ile görünür metinde Türkçeye özgü karakterler (`ğ ş ı İ ç ö ü Ğ Ş Ç Ö Ü`) aranır; eşleşmeler tek tek incelenir (özel isimler — "Özdemir", "Bakırköy", "Ataköy" — muaf).
- **İçerik metinleri** (tedavi, kategori, blog, ayarlar — backend `translations` alanı): çeviri yoksa sistem **Türkçe içeriğe geri düşer** (`localize-entities.ts`). Bu bir hata değil ama **"çevirisi eksik içerik" listesi** olarak raporlanır (hangi slug, hangi dil, hangi alan: title / summary / htmlContent / faqs / seo).
- Kategori başlıklarında dictionary'deki `categoryFallbacks` devreye giriyor mu kontrol edilir.
- Sayfa `<title>` ve `meta description` her dilde kendi dilinde mi?
- Bilinen şüpheli: `AppointmentForm.tsx` sabit Türkçe metin içeriyor; şu an hiçbir sayfada kullanılmıyor (ölü kod) — kullanılmaya başlanırsa çeviri hatası olur. Rapora "bilgi" olarak eklenir.

---

## 6. Her sayfada uygulanacak genel kontrol listesi

Aşağıdaki kontroller **her sayfa × her dil × çekirdek cihaz setinde** (D1, D5, M1, M3) uygulanır.

### 6.1 Yükleme ve sağlık
- [ ] Sayfa beklenen HTTP kodunu döndürüyor (genelde 200).
- [ ] `console error` → 0 mesaj. `console warning` → listelenir (özellikle React hydration, `key` uyarıları, Next `<Image>` uyarıları).
- [ ] Next.js dev göstergesinde kırmızı hata rozeti yok.
- [ ] `requests` → 4xx/5xx yanıt yok (favicon dahil). Başarısız görsel/video istekleri listelenir.
- [ ] Sayfa başlığı (`document.title`) boş değil, doğru dilde, şablona uygun.

### 6.2 Yerleşim (layout)
- [ ] **Yatay taşma yok:** `eval "document.documentElement.scrollWidth > window.innerWidth"` → `false`.
- [ ] Taşma varsa sorumlu elemanı bul (bkz. 17.6'daki taşma bulucu script).
- [ ] Sabit header içeriği örtmüyor (ilk başlık/hero metni header altında kalmıyor; hash ile gelinen bölümlerde başlık görünür).
- [ ] Header şeffaf→opak geçişi: ana sayfada en üstte şeffaf, 30px kaydırınca beyaz arka plan; diğer sayfalarda baştan opak. Şeffaf durumda yazılar okunabilir.
- [ ] Metinler taşmıyor / kesilmiyor (özellikle uzun Arapça ve İngilizce başlıklar, menü öğeleri).
- [ ] Görseller oranı bozulmadan yükleniyor, kırık görsel ikonu yok, `alt` metni var.
- [ ] Butonlar en az ~44×44px dokunma alanına sahip (mobil).
- [ ] Yüzen WhatsApp butonu, sticky mobil bar ve footer birbirini / içerik CTA'larını örtmüyor.
- [ ] Z-index sorunları: dropdown'lar, mobil menü, lightbox, modal en üstte.

### 6.3 Etkileşim
- [ ] Tüm iç linkler doğru dile yerelleştirilmiş (`/en` sayfasında linkler `/en/...` ile başlıyor; TR'de önek yok).
- [ ] Kırık iç link yok: sayfadaki tüm `a[href^="/"]` toplanır, benzersiz olanlar `curl` ile HTTP kodu kontrol edilir.
- [ ] `tel:` linkleri doğru formatlı numara içeriyor.
- [ ] `https://wa.me/...` / WhatsApp linkleri doğru numara ve **sayfanın diline uygun** ön tanımlı mesaj içeriyor (`text=` parametresi).
- [ ] Klavye ile `Tab` gezintisi mantıklı sırada, odak görünür.

### 6.4 Kanıt
- Her sayfa × dil × çekirdek cihaz için **tam sayfa olmayan** (ilk ekran) bir ekran görüntüsü; hata varsa ilgili elemanın ekran görüntüsü.
- Dosya adı formatı: `{sayfa}_{dil}_{cihaz}[_{bulgu-id}].png` → ör. `home_ar_M1.png`, `kategori-lazer_en_D5_BUG-007.png`.

---

## 7. Public site — sayfa sayfa test senaryoları

> Gerçek slug'lar test başında API'den çekilir:
> `curl -s http://localhost:5145/api/categories`, `/api/treatments`, `/api/blogs`
> Her tipten **en az 2 örnek** (biri en uzun içerikli, biri en kısa) + mümkünse çevirisi eksik olan bir örnek seçilir.

### 7.1 Ana sayfa — `/`, `/en`, `/ar`

Bölüm sırası: **Hero → Uzmanlık Alanları (`#uzmanlik-alanlari`) → Hakkımda (`#hakkimda`) → Klinik Öne Çıkanlar → Klinik Galeri (`#klinik-galeri`) → Sağlık Turizmi (`#saglik-turizmi`) → İletişim (`#iletisim`)** + Footer.

**HP-01 Header (masaüstü)**
- [ ] Logo görünür, tıklanınca ana sayfadaysa en üste yumuşak kaydırıyor, başka sayfadaysa ana sayfaya gidiyor.
- [ ] Menü öğeleri: Anasayfa, Hakkımızda, Kliniğimiz, Dermatoloji ▾, Kozmetik Dermatoloji ▾, Saç Hastalıkları ▾, Lazer ▾, Makaleler, İletişim + dil seçici.
- [ ] D5 (1024px) ve D4 (1280px) genişliğinde menü tek satıra sığıyor, logo veya dil seçici ile çakışmıyor.
- [ ] "Hakkımızda", "Kliniğimiz", "İletişim" tıklanınca ilgili bölüme kayıyor, bölüm başlığı sabit header altında kalmıyor.

**HP-02 Branş dropdown'ları (4 adet × 3 dil)**
- [ ] Hover ile açılıyor, fareyle panelin içine geçerken kapanmıyor (tetikleyici ile panel arasında boşluk yüzünden kapanma olmamalı).
- [ ] Panel başlığında kategori tam adı + "Tümünü gör" linki → `/kategori/{slug}`.
- [ ] Tedavi listesi `displayOrder`'a göre sıralı; 8'den fazla tedavi varsa 2 kolon (520px), değilse tek kolon.
- [ ] Uzun tedavi adları `truncate` ile kesiliyor ama okunabilir; panel ekranın sağ (LTR) / sol (RTL) kenarından taşmıyor — **özellikle en sağdaki "Lazer" dropdown'u 2 kolonluysa D5'te.**
- [ ] Tedavisi olmayan branşta "{branş} ... keşfet" yedek linki görünüyor.
- [ ] Panel içindeki her tedavi linki doğru `/{slug}` adresine gidiyor (yerelleştirilmiş).
- [ ] **Klavye erişimi:** Branş linkine `Tab` ile gelindiğinde dropdown açılıyor mu? (Kod yalnızca `onMouseEnter` kullanıyor → muhtemelen açılmıyor; a11y bulgusu olarak raporlanır.)

**HP-03 Header (mobil / tablet)**
- [ ] Sağ üstte: dil hapı, telefon ikonu, hamburger. Logo ile çakışma yok (M4 320px'te kritik).
- [ ] Hamburger → menü açılıyor, ikon X'e dönüyor, `max-h-[82vh]` içinde kaydırılabiliyor.
- [ ] Branş satırındaki ▾ butonu alt listeyi açıp kapatıyor (`aria-expanded` değişiyor); branş adı linki kategori sayfasına gidiyor.
- [ ] Menüdeki linke tıklanınca menü kapanıyor.
- [ ] Menü açıkken header opak (şeffaf değil).
- [ ] Menü altındaki "Bizi arayın" / "WhatsApp" butonları görünür (tıklama kuralları: Bölüm 9).
- [ ] Menü açıkken arka plan kaydırılabiliyor mu? (Body scroll lock yoksa not edilir — UX bulgusu.)

**HP-04 Hero**
- [ ] Başlık 3 satır ("Cildinize Değer Verin / Sağlıklı ve Pürüzsüz Bir / Cilt Hayal Değil"), açıklama, imza ("Prof. Dr. Mustafa Özdemir"), iki CTA butonu.
- [ ] D1/D3'te doktor görseli ile metin çakışmıyor; M1/M3'te görsel ve metin okunabilir kontrastta.
- [ ] "WhatsApp ile Randevu Al" → `href` doğrulaması (Bölüm 9).
- [ ] "Tedavi & Uzmanlık Alanlarımız ↓" → `#uzmanlik-alanlari` bölümüne kaydırıyor.
- [ ] EN/AR'de hero metinleri çevrilmiş; AR'de metin bloğu sağa hizalı ve görselle yer değiştirmiş/uyumlu.
- [ ] Hero görseli LCP elemanı: hızlı yükleniyor, `priority`/`fetchPriority` var.

**HP-05 Uzmanlık Alanları (TreatmentsShowcase)**
- [ ] Kategoriler ve tedavi kartları listeleniyor; kategori sekmesi/filtresi varsa her biri çalışıyor.
- [ ] Kart linkleri doğru tedavi sayfasına gidiyor.
- [ ] Kart görselleri/ikonları yükleniyor; kart yükseklikleri tutarlı.
- [ ] Mobilde yatay kaydırma kullanılıyorsa sayfa genelinde taşma yaratmıyor.

**HP-06 Hakkımda (DoctorAboutSection)**
- [ ] Biyografi metni, istatistik sayaçları (yıl, yayın vb.) doğru ve dilde.
- [ ] Sertifika görselleri (Sağlık Bakanlığı, Health Türkiye) yükleniyor; tıklanınca lightbox açılıyorsa → HP-08 kontrolleri.

**HP-07 Klinik Öne Çıkanlar**
- [ ] Kartlar, ikonlar, metinler; ayarlardan gelen veriler (adres, çalışma saatleri vb.) doğru.

**HP-08 Klinik Galeri (`#klinik-galeri`)**
- [ ] Bento grid: 6 fotoğraf (giriş, resepsiyon, bekleme salonu, muayene odası, dermatoskopi, lazer odası) + klinik tanıtım videosu (`/clinic/clinic-tour.mp4`).
- [ ] Görsele tıklama → lightbox açılıyor; `Escape` kapatıyor; `←`/`→` ile gezinme; kapat butonu; arka plan tıklaması kapatıyor mu?
- [ ] Lightbox açıkken arka plan kaydırması kilitli; açılıp kapanınca **arka plan renginin kahverengiye dönmesi** gibi kalıcı overlay kalıntısı yok (geçmişte raporlanmış bir hata — regresyon kontrolü).
- [ ] Video: poster görünür, oynatılabiliyor, `muted`/`playsInline` (iOS'ta tam ekrana zorlamıyor — M1'de kontrol), otomatik oynatma varsa sessiz.
- [ ] Mobilde grid tek/çift kolona düzgün iniyor.

**HP-09 Sağlık Turizmi (`#saglik-turizmi`)**
- [ ] İçerik özellikle EN/AR'de tam çevrilmiş (hedef kitle yabancı hasta).
- [ ] Health Türkiye sertifika görseli yükleniyor.

**HP-10 İletişim (`#iletisim`)**
- [ ] Adres, telefon(lar), WhatsApp, çalışma saatleri, harita (iframe/link) görünür.
- [ ] Harita iframe'i varsa yükleniyor ve mobilde taşmıyor; harita linki doğru konuma işaret ediyor (tıklanmaz, `href` kontrol).
- [ ] Telefon/WhatsApp butonları → Bölüm 9.

**HP-11 Footer**
- [ ] Linkler (kategoriler, KVKK, blog, iletişim) çalışıyor ve yerelleştirilmiş.
- [ ] "Son güncelleme" tarihi (site geneli `siteLastUpdatedAt`) görünüyor ve dilin formatında.
- [ ] Telif yılı güncel.
- [ ] Mobilde sticky bar footer'ın son satırını örtmüyor (footer altına yeterli boşluk).

**HP-12 Sticky mobil bar + yüzen WhatsApp butonu**
- [ ] Yalnızca mobil/tablette görünüyor (masaüstünde yüzen buton davranışı ayrıca not edilir).
- [ ] Kaydırma sırasında sabit; iOS (M1) alt güvenli alana (home indicator) taşmıyor.
- [ ] Mobil menü açıkken / lightbox açıkken üstte kalıp etkileşimi engellemiyor.

### 7.2 Kategori sayfası — `/kategori/{slug}` (4 ana branş + varsa diğerleri)
Ana branşlar: `dermatoloji`, `kozmetik-dermatoloji`, `sac-hastaliklari`, `lazer`.

- [ ] **CAT-01** Breadcrumb: Anasayfa › {Kategori}; RTL'de ok yönü ters.
- [ ] **CAT-02** Kategori başlığı ve açıklaması dilde (çeviri yoksa `categoryFallbacks` veya TR).
- [ ] **CAT-03** `TreatmentCard` ızgarası: yalnızca **yayınlanmış** tedaviler; kartlar tıklanabilir; boş kategori durumunda anlamlı boş mesaj.
- [ ] **CAT-04** Mevcut olmayan slug → **404** (`/kategori/olmayan-kategori`) ve 404 sayfasında dil/header düzgün.
- [ ] **CAT-05** Header'daki dropdown'da ilgili branş aktif/vurgulu mu (varsa).
- [ ] **CAT-06** Kart sayısı ile header dropdown'undaki tedavi sayısı tutarlı.

### 7.3 Tedavi detay sayfası — `/{slug}`
- [ ] **TRT-01** Breadcrumb: Anasayfa › {Kategori} › {Tedavi}; linkler çalışıyor.
- [ ] **TRT-02** Başlık, özet, HTML içerik (`htmlContent`) doğru render ediliyor: başlık hiyerarşisi (h2/h3), listeler, tablolar, görseller; HTML içerikteki görseller taşmıyor (mobil), iç linkler yerelleştirilmiş.
- [ ] **TRT-03** **Masaüstü sol menü:** aynı kategorideki diğer tedaviler listeleniyor, aktif tedavi vurgulu, tıklayınca geçiş yapılıyor.
- [ ] **TRT-04** **Mobil kategori menüsü** (`TreatmentMobileCategoryMenu`): açılıyor/kapanıyor, aynı kategori tedavileri listeleniyor, geçiş çalışıyor.
- [ ] **TRT-05** **SSS akordeonu** (`FaqAccordion`): her soru açılıp kapanıyor, `aria-expanded` doğru, aynı anda birden fazla açık kalma davranışı tutarlı; EN/AR'de SSS çevrilmiş mi (yoksa TR'ye düşüyor mu — 5.4 listesine).
- [ ] **TRT-06** Yan / alt CTA kartı (`ContactActionButtons`) → Bölüm 9; WhatsApp mesajında tedavi adı geçiyor mu.
- [ ] **TRT-07** Tıbbi uyarı kutusu (`ShieldAlert` ikonlu) görünüyor ve dilde.
- [ ] **TRT-08** "İçerik güncelleme tarihi" görünüyor ve dil formatında.
- [ ] **TRT-09** JSON-LD (`MedicalProcedure` / `FAQPage` vb.) geçerli JSON (Bölüm 10).
- [ ] **TRT-10** Olmayan slug (`/olmayan-tedavi-xyz`) → **404**; `notFound` metadata başlığı dilde.
- [ ] **TRT-11** Yayında olmayan bir tedavinin slug'ı public'te → **404** (slug admin listesinden salt-okunur alınır).
- [ ] **TRT-12** Uzun içerikte okuma deneyimi: sabit header içerik çapalarını örtmüyor, sol menü sticky ise footer'a çarpmıyor.

### 7.4 Blog listesi — `/blog`
- [ ] **BL-01** Breadcrumb + sayfa başlığı ("Makaleler") + rozet.
- [ ] **BL-02** `BlogListSection`: yalnızca yayınlanmış yazılar, tarih sırası (yeni → eski), kapak görseli, başlık, özet, tarih, okuma süresi.
- [ ] **BL-03** Etiket/kategori filtresi (backend'den dinamik — ör. "Health Turkey") varsa: her filtre çalışıyor, sayaçlar doğru, boş filtrede boş durum mesajı.
- [ ] **BL-04** Sayfalama/"daha fazla yükle" varsa çalışıyor.
- [ ] **BL-05** Tarih formatı dile uygun (TR: `1 Aralık 2026`, EN: `December 1, 2026`, AR: Arapça ay adları / rakam tercihi tutarlı).

### 7.5 Blog detay — `/blog/{slug}`
- [ ] **BD-01** Breadcrumb: Anasayfa › Makaleler › {Başlık}.
- [ ] **BD-02** Başlık, yayın tarihi (📅), okuma süresi (⏱), kapak görseli, HTML içerik.
- [ ] **BD-03** Masaüstü yan menü: diğer makaleler listesi, aktif makale vurgulu.
- [ ] **BD-04** `BlogMobileArticleMenu`: mobilde açılıp kapanıyor, geçiş yapılıyor.
- [ ] **BD-05** "Tüm makalelere dön" linki (`ArrowLeft`, RTL'de ters).
- [ ] **BD-06** İki adet CTA bloğu (`ContactActionButtons`) → Bölüm 9.
- [ ] **BD-07** Tıbbi uyarı kutusu.
- [ ] **BD-08** JSON-LD `BlogPosting`/`Article` geçerli; `datePublished`, `dateModified` dolu.
- [ ] **BD-09** Olmayan slug → **404**.

### 7.6 KVKK — `/kvkk`
- [ ] **KV-01** Metin tam, başlıklar hiyerarşik, dilde (EN/AR çevirisi var mı? yoksa rapora).
- [ ] **KV-02** Uzun metin mobilde okunabilir, satır uzunluğu makul.
- [ ] **KV-03** Footer'dan erişilebilir.

### 7.7 404 sayfası
- [ ] **NF-01** `/olmayan-sayfa`, `/en/olmayan-sayfa`, `/ar/olmayan-sayfa`, `/blog/olmayan`, `/kategori/olmayan` → HTTP **404**.
- [ ] **NF-02** 404 sayfası header/footer ile mi geliyor yoksa çıplak Next.js varsayılanı mı? (Projede özel `not-found.tsx` yok → çıplak/varsayılan sayfa muhtemel; UX bulgusu olarak not.)
- [ ] **NF-03** 404'te dil doğru (`/ar/...` için Arapça + RTL).

### 7.8 Sistem dosyaları
- [ ] **SYS-01** `/robots.txt`: `NEXT_PUBLIC_ALLOW_INDEXING !== 'true'` ise `Disallow: /` (dev'de beklenen); `true` ise `/admin`, `/api/*` disallow + sitemap satırı.
- [ ] **SYS-02** `/sitemap.xml`: 200, geçerli XML; giriş sayısı = **(3 statik + kategori sayısı + yayınlı tedavi sayısı + yayınlı blog sayısı) × 3 dil**; her girişte `xhtml:link` alternates (tr, en, ar, x-default).
- [ ] **SYS-03** `/icon.png`, `/apple-icon.png`, favicon 200.
- [ ] **SYS-04** `/api/revalidate` — GET/izinsiz POST → yetkisiz yanıt (401/403/405); **geçerli secret ile çağrılmaz.**

---

## 8. Yönlendirme (routing) ve middleware testleri

`curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" <url>` ile (tarayıcı gerekmez):

| # | İstek | Beklenen |
|---|---|---|
| RT-01 | `/` | 200 (içeride `/tr`'ye rewrite) |
| RT-02 | `/tr` | **308** → `/` |
| RT-03 | `/tr/blog` | **308** → `/blog` |
| RT-04 | `/tr/kategori/lazer` | **308** → `/kategori/lazer` |
| RT-05 | `/en`, `/ar` | 200 |
| RT-06 | `/en/blog`, `/ar/blog` | 200 |
| RT-07 | `/fr` | 404 (slug olarak tedavi aranır, bulunamaz) |
| RT-08 | `/EN`, `/Ar` (büyük harf) | Davranış not edilir (muhtemelen 404) |
| RT-09 | `/blog/` (sondaki slash) | Next varsayılanı: 308 → `/blog` |
| RT-10 | `/admin` (girişsiz) | Sayfa yüklenir, istemci tarafında `/admin/login`'e yönlenir |
| RT-11 | `/admin/login` | 200 |
| RT-12 | `/clinic/reception-desk.jpg`, `/corporate/logo.png` | 200, locale rewrite yapılmıyor |
| RT-13 | `/?utm_source=e2e&utm_medium=test&utm_campaign=plan` | 200; `sessionStorage.clinic_utm_data` doldu (tarayıcıda) |
| RT-14 | `/#iletisim` başka sayfadan link ile | Ana sayfa açılıp `#iletisim`'e kayıyor |
| RT-15 | Rezerve slug'lar (`/health`, `/login`, `/settings`) | 404 (tedavi slug'ı olamaz) |
| RT-16 | Çift önek `/en/ar`, `/ar/en/blog` | 404 |

---

## 9. Dönüşüm (WhatsApp / telefon) ve lead takibi

### 9.1 Bileşenler
`ContactActionButtons` (hero, iletişim, tedavi, blog, mobil menü), `TrackedPhoneLink`, `StickyMobileBar`, yüzen WhatsApp butonu, header telefon ikonu.

### 9.2 Tıklamadan yapılan doğrulamalar (her yerde)
- [ ] WhatsApp `href` → `https://wa.me/{numara}?text=...` (veya `api.whatsapp.com`); numara ayarlardaki `whatsAppNumber` ile aynı (varsayılan `905522656436`).
- [ ] `text` parametresi decode edildiğinde **sayfanın dilinde** ve bağlama uygun (tedavi sayfasında tedavi adı geçiyor).
- [ ] `tel:` → `formatPhoneNumber` sonucu, boşluksuz `+90...` formatında.
- [ ] WhatsApp linkleri `target="_blank"` + `rel="noopener noreferrer"`.

### 9.3 Tıklama testi (lead kaydı OLUŞTURMADAN)
1. Önce mock kur:
   ```bash
   playwright-cli route "**/api/leads/track-click" --status=204
   playwright-cli route "**/googletagmanager.com/**" --status=204
   playwright-cli route "**/google-analytics.com/**" --status=204
   playwright-cli route-list
   ```
2. Dış sayfaya gitmeyi önlemek için: WhatsApp linki yeni sekmede açılırsa sekme hemen kapatılır (`tab-list` → `tab-close`); `tel:` tıklaması masaüstünde bir şey yapmaz.
3. Tıkla, sonra `requests` ile **track-click isteğinin mock tarafından karşılandığını (204) doğrula**. `navigator.sendBeacon` mock'lanamıyorsa (istek backend'e ulaşmışsa) **testi durdur**, bulgu/bilgi olarak raporla ve kalan tıklama testlerini atla.
4. Doğrulanacaklar:
   - [ ] İstek gövdesi: `conversionType` (`WhatsAppClick` / `PhoneClick`), `sourcePageSlug` (mevcut sayfa yolu), UTM alanları (RT-13'te set edildiyse dolu, değilse boş/`direct`).
   - [ ] `dataLayer`'a `whatsapp_conversion` / `phone_conversion` olayı itildi (`eval "JSON.stringify(window.dataLayer?.slice(-1))"`).
   - [ ] 5 sn içinde aynı butona ikinci tıklama **ikinci istek üretmiyor** (CLICK_COOLDOWN_MS = 5000).

---

## 10. SEO, meta ve yapılandırılmış veri

Her sayfa tipi × 3 dil için `eval` ile toplanır:

```js
() => ({
  title: document.title,
  description: document.querySelector('meta[name="description"]')?.content,
  canonical: document.querySelector('link[rel="canonical"]')?.href,
  hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(l => l.hreflang + '=' + l.href),
  ogLocale: document.querySelector('meta[property="og:locale"]')?.content,
  ogImage: document.querySelector('meta[property="og:image"]')?.content,
  h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()),
  lang: document.documentElement.lang, dir: document.documentElement.dir,
  jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent)['@type'] } catch { return 'INVALID_JSON' } }),
  imgsWithoutAlt: [...document.images].filter(i => !i.alt).map(i => i.src).slice(0, 10)
})
```

- [ ] **SEO-01** Başlık ve açıklama dolu, dilde, benzersiz (sayfalar arası kopya yok), başlık ≤ ~60, açıklama ≤ ~160 karakter (aşım uyarı düzeyi).
- [ ] **SEO-02** `canonical` kendi diline işaret ediyor (TR → öneksiz).
- [ ] **SEO-03** `hreflang`: `tr`, `en`, `ar`, `x-default` (=TR) dördü de var ve aynı içeriğin karşılıklarına işaret ediyor.
- [ ] **SEO-04** `og:locale`: `tr_TR` / `en_US` / `ar_SA`.
- [ ] **SEO-05** Sayfa başına **tam bir `h1`**.
- [ ] **SEO-06** Tüm JSON-LD blokları geçerli JSON; `INVALID_JSON` = P1.
- [ ] **SEO-07** `alt`'sız görsel yok (dekoratif olanlar `alt=""` olabilir, liste incelenir).
- [ ] **SEO-08** `NEXT_PUBLIC_SITE_URL` canonical/sitemap'te tutarlı kullanılıyor (dev'de localhost değilse not edilir).

---

## 11. Erişilebilirlik (a11y)

- [ ] **A11Y-01** Klavye: `Tab` ile header → içerik → footer gezilebiliyor; odak halkası görünür; odak tuzağı yok.
- [ ] **A11Y-02** Masaüstü branş dropdown'ları klavyeyle açılabiliyor mu (HP-02 son madde).
- [ ] **A11Y-03** Mobil menü, lightbox ve FAQ: `Escape` ile kapanma, açılınca odak içeri taşınıyor, kapanınca tetikleyiciye dönüyor.
- [ ] **A11Y-04** İkon butonlarında `aria-label` var (hamburger, telefon, kapat, galeri okları, yüzen WhatsApp).
- [ ] **A11Y-05** `snapshot` çıktısında isimsiz `button`/`link` yok.
- [ ] **A11Y-06** Kontrast: hero şeffaf header üzerindeki beyaz metin, bronz renkli metinler; `set-contrast more` ile okunabilirlik.
- [ ] **A11Y-07** `set-reduced-motion reduce` → animasyonlu (motion) bölümler görünmez kalmıyor (opacity 0'da takılı içerik yok).
- [ ] **A11Y-08** Dil değiştirici grubunda `role="group"` + `aria-label`; aktif dil `aria-current`.
- [ ] **A11Y-09** Zoom %200 (`resize` ile 960×540 simülasyonu) → içerik kaybı yok.

---

## 12. Performans ve kaynak sağlığı

(Gerçekçi değerler için `npm run build && npm run start` üzerinde.)

- [ ] **PERF-01** Navigation Timing: `eval "JSON.stringify(performance.getEntriesByType('navigation')[0].toJSON())"` → TTFB, DOMContentLoaded, load not edilir.
- [ ] **PERF-02** LCP: `PerformanceObserver` ile `largest-contentful-paint` — hedef < 2.5 sn (M2'de).
- [ ] **PERF-03** CLS: `layout-shift` toplamı — hedef < 0.1 (logo `-my-6` taşması, fontlar, hero görseli).
- [ ] **PERF-04** En büyük 10 kaynak (`performance.getEntriesByType('resource')` → `transferSize`): `clinic-tour.mp4` sayfa açılışında indirilmiyor olmalı (`preload="none"`/lazy); sertifika `.jpeg`'leri makul boyutta.
- [ ] **PERF-05** Görseller `next/image` ile optimize mi (`/_next/image?url=...`), uygun `sizes`.
- [ ] **PERF-06** Tekrarlanan API istekleri: tarayıcı tarafında gereksiz `GET /api/...` tekrarları yok (SSR verisi kullanılıyor).
- [ ] **PERF-07** Konsolda "image with src ... has either width or height modified" / "LCP image ... priority" uyarıları.

---

## 13. Admin CMS paneli

> **Varsayılan: SALT OKUNUR.** Bölüm 3 kuralları geçerli. Admin arayüzü yalnızca Türkçedir; içerik çeviri sekmeleri (TR/EN/AR) modallarda bulunur.

### 13.1 Rate limit özetleri (backend)

| Politika | Limit | Etkilenen |
|---|---|---|
| `auth-login` | 5 / dk (sabit pencere) | `POST /api/auth/login` |
| `auth-refresh` | 15 / dk | refresh, logout |
| `auth-sensitive` | 5 / 5 dk | change-password |
| `leads-track` | 8 / dk (kayan) | track-click |
| `public-read` | 120 / dk (kayan) | public GET'ler (SSR internal key ile muaf) |
| `admin-read` | 60 / dk | leads summary/list |
| `admin-write` | 25 / dk | POST/PUT/PATCH/DELETE |
| `admin-media-upload` | 15 / dk | medya yükleme |
| `admin-heavy` | 10 / dk | leads export |
| Global | 200 / dk / IP | tümü |

### 13.2 Giriş (`/admin/login`)
- [ ] **ADM-01** Sayfa: başlık, e-posta (`type=email`, placeholder `ornek@klinik.com`), şifre (`type=password`), giriş butonu.
- [ ] **ADM-02** Boş form gönderimi → tarayıcı/istemci doğrulaması, **API isteği gitmiyor** (`requests` ile doğrula).
- [ ] **ADM-03** Geçersiz e-posta formatı → istemci doğrulaması.
- [ ] **ADM-04** Hatalı şifre (**1 deneme**) → anlamlı hata mesajı, şifre alanı temizleniyor mu, buton yeniden aktif; yanıt 401, gövdede hassas bilgi yok.
- [ ] **ADM-05** Doğru giriş (`.env.test.local` bilgileri ile) → `/admin`'e yönlendirme; `refresh_token` cookie'si `HttpOnly`, `Path=/api/auth` (değer yazdırılmaz, yalnızca öznitelikler `cookie-list` ile).
- [ ] **ADM-06** `state-save .playwright-cli/auth/admin.json` → sonraki testlerde `state-load`.
- [ ] **ADM-07** Giriş sırasında buton `loading` durumunda, çift tıklama çift istek üretmiyor.
- [ ] **ADM-08** Girişliyken `/admin/login`'e gidince davranış (dashboard'a atıyor mu) not edilir.

### 13.3 Layout, sidebar, ağ göstergesi
- [ ] **ADM-10** `AdminSidebar`: Genel Bakış (`/admin`), Tedaviler, Blog, Ayarlar linkleri; aktif sayfa vurgulu.
- [ ] **ADM-11** Mobil (M2): sidebar hamburger/drawer olarak açılıyor, içerik taşmıyor.
- [ ] **ADM-12** `AdminNetworkIndicator`: istek sırasında görünür, bitince kayboluyor.
- [ ] **ADM-13** Girişsiz `/admin/*` erişimi → `/admin/login` (RT-10); korumalı API çağrıları 401 sonrası refresh deneniyor, refresh başarısızsa login'e atılıyor.
- [ ] **ADM-14** Çıkış (logout) butonu → oturum kapanıyor, `/admin/login`; geri tuşuyla korumalı sayfa görülemiyor. (**Turun en sonunda** yapılır.)

### 13.4 Genel Bakış / Dashboard (`/admin`)
- [ ] **ADM-20** Özet kartları (`AnimatedCounter`): toplam tıklama, WhatsApp, telefon; önceki döneme göre değişim rozetleri (yeşil/kırmızı/gri).
- [ ] **ADM-21** Zaman aralığı filtresi (Son 7 Gün / Son 30 Gün / …): her seçimde `GET /api/leads/summary?range=...` 200, kartlar güncelleniyor.
- [ ] **ADM-22** `ConversionTrendChart` ve `ChannelDistributionDonut` render ediliyor, veri yoksa boş durum.
- [ ] **ADM-23** Kampanya ve sayfa kırılımı tabloları.
- [ ] **ADM-24** Lead tablosu: ayrı aralık filtresi, tip filtresi, **arama** (250 ms debounce — her tuşta istek gitmiyor, `requests` ile say), sayfalama, `AdminTableSkeleton` yükleme durumu.
- [ ] **ADM-25** Excel dışa aktarma (`GET /api/leads/export`) → **1 kez** tıklanır; `.xlsx` indiriliyor, başarı toast'ı. (Okuma işlemi, veri değiştirmez; heavy limit 10/dk.)
- [ ] **ADM-26** Mobilde grafikler ve tablolar yatay taşma yaratmıyor (tablo kendi içinde kaydırılabilir olmalı).

### 13.5 Tedaviler (`/admin/treatments`)
- [ ] **ADM-30** Liste: `GET /api/treatments?onlyPublished=false` 200; yayınlı + taslak birlikte; `AdminStatusPills` durum rozetleri; `AdminPublishToggle` görünür (**tıklanmaz**).
- [ ] **ADM-31** Arama / kategori filtresi (varsa) çalışıyor.
- [ ] **ADM-32** "Yeni" butonu → `TreatmentFormModal` açılıyor; alanlar boş.
- [ ] **ADM-33** "Düzenle" → modal mevcut verilerle doluyor.
- [ ] **ADM-34** **Çeviri sekmeleri TR / EN / AR**: sekmeler arası geçiş, her sekmede başlık/özet/içerik/SSS/SEO alanları; AR sekmesinde giriş alanları `dir="rtl"`; sekme değişince diğer sekmedeki veri kaybolmuyor (yazıp **kaydetmeden** kontrol).
- [ ] **ADM-35** `SectionContentEditor`, `FaqListEditor` (SSS ekle/sil — yalnızca modal içi, kaydetmeden), `SeoMetaBox` (karakter sayaçları), `ImageUpload` (dosya seçici açılır, **yükleme yapılmaz**).
- [ ] **ADM-36** Zorunlu alan doğrulaması: boş başlıkla "Kaydet" → istemci hatası, **API isteği gitmiyor** (gidiyorsa route ile 400 mock'lanır ve bulgu yazılır).
- [ ] **ADM-37** Slug doğrulaması: rezerve slug (`admin`, `blog`, `kvkk`...) veya Türkçe karakterli slug girildiğinde uyarı/otomatik dönüştürme (`utils/slug.ts`) — kaydetmeden.
- [ ] **ADM-38** Değişiklik yapılmış modalı kapatırken onay (`ConfirmDialog`) çıkıyor mu; "Vazgeç" ile kapat.
- [ ] **ADM-39** Modal: `Escape`, dış tıklama, mobilde tam ekran/kaydırılabilir, arka plan kaydırma kilidi, z-index.
- [ ] **ADM-40** Silme butonu → `ConfirmDialog` açılıyor → **İptal** (onaylanmaz).

### 13.6 Blog (`/admin/blogs`)
- [ ] **ADM-50…** Tedavilerle aynı kontrol seti (ADM-30…40) `BlogFormModal` için; ek olarak etiket/kategori alanları (dinamik "Health Turkey" vb.), yayın tarihi, kapak görseli.

### 13.7 Ayarlar (`/admin/settings`)
- [ ] **ADM-60** Form mevcut ayarlarla doluyor: telefonlar, WhatsApp numarası, adres, çalışma saatleri, sosyal medya, analitik kimlikleri, SEO varsayılanları.
- [ ] **ADM-61** TR/EN/AR çeviri sekmeleri (ayarlardaki çevrilebilir alanlar).
- [ ] **ADM-62** Alan doğrulamaları (telefon formatı, URL formatı) — kaydetmeden.
- [ ] **ADM-63** "Kaydet" **tıklanmaz.**
- [ ] **ADM-64** Şifre değiştirme bölümü varsa yalnızca görünürlük/doğrulama kontrolü; **gönderilmez** (auth-sensitive 5/5dk).

### 13.8 Toast ve hata durumları
- [ ] **ADM-70** `AdminToast` başarı/hata/uyarı varyantları (export ile tetiklenen gerçek toast + mock'lanmış hata ile).
- [ ] **ADM-71** Backend hatası simülasyonu: `route "**/api/treatments*" --status=500` → liste sayfasında anlamlı hata, sonsuz skeleton yok; ardından `unroute`.
- [ ] **ADM-72** 429 simülasyonu: `route "**/api/leads/summary*" --status=429 --header "Retry-After: 30"` → kullanıcıya anlamlı mesaj.
- [ ] **ADM-73** Çevrimdışı: `network-state-set offline` → hata mesajı; `online` sonrası toparlanma.

### 13.9 Faz 6 — Yazma testleri (yalnızca açık onayla)
Kullanıcı "yazma testlerine başla" demeden **çalıştırılmaz.**
1. `E2E-TEST-Tedavi-{tarih}` adlı **taslak (yayınlanmamış)** tedavi oluştur; TR/EN/AR çevirileri doldur; kaydet → listede görünüyor.
2. Düzenle → kaydet → değişiklik kalıcı.
3. Public'te slug'ı → 404 (taslak görünmemeli).
4. Yayınla (`toggle-publish`) → public'te 3 dilde görünüyor, header dropdown'unda listede, sitemap'te var (revalidate gecikmesi not edilir).
5. Yayından kaldır → public'te tekrar 404.
6. Sil → `ConfirmDialog` → onay → listeden kalktı, public 404.
7. Aynısı blog için (`E2E-TEST-Blog-{tarih}`).
8. Medya: küçük test görseli yükle → önizleme → kaydı silince/iptal edince sunucudan temizleniyor mu (`DELETE /api/media`).
9. **Temizlik doğrulaması:** tur sonunda `E2E-TEST-` önekli hiçbir kayıt kalmadığı admin listelerinden kontrol edilir.
- Ayarlar sayfasına ve şifre değiştirmeye Faz 6'da da **dokunulmaz.**

---

## 14. Bulgu raporlama formatı ve önem dereceleri

### 14.1 Rapor dosyası
`Frontend/tests/exploratory-reports/YYYY-MM-DD/REPORT.md` — yapısı:
1. Özet tablo (kaç sayfa / dil / cihaz test edildi, P0–P3 sayıları, geçti/kaldı)
2. Bulgular (aşağıdaki şablon), önem derecesine göre sıralı
3. Çevirisi eksik içerik listesi (5.4)
4. Kırık link listesi
5. Performans ölçümleri tablosu
6. Test edilemeyenler ve nedenleri

### 14.2 Önem dereceleri

| Seviye | Tanım | Örnek |
|---|---|---|
| **P0 – Kritik** | Sayfa açılmıyor / ana dönüşüm kırık / veri kaybı | Ana sayfa 500; WhatsApp butonu yanlış numaraya gidiyor |
| **P1 – Yüksek** | Önemli işlev veya bir dilin tamamı bozuk | `/ar` RTL'de menü kullanılamıyor; hydration hatası; geçersiz JSON-LD |
| **P2 – Orta** | Görsel/yerleşim hatası, belirli cihazda bozulma | 1024px'te menü taşıyor; mobilde sticky bar footer'ı örtüyor |
| **P3 – Düşük** | Kozmetik, metin, öneri | Boşluk tutarsızlığı; çevirisi eksik SSS; alt metin eksik |
| **Bilgi** | Hata değil, not | Ölü kod, dev ortamına özgü uyarı |

### 14.3 Bulgu şablonu

```markdown
### BUG-007 · P2 · Lazer dropdown'u 1024px'te ekran dışına taşıyor
- **Sayfa / URL:** / (ana sayfa)
- **Dil:** TR, EN (AR'de sorun yok)
- **Cihaz:** D5 (1024×768, Chrome)
- **Adımlar:**
  1. 1024×768 pencerede ana sayfayı aç
  2. "Lazer" menüsünün üzerine gel
- **Beklenen:** Panel görünür alan içinde kalır
- **Gerçekleşen:** Panelin sağ ~140px'i ekran dışında, yatay kaydırma çubuğu çıkıyor
- **Kanıt:** `home_tr_D5_BUG-007.png`, `scrollWidth=1164 > 1024`
- **Konsol / Ağ:** —
- **Şüpheli kaynak:** `Frontend/src/components/public/Header.tsx` (dropdown `start-0`, `w-[520px]`)
- **Öneri:** Son iki branş için `end-0` hizalama veya viewport'a göre konumlandırma
```

---

## 15. Yürütme sırası (fazlar)

| Faz | İçerik | Bölümler | Tahmini süre (ajan) |
|---|---|---|---|
| **0 – Hazırlık** | Ön koşul kontrolü, slug envanteri, mock'lar | 2.2, 7 (giriş), 9.3 | 5 dk |
| **1 – Duman testi** | Tüm sayfa tipleri × 3 dil × D1: açılıyor mu, konsol/ağ hatası | 6.1, 8 | 10–15 dk |
| **2 – Masaüstü derin tur** | Ana sayfa + her sayfa tipi; D1, D5 (+D4) | 6, 7, 5.2 | 30–45 dk |
| **3 – Mobil / tablet turu** | M1 (WebKit), M3, M4, T1, T2 | 6, 7 (mobil maddeler), HP-03, HP-12 | 30–45 dk |
| **4 – Dil ve RTL turu** | `/en` ve `/ar` odaklı, çeviri bütünlüğü | 5.3, 5.4 | 20–30 dk |
| **5 – SEO, a11y, performans** | Meta, JSON-LD, klavye, emülasyonlar; perf prod build'de | 10, 11, 12, 4.3 | 20–30 dk |
| **6 – Admin (salt okunur)** | Login, dashboard, listeler, modallar, hata simülasyonları | 13.1–13.8 | 30 dk |
| **6b – Admin yazma** | **Yalnızca onayla** | 13.9 | 20 dk |
| **7 – Raporlama** | `REPORT.md`, ekran görüntüleri, özet | 14 | 10 dk |

- Her fazın sonunda kısa ara özet verilir; P0 bulunursa tur durdurulup kullanıcıya bildirilir.
- Bir tur birden fazla oturuma bölünebilir; rapor dosyası kaldığı yerden güncellenir.

---

## 16. Otomasyona geçiş (`@playwright/test`)

Keşif turu bittikten sonra kalıcı regresyon testleri yazılır.

### 16.1 Kurulum (tamamlandı — 2026-12-02)
```bash
cd Frontend
npm install                      # @playwright/test devDependency olarak kurulu
npx playwright install webkit    # bir kez; Chromium testleri yerelde kurulu Chrome'u kullanır
npm run test:e2e                 # backend (5145) açık olmalı; dev sunucusu yoksa config başlatır
npm run test:e2e:report          # HTML rapor
```
Mevcut paket: `playwright.config.ts` (projeler: `desktop-chrome`, `mobile-webkit` / iPhone 15),
`tests/e2e/*.spec.ts` (layout, navigation, seo, conversion, a11y, media), `tests/e2e/mobile/`,
`tests/admin/*.spec.ts` (load-errors, modals, dashboard) ve `tests/support/` yardımcıları.

**Güvenlik:** Lead tıklamaları tarayıcıda `sendBeacon` stub'ı + ağ seviyesinde `route` ile yakalanır —
test koşusu veritabanına **kayıt yazmaz**. Admin testleri tamamen mock'lanmış API ile çalışır
(kimlik bilgisi gerekmez, rate limit'e takılmaz, GET dışı istekler `abort` edilir).

### 16.2 Önerilen `projects` (playwright.config.ts)
- `desktop-chrome` (1920×1080), `desktop-1024` (1024×768), `mobile-safari` (iPhone 15 / WebKit), `mobile-chrome` (Pixel 7)
- `webServer`: `npm run dev` (yerel) / `npm run start` (CI), `reuseExistingServer: true`
- `use.baseURL: 'http://localhost:3000'`, `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`
- Admin için `setup` projesi: tek login → `storageState` dosyası → diğer admin testleri bağımlı (`dependencies`) — rate limit dostu.

### 16.3 Önerilen spec dosyaları

| Dosya | Kapsam (bu plandaki ID'ler) |
|---|---|
| `tests/e2e/routing.spec.ts` | RT-01…16 |
| `tests/e2e/i18n.spec.ts` | 5.2, 5.3 (lang/dir), 5.4 (Türkçe kalıntı) |
| `tests/e2e/home.spec.ts` | HP-01…12 |
| `tests/e2e/navigation.spec.ts` | HP-02, HP-03 (dropdown + mobil menü) |
| `tests/e2e/category.spec.ts` | CAT-* |
| `tests/e2e/treatment.spec.ts` | TRT-* |
| `tests/e2e/blog.spec.ts` | BL-*, BD-* |
| `tests/e2e/conversion.spec.ts` | 9.2, 9.3 (track-click `page.route` ile mock) |
| `tests/e2e/seo.spec.ts` | SEO-*, SYS-* |
| `tests/e2e/a11y.spec.ts` | A11Y-* (+ `@axe-core/playwright`) |
| `tests/e2e/layout.spec.ts` | Tüm sayfalarda yatay taşma yok |
| `tests/e2e/visual.spec.ts` | `toHaveScreenshot()` görsel regresyon (ana sayfa, kategori, tedavi × 3 dil × 2 cihaz) |
| `tests/admin/auth.setup.ts` | ADM-05/06 |
| `tests/admin/dashboard.spec.ts` | ADM-20…26 |
| `tests/admin/treatments.spec.ts` | ADM-30…40 (salt okunur) |
| `tests/admin/blogs.spec.ts` | ADM-50… |
| `tests/admin/errors.spec.ts` | ADM-71…73 |

### 16.4 Kod tarafında önerilen iyileştirme
Kararlı seçiciler için kritik elemanlara `data-testid` eklenmesi (header dropdown tetikleyicileri, dil seçici, mobil menü butonu, lightbox, FAQ öğeleri, admin modal butonları). Keşif turunda `generate-locator` ile kırılgan seçiciler tespit edilip listelenir.

---

## 17. Playwright CLI komut referansı

> Ajan için ayrıntılı kılavuz: `.claude/skills/playwright-cli/SKILL.md` (+ `references/`).

### 17.1 Oturum açma / cihaz
```bash
playwright-cli open http://localhost:3000                       # Chrome, headless
playwright-cli open http://localhost:3000 --headed              # pencereyi görerek
playwright-cli -s=iphone open http://localhost:3000 --browser=webkit --device="iPhone 15"   # cihaz adı büyük/küçük harfe duyarlı
playwright-cli -s=android open http://localhost:3000 --device="Pixel 7"
# DİKKAT: başsız Chromium'da bir tel: linkine tıkladıktan sonra fare girişi kilitlenir.
# tel: tıklamalarını her oturumda en sona bırakın veya sonrasında oturumu yeniden açın.
playwright-cli resize 1024 768
playwright-cli list          # açık oturumlar
playwright-cli close         # / close-all / kill-all (takılı süreçler)
```

### 17.2 Gezinme ve etkileşim
```bash
playwright-cli goto http://localhost:3000/ar
playwright-cli snapshot                 # erişilebilirlik ağacı + e12 gibi ref'ler
playwright-cli find "Dermatoloji"
playwright-cli hover e15                # dropdown aç
playwright-cli click e21
playwright-cli press Escape
playwright-cli mousewheel 0 800
playwright-cli screenshot --filename=Frontend/tests/exploratory-reports/2026-12-01/home_ar_M1.png
```

### 17.3 Konsol ve ağ
```bash
playwright-cli console error            # yalnızca hatalar
playwright-cli console warning
playwright-cli requests                 # numaralı istek listesi
playwright-cli request 7                # tam detay
playwright-cli response-body 7
```

### 17.4 Mock / engelleme
```bash
playwright-cli route "**/api/leads/track-click" --status=204
playwright-cli route "**/api/treatments*" --status=500
playwright-cli route-list
playwright-cli unroute                  # hepsini kaldır
playwright-cli network-state-set offline
```

### 17.5 Oturum durumu (admin)
```bash
playwright-cli state-save .playwright-cli/auth/admin.json
playwright-cli state-load .playwright-cli/auth/admin.json
playwright-cli cookie-list              # değerler rapora yazılmaz
```

### 17.6 Yardımcı `eval` scriptleri
```bash
# Yatay taşma var mı?
playwright-cli eval "document.documentElement.scrollWidth + ' / ' + window.innerWidth"

# Taşmaya neden olan elemanlar
playwright-cli eval "[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>window.innerWidth+1||r.left<-1}).slice(0,15).map(e=>e.tagName+'.'+String(e.className).slice(0,60)+' ['+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().right)+']').join('\n')"

# Dil / yön
playwright-cli eval "document.documentElement.lang + ' ' + document.documentElement.dir"

# EN/AR sayfada Türkçe karakter kalıntısı
playwright-cli eval "(document.body.innerText.match(/[^\s]*[ğşıİçöüĞŞÇÖÜ][^\s]*/g)||[]).filter((w,i,a)=>a.indexOf(w)===i).slice(0,50).join(', ')"

# Sayfadaki iç linkler (kırık link kontrolüne girdi)
playwright-cli eval "[...new Set([...document.querySelectorAll('a[href^=\"/\"]')].map(a=>a.getAttribute('href')))].join('\n')"

# WhatsApp / tel linkleri
playwright-cli eval "[...document.querySelectorAll('a[href*=\"wa.me\"],a[href*=\"whatsapp\"],a[href^=\"tel:\"]')].map(a=>a.href+' | target='+a.target+' | rel='+a.rel).join('\n')"

# Kırık görseller
playwright-cli eval "[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src).join('\n')"

# UTM verisi
playwright-cli sessionstorage-get clinic_utm_data
```

### 17.7 Kayıttan test kodu üretme (Faz 16 için)
```bash
playwright-cli recording-start
# ... etkileşimler ...
playwright-cli recording-stop           # Playwright TS kodu olarak yazdırır
playwright-cli generate-locator e21     # kararlı locator önerisi
```

---

## 18. Ekler: referans tablolar

### 18.1 Public rota envanteri (`src/app`)

| Rota | Dosya | Veri kaynağı |
|---|---|---|
| `/[locale]` | `app/[locale]/page.tsx` | categories, treatments, settings |
| `/[locale]/[slug]` (tedavi) | `app/[locale]/[slug]/page.tsx` | treatment by slug |
| `/[locale]/kategori/[slug]` | `app/[locale]/kategori/[slug]/page.tsx` | category + treatments |
| `/[locale]/blog` | `app/[locale]/blog/page.tsx` | blogs |
| `/[locale]/blog/[slug]` | `app/[locale]/blog/[slug]/page.tsx` | blog by slug |
| `/[locale]/kvkk` | `app/[locale]/kvkk/page.tsx` | statik (dictionary) |
| `/robots.txt` | `app/robots.ts` | env |
| `/sitemap.xml` | `app/sitemap.ts` | tüm içerik |
| `/api/revalidate` | `app/api/revalidate/route.ts` | secret korumalı, 20 istek/dk/IP |

Layout (`app/[locale]/layout.tsx`) her sayfada: Header, Footer, StickyMobileBar, JsonLdSchema, UtmInitializer, AnalyticsScripts, MotionProvider.

### 18.2 Admin rota envanteri

| Rota | Dosya | Bileşenler |
|---|---|---|
| `/admin/login` | `app/(admin)/admin/login/page.tsx` | e-posta/şifre formu |
| `/admin` | `app/(admin)/admin/page.tsx` | AnimatedCounter, ConversionTrendChart, ChannelDistributionDonut, lead tablosu, export |
| `/admin/treatments` | `app/(admin)/admin/treatments/page.tsx` | TreatmentFormModal, AdminPublishToggle, AdminStatusPills, ConfirmDialog |
| `/admin/blogs` | `app/(admin)/admin/blogs/page.tsx` | BlogFormModal, AdminPublishToggle, ConfirmDialog |
| `/admin/settings` | `app/(admin)/admin/settings/page.tsx` | ayarlar formu, çeviri sekmeleri |

### 18.3 Backend API envanteri (`/api`)

| Uç nokta | Yöntem | Yetki | Rate limit |
|---|---|---|---|
| `/auth/login` | POST | — | auth-login |
| `/auth/refresh` | POST | cookie | auth-refresh |
| `/auth/logout` | POST | cookie | auth-refresh |
| `/auth/change-password` | POST | ✔ | auth-sensitive |
| `/treatments` | GET | — (`onlyPublished=false` admin) | public-read |
| `/treatments/{slug}` | GET | — | public-read |
| `/treatments` | POST | ✔ | admin-write |
| `/treatments/{id}` | PUT / DELETE | ✔ | admin-write |
| `/treatments/{id}/toggle-publish` | PATCH | ✔ | admin-write |
| `/blogs`, `/blogs/{slug}` | GET | — | public-read |
| `/blogs`, `/blogs/{id}`, `/blogs/{id}/toggle-publish` | POST / PUT / DELETE / PATCH | ✔ | admin-write |
| `/categories`, `/categories/{slug}` | GET | — | public-read |
| `/settings` | GET | — | public-read |
| `/settings` | PUT | ✔ | admin-write |
| `/leads/track-click` | POST | — | leads-track |
| `/leads/summary`, `/leads` | GET | ✔ | admin-read |
| `/leads/export` | GET | ✔ | admin-heavy |
| `/media/upload` | POST | ✔ | admin-media-upload |
| `/media` | DELETE | ✔ | admin-write |

### 18.4 Rezerve slug'lar (backend `ReservedSlugs`)
`tr, en, ar, admin, api, blog, blogs, kategori, kvkk, iletisim, health, login, logout, settings, treatments, categories, leads, media, uploads, robots.txt, sitemap.xml, favicon.ico, icon.png, apple-icon.png`

### 18.5 Ana sayfa bölüm çapaları
`#uzmanlik-alanlari`, `#hakkimda`, `#klinik-galeri`, `#saglik-turizmi`, `#iletisim`

### 18.6 Statik medya
- `/clinic/`: `clinic-entrance.jpg`, `reception-desk.jpg`, `waiting-lounge.jpg`, `doctor-consultation-room.jpg`, `dermatoscopy-room.jpg`, `laser-procedure-room.jpg`, `clinic-tour.mp4`
- `/corporate/`: `logo.png`, `hero-showroom.jpg`, `doctor-portrait.jpg`, `doctor-treatment-showcase.jpg`, `ministry-certificate.jpeg`, `health-turkiye-certificate.jpeg`

---

## Değişiklik geçmişi

| Sürüm | Tarih | Değişiklik |
|---|---|---|
| v1 | 2026-12-01 | İlk sürüm: keşif testi planı, CLI referansı, otomasyon yol haritası |
