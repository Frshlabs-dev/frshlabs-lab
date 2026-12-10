<?php
/* RFP / project brief submission: opened from the top bar on every page. */
defined( 'ABSPATH' ) || exit;
?>
<dialog class="flrfp fl-ink" id="flrfp" aria-labelledby="flrfph">
<form class="flrfpf" novalidate enctype="multipart/form-data">
<div class="flrfpt"><span class="mono">Request for proposal</span><button type="button" class="flrfpx" data-rfpx aria-label="Close">Close</button></div>
<h2 class="flrfph" id="flrfph">Send us your RFP</h2>
<p class="flrfpp">Upload the RFP or brief and tell us when proposals are due. A strategist reviews it and replies within one business day with questions or a proposal date.</p>
<div class="flrfpg">
<div><label class="mono" for="rfn">Name</label><input class="in" id="rfn" name="name" autocomplete="name" required></div>
<div><label class="mono" for="rfe">Work email</label><input class="in" id="rfe" name="email" type="email" autocomplete="email" required></div>
<div><label class="mono" for="rfc">Company</label><input class="in" id="rfc" name="company" autocomplete="organization"></div>
<div><label class="mono" for="rfp">Phone</label><input class="in" id="rfp" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div>
<div><label class="mono" for="rfd">Proposals due</label><input class="in" id="rfd" name="deadline" type="date"></div>
<div class="flrfpu"><span class="mono">RFP or brief</span><label class="flrfpd" for="rff"><input id="rff" name="rfp" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"><b>Choose a file</b><span class="flrfpn">PDF, Word, Excel, PowerPoint or zip, up to 15 MB</span></label></div>
</div>
<label class="mono" for="rfm">Anything we should know?</label><textarea class="in" id="rfm" name="brief" rows="3" placeholder="Scope, budget range, questions deadline, portal link"></textarea>
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<div class="flrfpa"><button class="flrfps" type="submit">Submit RFP</button><div class="flrfpo mono" role="status"></div></div>
<p class="flrfpl">By submitting, you agree to our <a href="<?php echo esc_url( get_privacy_policy_url() ?: home_url( '/privacy-policy/' ) ); ?>">Privacy Policy</a>. Files are shared only with the FrshLabs team.</p>
</form>
</dialog>
<script data-flab-inline>(function(){var d=document.getElementById('flrfp');if(!d)return;var f=d.querySelector('form'),o=f.querySelector('.flrfpo'),fi=f.querySelector('#rff'),fn=f.querySelector('.flrfpn'),b=f.querySelector('.flrfps');function open(){if(d.showModal)d.showModal();else d.setAttribute('open','');setTimeout(function(){f.querySelector('#rfn').focus()},50)}function close(){d.close?d.close():d.removeAttribute('open')}document.addEventListener('click',function(e){if(e.target.closest('[data-rfp]')){e.preventDefault();open()}else if(e.target.closest('[data-rfpx]'))close()});d.addEventListener('click',function(e){if(e.target===d)close()});fi.addEventListener('change',function(){fn.textContent=fi.files[0]?fi.files[0].name+' · '+Math.max(1,Math.round(fi.files[0].size/1024))+' KB':'PDF, Word, Excel, PowerPoint or zip, up to 15 MB'});f.addEventListener('submit',function(e){e.preventDefault();var n=f.querySelector('[name=name]'),m=f.querySelector('[name=email]');n.classList.remove('err');m.classList.remove('err');if(!n.value.trim()){n.classList.add('err');o.textContent='Add your name.';n.focus();return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim())){m.classList.add('err');o.textContent='Add a valid email.';m.focus();return}if(fi.files[0]&&fi.files[0].size>15*1048576){o.textContent='That file is over 15 MB. Email it to us instead.';return}var fd=new FormData(f);fd.append('action','flab_request');fd.append('kind','rfp');fd.append('nonce',window.FLAB?FLAB.nonce:'');fd.append('page',location.href);fd.append('ref','RFP');b.disabled=true;o.textContent='Sending';fetch(window.FLAB?FLAB.ajax:'',{method:'POST',body:fd,credentials:'same-origin'}).then(function(r){return r.json()}).then(function(r){if(r&&r.success){o.textContent='Got it. A strategist replies within one business day.';f.reset();fn.textContent='PDF, Word, Excel, PowerPoint or zip, up to 15 MB';if(window.dataLayer)dataLayer.push({event:'lab_request',form:'rfp'})}else{o.textContent=(r&&r.data&&r.data.msg)||'That did not send. Call us instead.'}b.disabled=false}).catch(function(){o.textContent='Network error. Try again.';b.disabled=false})})})();</script>
