// Navigasi bekerja seperti aplikasi: hanya satu wireframe yang tampil pada satu waktu.
(function(){
  const pages = Array.from(document.querySelectorAll('.halaman'));
  function showPage(id, updateHistory=true){
    const target = document.getElementById(id);
    if(!target || !target.classList.contains('halaman')) return;
    pages.forEach(page => page.classList.toggle('aktif-halaman', page === target));
    document.querySelectorAll('.menu-list a').forEach(link => {
      const active = link.getAttribute('href') === '#' + id;
      link.classList.toggle('aktif', active);
      if(active) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if(updateHistory) history.replaceState(null, '', '#' + id);
    window.scrollTo(0,0);
  }
  document.addEventListener('click', function(event){
    const link = event.target.closest('a[href^="#"]');
    if(!link) return;
    const id = link.getAttribute('href').slice(1);
    if(document.getElementById(id)?.classList.contains('halaman')){
      event.preventDefault();
      showPage(id);
    }
  });
  const initial = location.hash.slice(1);
  showPage(pages.some(p=>p.id===initial) ? initial : 'beranda', false);
  window.addEventListener('popstate',()=>showPage(location.hash.slice(1)||'beranda',false));
})();

(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const topics=[
 {name:'Penjumlahan 1-10',op:'+',items:[[3,2],[4,1],[2,5],[6,3],[1,8]]},
 {name:'Penjumlahan 11-20',op:'+',items:[[11,3],[8,7],[12,5],[9,8],[13,6]]},
 {name:'Pengurangan 1-10',op:'−',items:[[5,2],[8,3],[9,4],[7,1],[10,6]]},
 {name:'Pengurangan 11-20',op:'−',items:[[14,3],[18,5],[16,7],[20,8],[17,6]]}
];
const quiz=[
 {q:'Berapakah 4 + 3 = ...?',a:7,opts:[5,6,7,8],why:'4 ditambah 3 sama dengan 7.'},
 {q:'Berapakah 6 + 2 = ...?',a:8,opts:[7,8,9,10],why:'6 ditambah 2 sama dengan 8.'},
 {q:'Berapakah 9 − 4 = ...?',a:5,opts:[4,5,6,7],why:'9 dikurangi 4 sama dengan 5.'},
 {q:'Berapakah 5 + 5 = ...?',a:10,opts:[8,9,10,11],why:'5 ditambah 5 sama dengan 10.'},
 {q:'Berapakah 10 − 3 = ...?',a:7,opts:[6,7,8,9],why:'10 dikurangi 3 sama dengan 7.'}
];
const store={get(){try{return JSON.parse(localStorage.getItem('hitungyukData'))||{stars:0,completed:0,history:[],badges:[]}}catch(e){return {stars:0,completed:0,history:[],badges:[]}}},save(d){localStorage.setItem('hitungyukData',JSON.stringify(d))}};
let data=store.get(), topicIndex=0, learnIndex=0, quizIndex=0, selected=null, checked=false, earnedThisQuiz=0, quizCorrect=0, quizFinished=false, quizResults=[], quizAnswers=[];
function answer(x){return x[0]+(x[2]==='−'?-x[1]:x[1])}
function currentTopic(){return topics[topicIndex]}
function updateStars(){const el=$('#kuis .penghitung-bintang');if(el)el.innerHTML='⭐ Bintang: <strong>'+data.stars+'</strong>';const cards=$$('#lencana .grid3 .kartu b');if(cards[0])cards[0].textContent=data.stars;if(cards[1])cards[1].textContent=data.badges.length;if(cards[2])cards[2].textContent=data.completed;renderBadges();renderHistory()}
function unlock(){const rules=[['Pemula Hebat',data.completed>=1],['Bintang Kecil',data.stars>=20],['Rajin Berlatih',data.completed>=3],['Juara Kuis',data.completed>=5],['Jagoan Matematika',data.stars>=100]];rules.forEach(([n,ok])=>{if(ok&&!data.badges.includes(n))data.badges.push(n)});store.save(data)}
function renderBadges(){const cards=$$('#lencana .grid5 .kartu');const names=['Pemula Hebat','Bintang Kecil','Rajin Berlatih','Juara Kuis','Jagoan Matematika'];const icons=['🥉','⭐','🚀','🏆','🎓'];cards.forEach((c,i)=>{const yes=data.badges.includes(names[i]);c.classList.toggle('badge-unlocked',yes);c.classList.toggle('badge-locked',!yes);c.setAttribute('aria-label',names[i]+(yes?', sudah terbuka':', masih terkunci'));c.title='Klik untuk melihat detail lencana';const ph=$('.ph',c);if(ph)ph.textContent=yes?icons[i]:'🔒';const label=Array.from(c.childNodes).find(n=>n.nodeType===3);if(label)label.textContent=' '+names[i]+(yes?' ✓':' (terkunci)')})}
function renderHistory(){const body=$('#lencana tbody');if(!body)return;body.innerHTML='';if(!data.history.length){body.innerHTML='<tr><td colspan="3">Belum ada riwayat latihan. Ayo mulai kuis!</td></tr>';return}data.history.slice().reverse().forEach((h,i)=>{const tr=document.createElement('tr');[h.name,h.topic,h.score+'% · '+h.date].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});body.append(tr)})}
function chooseTopic(i){topicIndex=Math.max(0,Math.min(topics.length-1,i));learnIndex=0;renderLearning();showPage('belajar')}
function fruitGroup(count,fruit){return '<div class="fruit-group" aria-label="'+count+' buah">'+Array.from({length:count},()=>'<span>'+fruit+'</span>').join('')+'</div>'}
function renderLearning(){const t=currentTopic(),pair=t.items[learnIndex],total=answer([pair[0],pair[1],t.op]),fruitA='🍎',fruitB=t.op==='+'?'🍊':'🍎';$('#belajar h2').textContent='Belajar Hitung: '+t.name;$('#belajar .breadcrumb').textContent='Topik > '+t.name+' > Soal '+(learnIndex+1)+' dari 5';$('#belajar .label-progres').textContent='Progres: '+Math.round((learnIndex+1)/5*100)+'%';$('#belajar .isi-progres').style.width=((learnIndex+1)/5*100)+'%';$('#belajar .gambar-hitung').innerHTML='<figure><div class="ph fruit-panel">'+fruitGroup(pair[0],fruitA)+'</div></figure><span class="operator">'+t.op+'</span><figure><div class="ph fruit-panel">'+fruitGroup(pair[1],fruitB)+'</div></figure><span class="operator">=</span><figure><div class="ph fruit-panel">'+fruitGroup(total,fruitA)+'</div></figure>';$('#belajar .persamaan').textContent=pair[0]+' '+t.op+' '+pair[1]+' = '+total;$('#belajar .narasi').textContent=pair[0]+' '+(t.op==='+'?'ditambah':'dikurangi')+' '+pair[1]+' sama dengan '+total+'.';const lis=$$('#belajar .daftar-soal li');lis.forEach((li,i)=>{li.classList.toggle('aktif',i===learnIndex);li.classList.toggle('selesai',i<learnIndex);$('button',li).textContent=(i<learnIndex?'✓ ':i===learnIndex?'▶ ':'○ ')+'Soal '+(i+1)})}
function renderQuiz(){const q=quiz[quizIndex];selected=quizAnswers[quizIndex]??null;checked=quizResults[quizIndex]!==undefined;$('#kuis .pertanyaan').textContent=q.q;$('#kuis .nomor-soal').textContent='Soal '+(quizIndex+1)+' dari '+quiz.length;$('#kuis .isi-progres').style.width=((quizIndex+1)/quiz.length*100)+'%';$('#kuis .gambar-soal').textContent='🍎  🍎  🍎   ➕   🍌  🍌  🍌';const box=$('#kuis .pilihan-jawaban');box.innerHTML='';q.opts.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String.fromCharCode(65+i)+'. '+v;b.addEventListener('click',()=>{if(checked)return;selected=v;$$('button',box).forEach(x=>x.classList.toggle('dipilih',x===b))});if(quizAnswers[quizIndex]===v)b.classList.add('dipilih');box.append(b)});const nums=$('#kuis .nomor-soal-list');nums.innerHTML='';quiz.forEach((_,i)=>{const li=document.createElement('li');li.textContent=i+1;li.tabIndex=0;li.setAttribute('role','button');if(i===quizIndex)li.classList.add('aktif');if(quizResults[i]===true)li.classList.add('benar');if(quizResults[i]===false)li.classList.add('salah');li.addEventListener('click',()=>{if(!quizFinished){quizIndex=i;renderQuiz()}});li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();li.click()}});nums.append(li)});const fb=$('#kuis .umpan-balik');fb.hidden=!checked;if(checked){const ok=quizResults[quizIndex];fb.innerHTML=ok?'<p>🎉 Jawaban Benar!</p><p>+20 Bintang</p><small>'+q.why+'</small>':'<p style="color:#c62828">Belum tepat. Jawaban yang benar: '+q.a+'</p><small>'+q.why+'</small>'}const buttons=$$('#kuis .papan-soal button');buttons[0].textContent='Periksa Jawaban';buttons[0].disabled=checked;buttons[1].textContent=quizIndex===quiz.length-1?'Lihat Hasil':'Soal Berikutnya →';buttons[1].disabled=!checked}
function checkAnswer(){if(checked)return;if(selected===null){alert('Pilih salah satu jawaban terlebih dahulu.');return}checked=true;const q=quiz[quizIndex],ok=selected===q.a,fb=$('#kuis .umpan-balik');quizResults[quizIndex]=ok;quizAnswers[quizIndex]=selected;quizCorrect=quizResults.filter(Boolean).length;fb.hidden=false;fb.innerHTML=ok?'<p>🎉 Jawaban Benar!</p><p>+20 Bintang</p><small>'+q.why+'</small>':'<p style="color:#c62828">Belum tepat. Jawaban yang benar: '+q.a+'</p><small>'+q.why+'</small>';if(ok){quizCorrect=quizResults.filter(Boolean).length;if(quizResults.filter(Boolean).length>0&&quizAnswers[quizIndex]===selected&&quizResults[quizIndex]===true&&earnedThisQuiz<quizResults.filter(Boolean).length*20){earnedThisQuiz+=20;data.stars+=20;}$$('#kuis .pilihan-jawaban button').forEach(b=>{if(b.textContent.endsWith('. '+q.a))b.style.borderColor='#22b45a'})}else{$$('#kuis .pilihan-jawaban button').forEach(b=>{if(b.textContent.endsWith('. '+q.a))b.style.borderColor='#22b45a'})}const quizButtons=$$('#kuis .papan-soal button');quizButtons[0].disabled=true;quizButtons[1].disabled=false;quizButtons[1].textContent=quizIndex===quiz.length-1?'Lihat Hasil':'Soal Berikutnya →';updateStars()}
function nextQuiz(){if(quizFinished){restartQuiz();return}if(!checked)return;if(quizIndex<quiz.length-1){quizIndex++;renderQuiz();return}quizFinished=true;data.completed++;data.history.push({name:'Latihan '+data.completed,topic:'Kuis Tebak Hasil',score:Math.round(quizCorrect/quiz.length*100),date:new Date().toLocaleDateString('id-ID')});unlock();store.save(data);updateStars();const fb=$('#kuis .umpan-balik');fb.hidden=false;fb.innerHTML='<p>🏆 Kuis Selesai!</p><p>Benar '+quizCorrect+' dari 5 soal · +'+earnedThisQuiz+' bintang</p><small>Hebat! Lihat koleksi lencana dan riwayat latihanmu.</small>';const quizButtons=$$('#kuis .papan-soal button');quizButtons[1].textContent='Ulangi Kuis';quizButtons[1].disabled=false;}
function restartQuiz(){quizIndex=0;quizCorrect=0;earnedThisQuiz=0;quizFinished=false;quizResults=[];quizAnswers=[];renderQuiz()}
function showPage(id){const page=document.getElementById(id);if(!page)return;$$('.halaman').forEach(p=>p.classList.toggle('aktif-halaman',p===page));$$('.menu-list a').forEach(a=>a.classList.toggle('aktif',a.getAttribute('href')==='#'+id));history.replaceState(null,'','#'+id);window.scrollTo(0,0)}
// Menu topik pada beranda langsung memilih kategori yang sesuai.
$$('#beranda .daftar-topik a').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();chooseTopic(i)}));
$$('#belajar .daftar-soal li button').forEach((b,i)=>b.addEventListener('click',()=>{learnIndex=i;renderLearning()}));
const learningButtons=$$('#belajar .kontrol button');learningButtons[0].addEventListener('click',()=>{learnIndex=Math.max(0,learnIndex-1);renderLearning()});learningButtons[1].addEventListener('click',()=>{const t=currentTopic(),p=t.items[learnIndex],v=answer([p[0],p[1],t.op]);if('speechSynthesis'in window){speechSynthesis.cancel();const suara = new SpeechSynthesisUtterance(p[0]+' '+(t.op==='+'?'ditambah':'dikurangi')+' '+p[1]+' sama dengan '+v);suara.lang='id-ID';suara.rate=0.85;speechSynthesis.speak(suara)}else alert('Fitur suara tidak didukung browser ini.')});learningButtons[2].addEventListener('click',()=>{if(learnIndex<currentTopic().items.length-1){learnIndex++;renderLearning()}else{alert('Kamu sudah menyelesaikan 5 kartu pada topik ini. Hebat!')}});
// Tidak ada tombol .tombol di daftar soal belajar; jangan memasang listener pada elemen yang tidak ada.
const startQuizLink=$('#beranda a[href="#kuis"]');if(startQuizLink)startQuizLink.addEventListener('click',()=>{restartQuiz();renderQuiz()});
const quizButtons=$$('#kuis .papan-soal button');quizButtons[0].addEventListener('click',checkAnswer);quizButtons[1].addEventListener('click',nextQuiz);
// Kartu panduan Guru & Ortu dapat dibuka-tutup untuk membaca penjelasan.
const guide=['Dampingi anak memilih satu topik, baca contoh, lalu kerjakan lima kartu secara berurutan. Gunakan tombol suara untuk mendengarkan cara membaca operasi hitung.','Urutan yang disarankan: Penjumlahan 1–10, Penjumlahan 11–20, Pengurangan 1–10, kemudian Pengurangan 11–20.','Gunakan benda sehari-hari seperti pensil, buah, atau mainan. Beri waktu anak mencoba sendiri dan apresiasi proses belajarnya.'];
$$('#guru .grid3 .kartu').forEach((c,i)=>{c.tabIndex=0;c.style.cursor='pointer';const p=document.createElement('p');p.textContent='Klik untuk membaca panduan.';p.style.marginTop='10px';p.hidden=true;c.append(p);const toggle=()=>{p.textContent=guide[i];p.hidden=!p.hidden};c.addEventListener('click',toggle);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
// Form kontak: validasi dan siapkan email di aplikasi email pengguna (tidak menyimpan/mengirim ke server).
const contact=$('#guru .kontak>div:last-child');const fields=$$('input,textarea',contact);const send=$('button',contact);const status=document.createElement('p');status.setAttribute('role','status');contact.append(status);send.addEventListener('click',()=>{const name=fields[0].value.trim(),msg=fields[1].value.trim();if(!name||!msg){status.textContent='Isi nama dan pesan terlebih dahulu.';return}status.textContent='Pesan siap dikirim melalui aplikasi email. Fitur pengiriman otomatis memerlukan alamat email/server.';const subject=encodeURIComponent('Pesan untuk HitungYuk dari '+name);const body=encodeURIComponent(msg+'\n\nNama: '+name);window.location.href='mailto:?subject='+subject+'&body='+body});
// Koleksi lencana: setiap kartu membuka panel detail, syarat, dan progres pencapaian.
const badgeInfo=[
 {name:'Pemula Hebat',icon:'🥉',desc:'Lencana untuk memulai perjalanan belajar berhitung.',rule:'Selesaikan minimal 1 latihan kuis.',goal:1,current:()=>data.completed,label:()=>data.completed+' dari 1 latihan'},
 {name:'Bintang Kecil',icon:'⭐',desc:'Penghargaan untuk bintang yang berhasil dikumpulkan.',rule:'Kumpulkan minimal 20 bintang.',goal:20,current:()=>data.stars,label:()=>data.stars+' dari 20 bintang'},
 {name:'Rajin Berlatih',icon:'🚀',desc:'Diberikan kepada peserta yang konsisten menyelesaikan latihan.',rule:'Selesaikan minimal 3 latihan kuis.',goal:3,current:()=>data.completed,label:()=>data.completed+' dari 3 latihan'},
 {name:'Juara Kuis',icon:'🏆',desc:'Penghargaan bagi peserta yang telah menuntaskan banyak kuis.',rule:'Selesaikan minimal 5 latihan kuis.',goal:5,current:()=>data.completed,label:()=>data.completed+' dari 5 latihan'},
 {name:'Jagoan Matematika',icon:'🎓',desc:'Lencana untuk pencapaian pengumpulan bintang yang tinggi.',rule:'Kumpulkan minimal 100 bintang.',goal:100,current:()=>data.stars,label:()=>data.stars+' dari 100 bintang'}
];
let badgeDialog=document.getElementById('badge-detail-dialog');
if(!badgeDialog){badgeDialog=document.createElement('div');badgeDialog.id='badge-detail-dialog';badgeDialog.className='badge-dialog';badgeDialog.hidden=true;badgeDialog.innerHTML='<div class="badge-dialog-box" role="dialog" aria-modal="true" aria-labelledby="badge-dialog-title"><button type="button" class="badge-dialog-close" aria-label="Tutup">×</button><div class="badge-dialog-icon"></div><h3 id="badge-dialog-title"></h3><p class="badge-dialog-desc"></p><p class="badge-dialog-rule"></p><div class="badge-progress-track"><span></span></div><p class="badge-dialog-status"></p><strong class="badge-dialog-state"></strong></div>';document.body.append(badgeDialog)}
function openBadgeDetail(i){const b=badgeInfo[i];if(!b)return;const yes=data.badges.includes(b.name);const current=b.current(),pct=Math.min(100,Math.round(current/b.goal*100));badgeDialog.querySelector('.badge-dialog-icon').textContent=yes?b.icon:'🔒';badgeDialog.querySelector('#badge-dialog-title').textContent=b.name;badgeDialog.querySelector('.badge-dialog-desc').textContent=b.desc;badgeDialog.querySelector('.badge-dialog-rule').textContent='Syarat: '+b.rule;badgeDialog.querySelector('.badge-progress-track span').style.width=pct+'%';badgeDialog.querySelector('.badge-dialog-status').textContent='Progres: '+b.label()+' ('+pct+'%)';badgeDialog.querySelector('.badge-dialog-state').textContent=yes?'✓ Lencana berhasil dibuka!':'🔒 Lencana belum terbuka';badgeDialog.hidden=false;badgeDialog.querySelector('.badge-dialog-close').focus()}
$$('#lencana .grid5 .kartu').forEach((c,i)=>{c.tabIndex=0;c.setAttribute('role','button');c.style.cursor='pointer';c.addEventListener('click',()=>openBadgeDetail(i));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openBadgeDetail(i)}})});
badgeDialog.addEventListener('click',e=>{if(e.target===badgeDialog||e.target.closest('.badge-dialog-close'))badgeDialog.hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!badgeDialog.hidden)badgeDialog.hidden=true});
// Perbarui ringkasan dan isi awal aplikasi.
updateStars();renderLearning();renderQuiz();
// Topik hitung dari tautan menu tetap membuka halaman belajar.
$$('a[href="#belajar"]').forEach(a=>a.addEventListener('click',()=>{renderLearning()}));
})();
