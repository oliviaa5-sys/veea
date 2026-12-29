const $=s=>document.querySelector(s),dialog=$('dialog')
const areas=[
['Clinical patterns','How symptoms, test results and diagnoses vary across care settings.','Consider two clinics that see many patients with a fever. One clinic can test on site. The other sends samples to a regional lab. How much of the difference in their recorded diagnoses reflects access to testing?','We want to design comparisons that keep the symptoms, available tests and final diagnosis together.'],
['Research technology','Tools to help research teams compare records across clinics and regions.','Two clinics may use different words for the same observation. A blank field might mean a test was unavailable, a result is pending, or nobody recorded it.','We’re exploring ways for researchers to trace each observation to its source and document what a missing value means before combining records.'],
['Medical AI evaluation','Ways to assess how clinical AI performs in different patient populations.','An average accuracy score can hide important differences between sites. Which mistakes become more frequent when a tool encounters a new mix of patients?','We’re interested in clinician-led reviews that compare errors across settings and identify where more evidence is needed.']]
function art(i){
 let paths=''
 for(let j=0;j<52;j++){
 const t=j/51
 if(i===0)paths+='<path d="M-10 '+(86+t*65)+' Q65 '+(10+t*190)+' 165 '+(99-t*31)+' T410 '+(130-t*90)+'" fill="none" stroke="#7153ea" stroke-width=".82" opacity=".64"/>'
 if(i===1){
 let x=j*8-4,y=44*Math.cos(j*.165),h=83-j*.2
 paths+='<path d="M'+x+' '+(h-y)+'v'+(2*y)+'" stroke="#588ceb" opacity=".5" stroke-width="1.7"/><circle cx="'+x+'" cy="'+(h-y)+'" r="3.6" fill="#5081db"/><circle cx="'+x+'" cy="'+(h+y)+'" r="3.6" fill="#94b5ff"/>'}
 if(i===2){let x=200+Math.sin(j*76)*192,y=80+Math.cos(j*27)*69
 for(let k=0;k<j;k++){let a=200+Math.sin(k*76)*192,b=80+Math.cos(k*27)*69
 if(Math.hypot(x-a,y-b)<69)paths+='<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="#9671eb" opacity=".45"/>'}
 paths+='<circle cx="'+x+'" cy="'+y+'" r="'+(1.7+j%5)+'" fill="#986cee"/>'}
 }
 return '<svg class="art" aria-hidden="true" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice">'+paths+'</svg>'
}
function show(title,tag,html){$('#body').innerHTML='<div class="label">'+tag+'</div><h2>'+title+'</h2>'+html;dialog.showModal();dialog.scrollTop=0}
areas.forEach(([title,desc,question,plan],i)=>{
 let b=document.createElement('button');b.className='card';b.innerHTML=art(i)+'<div class="inner"><h3>'+title+'</h3><p>'+desc+'</p><span class="more">Learn more <svg><use href="#arrow"/></svg></span></div>'
 b.onclick=()=>{show(title,'Our focus','<p>'+question+'</p><p>'+plan+'</p><a class="more" href="#research">See our research questions →</a>');$('#body a').onclick=()=>dialog.close()}
 $('#cards').append(b)
})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
$('[data-privacy]').onclick=()=>show('Privacy','MAULIV','<p>This page uses no analytics or advertising cookies. The contact form prepares a draft in your email app. This website does not store your message.</p><p>Please leave out patient details and personal medical information.</p>')
const inbox='hello@mauliv.com'
document.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>{
show('Get in touch','MAULIV','<p>Prepare a message for <a href="mailto:'+inbox+'">'+inbox+'</a>. Please leave out patient information.</p><form><label>Topic<select><option>Research collaboration</option><option>Clinical partnership</option><option>Technology inquiry</option><option>Other</option></select></label><label>Name<input required maxlength="90" autocomplete="name"></label><label>Message<textarea rows="4" required maxlength="900"></textarea></label><button class="cta">Open email draft ↗</button><p role="status"></p></form>')
$('form').onsubmit=e=>{e.preventDefault();let msg=$('textarea').value+'\n\n'+$('input').value;location.href='mailto:'+inbox+'?subject='+encodeURIComponent($('select').value)+'&body='+encodeURIComponent(msg);$('[role=status]').textContent='Send the draft in your email app. If it didn’t open, you can copy your message and email '+inbox+'.'}
})
function menu(open){$('#links').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',open);$('#toggle').textContent=open?'×':'☰'}
$('#toggle').onclick=()=>menu(!$('#links').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function current(){let a=[...document.querySelectorAll('nav a')],selected=a.filter(l=>$(l.hash).getBoundingClientRect().top<150).pop()||a[0];if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)selected=a.at(-1);a.forEach(l=>l.classList.toggle('active',l===selected))}
window.addEventListener('scroll',current);current()
