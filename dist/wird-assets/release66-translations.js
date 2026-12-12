/* V66 strings of the recitation result. Row: [ar, en, fr, tr, id, ur, de, es, it, pt, zh, fil].
   FIX rows replace a wrong earlier translation; ADD rows fill only keys a language does not have yet. */
(()=>{const T=window.WirdTranslations=window.WirdTranslations||{},L=['en','fr','tr','id','ur','de','es','it','pt','zh','fil'];
const FIX=[["تقرير التسميع","Recitation report","Rapport de récitation","Okuma raporu","Laporan setoran","تلاوت کی رپورٹ","Rezitationsbericht","Informe de recitación","Rapporto di recitazione","Relatório de recitação","背诵报告","Ulat ng pagbigkas"]];
const ADD=[["تابع التسميع ←","Continue reciting →","Continuer la récitation →","Okumaya devam et →","Lanjutkan setoran →","تلاوت جاری رکھیں ←","Weiter rezitieren →","Seguir recitando →","Continua a recitare →","Continuar a recitar →","继续背诵 →","Ituloy ang pagbigkas →"],
["متابعة التسميع","Continue reciting","Continuer la récitation","Okumaya devam et","Lanjutkan setoran","تلاوت جاری رکھیں","Weiter rezitieren","Seguir recitando","Continua a recitare","Continuar a recitar","继续背诵","Ituloy ang pagbigkas"],
["الصواب","Correct","Correct","Doğrusu","Yang benar","درست","Richtig","Correcto","Corretto","Correto","正确","Tama"],
["المسموع","Heard","Entendu","Duyulan","Terdengar","سنا گیا","Gehört","Escuchado","Ascoltato","Ouvido","听到的","Narinig"],
["المسموع تقريبًا","Heard (approximate)","Entendu (approximatif)","Duyulan (yaklaşık)","Terdengar (perkiraan)","سنا گیا (تقریبی)","Gehört (ungefähr)","Escuchado (aproximado)","Ascoltato (approssimativo)","Ouvido (aproximado)","听到的（近似）","Narinig (tinatayang)"],
["غير واضح","Unclear","Pas clair","Net değil","Tidak jelas","غیر واضح","Unklar","Poco claro","Non chiaro","Pouco claro","不清楚","Hindi malinaw"],
["كُشفت الكلمة","Word revealed","Mot dévoilé","Kelime gösterildi","Kata ditampilkan","لفظ دکھایا گیا","Wort aufgedeckt","Palabra mostrada","Parola mostrata","Palavra mostrada","已显示该词","Ipinakita ang salita"],
["كُشف أول حرف","First letter shown","Première lettre montrée","İlk harf gösterildi","Huruf pertama ditampilkan","پہلا حرف دکھایا گیا","Erster Buchstabe gezeigt","Primera letra mostrada","Prima lettera mostrata","Primeira letra mostrada","已显示首字母","Ipinakita ang unang titik"],
["لا توجد مواضع تحتاج مراجعة.","No places need review.","Aucun passage à revoir.","Gözden geçirilecek yer yok.","Tidak ada bagian yang perlu ditinjau.","نظرِ ثانی کے لیے کوئی مقام نہیں۔","Keine Stellen zu prüfen.","No hay pasajes que revisar.","Nessun punto da rivedere.","Não há trechos a rever.","没有需要复习的地方。","Walang bahaging kailangang suriin."],
["مطابقة الكلمات","Word match","Correspondance des mots","Kelime eşleşmesi","Kecocokan kata","الفاظ کی مطابقت","Wortübereinstimmung","Coincidencia de palabras","Corrispondenza delle parole","Correspondência de palavras","词语匹配","Pagtutugma ng salita"],
["جلسة جزئية","Partial session","Séance partielle","Kısmi oturum","Sesi sebagian","جزوی نشست","Teilsitzung","Sesión parcial","Sessione parziale","Sessão parcial","部分练习","Bahagyang sesyon"]];
for(const [rows,force] of [[FIX,true],[ADD,false]])for(const r of rows)L.forEach((l,i)=>{const d=T[l]=T[l]||{};if(r[i+1]&&(force||!(r[0] in d)))d[r[0]]=r[i+1]});
})();
