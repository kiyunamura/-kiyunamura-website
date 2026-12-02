const D = window.SITE_DATA;
document.querySelector('#menuBtn')?.addEventListener('click',()=>document.querySelector('.nav').classList.toggle('open'));
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.nav').classList.remove('open')));
// News
document.querySelector('#newsList').innerHTML = D.news.map(n=>`<article class="card"><div class="meta">${n.date}</div><h3>${n.title}</h3><p>${n.text}</p>${n.link?`<a href="${n.link}" target="_blank" rel="noopener">詳しく見る →</a>`:''}</article>`).join('');
// Works
document.querySelector('#worksGrid').innerHTML = D.works.map(w=>`<article class="card work"><div class="thumb">${w.image?`<img src="${w.image}" alt="${w.title}">`:`<span>● ●<br>${w.year}</span>`}</div><div class="meta">${w.year}${w.material?' ・ '+w.material:''}${w.size?' ・ '+w.size:''}</div><h3>《${w.title}》</h3><p>${w.description||''}</p>${w.shop?`<a href="${w.shop}" target="_blank" rel="noopener">ショップで見る →</a>`:''}</article>`).join('');
// Exhibitions
document.querySelector('#exList').innerHTML = D.exhibitions.map(e=>`<div class="ex-row"><div><strong>「${e.title}」</strong> ${e.current?'<span class="badge">開催中</span>':''}<div class="meta">${e.venue}（${e.city}）・${e.type}</div></div><div class="meta">${e.date}</div></div>`).join('');
// Profile lists
document.querySelector('#awardsList').innerHTML = D.artist.awards.map(a=>`<li><strong>${a.year}</strong> ${a.text}</li>`).join('');
document.querySelector('#mediaList').innerHTML = D.artist.media.map(m=>`<li>${m}</li>`).join('');
document.querySelector('#year').textContent = new Date().getFullYear();
