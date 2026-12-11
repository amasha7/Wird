/* Sources: MP3Quran API v3, EveryAyah recitations.js. Rights are not asserted. Audio is streamed, not bundled. */
(function(root){
const base='https://cdn.mp3quran.net/audio/';
const catalog=[
{id:'Husary_128kbps',name:'محمود خليل الحصري',initial:'ح',chapterBase:base+'mahmoud-husary/r1/',timingId:118,verseFolder:'Husary_128kbps',kind:'normal'},
{id:'Alafasy_128kbps',name:'مشاري راشد العفاسي',initial:'ع',chapterBase:base+'mishary-alafasy/r1/',timingId:123,verseFolder:'Alafasy_128kbps',kind:'normal'},
{id:'Minshawy_Murattal_128kbps',name:'محمد صديق المنشاوي',initial:'م',chapterBase:base+'muhammad-minshawi/r1/',timingId:112,verseFolder:'Minshawy_Murattal_128kbps',kind:'normal'},
{id:'Abdul_Basit_Murattal_192kbps',name:'عبد الباسط عبد الصمد',initial:'ب',chapterBase:base+'abdulbasit-abdulsamad/r3/',timingId:53,verseFolder:'Abdul_Basit_Murattal_192kbps',kind:'normal'},
{id:'Abdurrahmaan_As-Sudais_192kbps',name:'عبد الرحمن السديس',initial:'س',chapterBase:base+'abdulrahman-sudais/r1/',timingId:54,verseFolder:'Abdurrahmaan_As-Sudais_192kbps',kind:'normal'},
{id:'MaherAlMuaiqly128kbps',name:'ماهر المعيقلي',initial:'م',chapterBase:base+'maher-muaiqly/r1/',timingId:102,timingSupported:false,verseFolder:'MaherAlMuaiqly128kbps',kind:'normal'},
{id:'Hudhaify_128kbps',name:'علي الحذيفي',initial:'ح',chapterBase:base+'ali-hudhaifi/r1/',timingId:74,verseFolder:'Hudhaify_128kbps',kind:'normal'},
{id:'Abu_Bakr_Ash-Shaatree_128kbps',name:'أبو بكر الشاطري',initial:'ش',chapterBase:base+'abubakr-shatri/r1/',timingId:4,verseFolder:'Abu_Bakr_Ash-Shaatree_128kbps',kind:'normal'},
{id:'Nasser_Alqatami_128kbps',name:'ناصر القطامي',initial:'ن',chapterBase:base+'nasser-qatami/r1/',timingId:86,verseFolder:'Nasser_Alqatami_128kbps',kind:'normal'},
{id:'Yasser_Dosari',name:'ياسر الدوسري',initial:'ي',chapterBase:base+'yasser-dosari/r1/',timingId:92,verseFolder:null,kind:'normal'},
{"id":"MP3Quran_5","name":"أحمد بن علي العجمي","initial":"أ","chapterBase":"https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/","verseFolder":null,"kind":"normal","timingId":5},
{"id":"MP3Quran_12","name":"إدريس أبكر","initial":"إ","chapterBase":"https://cdn.mp3quran.net/audio/idrees-abkar/r1/","verseFolder":null,"kind":"normal","timingId":12},
{"id":"MP3Quran_20","name":"خالد الجليل","initial":"خ","chapterBase":"https://cdn.mp3quran.net/audio/khalid-jalil/r1/","verseFolder":null,"kind":"normal","timingId":20},
{"id":"MP3Quran_31","name":"سعود الشريم","initial":"س","chapterBase":"https://cdn.mp3quran.net/audio/saud-shuraim/r1/","verseFolder":null,"kind":"normal","timingId":31},
{"id":"MP3Quran_81","name":"فارس عباد","initial":"ف","chapterBase":"https://cdn.mp3quran.net/audio/fares-abbad/r1/","verseFolder":null,"kind":"normal","timingId":81},
{"id":"MP3Quran_109","name":"محمد أيوب","initial":"م","chapterBase":"https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/","verseFolder":null,"kind":"normal","timingId":109},
{"id":"MP3Quran_217","name":"بندر بليله","initial":"ب","chapterBase":"https://cdn.mp3quran.net/audio/bandar-baleela/r1/","verseFolder":null,"kind":"normal","timingId":217},
{"id":"MP3Quran_221","name":"رعد محمد الكردي","initial":"ر","chapterBase":"https://cdn.mp3quran.net/audio/raad-kurdi/r1/","verseFolder":null,"kind":"normal","timingId":221},
{"id":"Sadaqat_Ali","name":"صداقت علي","initial":"ص","chapterBase":"https://download.quranicaudio.com/quran/sadaqat_ali/","verseFolder":null,"kind":"normal","region":"pk"},
{"id":"Muzammil_Hasballah","name":"مزمل حسب الله","initial":"م","chapterBase":"https://media.way2quran.com/muzammil-hasballah/hafs-an-asim/","verseFolder":null,"kind":"normal","region":"id","surahs":[1,18,25,36,55,67,75,78,79,80,81,82,83,84,85,86,87,88,89,90,91,93,94,95,96,97,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114]},
{id:'Minshawy_Muallim',name:'المنشاوي — المصحف المعلم',initial:'م',chapterBase:null,verseFolder:'Minshawy_Teacher_128kbps',kind:'children'},
{id:'Husary_Muallim_128kbps',name:'الحصري — المصحف المعلم',initial:'ح',chapterBase:null,verseFolder:'Husary_Muallim_128kbps',kind:'children'}
];
function available(mode){return catalog.filter(r=>mode==='children'?r.kind==='children':mode==='memorize'?r.kind==='normal'&&!!r.verseFolder:r.kind==='normal'&&!!r.chapterBase)}
function plan(mode,id,surah,ayah){const r=catalog.find(r=>r.id===id);if(!r)throw Error('unknown-reciter');if(r.kind==='children'&&mode!=='children')throw Error('children-only');if(mode==='memorize'||(mode==='children'&&!r.chapterBase&&r.verseFolder)){if(!r.verseFolder)throw Error('verse-unavailable');return {unit:'ayah',url:'https://everyayah.com/data/'+r.verseFolder+'/'+String(surah).padStart(3,'0')+String(ayah).padStart(3,'0')+'.mp3',allowRepeat:mode==='memorize'||mode==='children',allowGap:mode==='memorize'}}
if(!r.chapterBase)throw Error('chapter-unavailable');if(r.surahs&&!r.surahs.includes(Number(surah)))throw Error('surah-unavailable');return {unit:'surah',url:r.chapterBase+String(surah).padStart(3,'0')+'.mp3',allowRepeat:false,allowGap:false}}
function surahs(id){const r=catalog.find(r=>r.id===id);return r?.surahs||Array.from({length:114},(_,i)=>i+1)}function nextSurah(id,current){return surahs(id).find(n=>n>current)||null}function label(r){return r.name+(r.surahs?' · سور متاحة':'')}root.WirdAudio={catalog,available,plan,surahs,nextSurah,label};
})(typeof window!=='undefined'?window:globalThis);
