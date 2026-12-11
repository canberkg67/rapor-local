#  Rapor Yükleme Sayfası Demosu

ReportBox, bir şirkette çalışan insanların Gmail hesapları üzerinden giriş yapıp raporlarını pdf uzantılı dosyalar halinde yükleyebileceği bir sayfadır.
Giriş yapan kullanıcı,kendisinin yüklediği PDF'leri de liste halinde görebilmekte ve bunları silebilmektedir.

**Kurulum**
- npm install ile gerekli modülleri yükleyin.
- npm prisma generate ile Prisma'yı aktifleştirin.
- npm run dev ile sunucuyu başlatın.
---
**Eklenmesi Gereken Kısımlar**
- .env.example'ın adını .env yapın.
- .env dosyasına keylerinizi ekleyin.
- DATABASE_URL= Bu kısma veritabanı bağlantınızı ekleyin. Örnek:Postgres için Neon.
- AUTH_SECRET= Bu kısma auth işlemleri için gereken NextAuth keyinizi ekleyin.
- GOOGLE_CLIENT_ID= Google Providerı kullanmak için gereklidir.Google Console Cloud'da Yeni Oauth Projesi yaratıldıktan sonra elde edilir.
- GOOGLE_CLIENT_SECRET= Yukarıdaki gibi Google Cloud Console'dan elde edilir.
- Proje Vercel gibi bir sitede deploy edilecekse pdf dosyalarının saklanması için Vercel Blob kullanılabilir. Dosyaların metadatası ise Neon gibi veritabanlarında tutulabilir.  

  ---

**Kullanılanlar**
- Nextjs App Router
- Tailwind+ShadCN
- Prisma+Postgresql+Neon
- NextAuth-Google Provider
- Vercel

**Canlı Demo**

- https://rapor-vercel.vercel.app/