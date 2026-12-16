# Ankora Linux Haber Yayin Paneli (Guvenli Statik Mimari)

Bu site tamamen statik GitHub Pages uzerinde calisir: veritabani, PHP/Node sunucusu veya kod icinde saklanan parola yoktur. Bu sayede SQL enjeksiyonu, yonetici paneli kaba kuvvet saldirisi veya sunucu ele gecirme riski sifira iner.

## GUI Uzerinden Haber Nasil Yayinlanir?

1. **En hizli yol (Pages CMS, sifir sunucu kurulumu):**
   - https://app.pagescms.org adresine GitHub hesabinizla (2FA korumali) giris yapin.
   - `Ankora-Linux/ankora-linux.github.io` deposunu secin.
   - Depo kokundeki `.pages.yml` dosyasi otomatik algilanir; **Haberler ve Duyurular** bolumunden form doldurup **Save** dugmesine basmaniz yeterlidir.
   - Yapilan degisiklik dogrudan GitHub commit olarak kaydedilir ve site yaklasik 1 dakikada guncellenir.

2. **Alternatif yol (Decap CMS):**
   - `admin/config.yml` dosyasi hazirdir. Kendi OAuth uygulamanizi (Cloudflare Workers / GitHub OAuth) baglarsaniz `/admin/` adresinden de ayni formu kullanabilirsiniz.

## Guvenlik Onlemleri

- `haberler.html` icindeki haber okuyucu `innerHTML` kullanmaz; tum baslik ve metinleri `textContent` ile isler (XSS korumasi).
- `robots.txt` icinde `/admin/` yolu arama motorlarindan gizlenmistir.
- Yalnizca GitHub deposuna yazma yetkisi olan hesaplar haber degistirebilir.
