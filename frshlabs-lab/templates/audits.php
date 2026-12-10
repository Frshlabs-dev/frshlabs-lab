<?php
/* FL-03 · Free lab tests: the FrshLabs Table. Visitors add their site, the lab tests the 7 services (elements),
   the table becomes their report and the email form takes the other side. Text is server-rendered for SEO. */
defined( 'ABSPATH' ) || exit;
$flab_els = flab_pt_elements();
$flab_pos = array( 'dm' => '1/1', 'se' => '1/2', 'lg' => '1/3', 'av' => '2/3', 'wd' => '3/3', 'br' => '4/3', 'ec' => '5/3', 'ad' => '6/3' );
$flab_n   = 0;
?>
<section data-l="FL-03 · Free lab tests" id="audits" class="dk sp ptx"<?php echo empty( $GLOBALS["flab_ctx"]["auditflow"] ) ? "" : " data-nostage"; ?>>
<div class="ptcard pth">
<div class="pthl">
<div class="mono rd">FL-03 · Free lab tests</div>
<h2 class="h pthh"><span>Find your brand's missing elements.</span></h2>
<p class="pthp">Enter your website and the lab scores it across the 8 areas that grow a brand online, from SEO and ads to branding and web design. In about a minute you get your score for each one and a clear list of what to fix first.</p>
<form class="actaf pthf" novalidate><label class="mono" for="pthu">Enter your website</label><div class="actar"><input class="actau" id="pthu" name="url" placeholder="yourbrand.com" inputmode="url" autocomplete="url"><button type="submit" class="actab">Run the audit</button></div><div class="pthor"><span class="mono">No website yet?</span><button type="button" class="actans pthns">Plan my site from scratch</button></div></form>
<ul class="pthk"><li><b>46</b><span>checks on your site</span></li><li><b>8</b><span>growth areas scored</span></li><li><b>~1<small>min</small></b><span>to your full report</span></li><li><b>Free</b><span>no account or card</span></li></ul>
</div>
<div class="pthr fl-ink" aria-hidden="true">
<div class="pthrh"><span class="mono">Lab report</span><span class="mono rd">Waiting for a site</span></div>
<div class="pthrs"><div class="actag"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="actat"/><circle cx="60" cy="60" r="50" class="actas2"/></svg><b>?</b><small class="mono">Score</small></div><p class="mono">Your score lands here, element by element.</p></div>
<ul class="pthe"><?php $flab_k = 0; foreach ( flab_pt_elements() as $flab_e ) : ?><li><i><?php echo esc_html( $flab_e[0] ); ?></i><span class="mono"><?php echo esc_html( $flab_e[1] ); ?></span><em><u style="animation-delay:<?php echo esc_attr( ( $flab_k++ ) * 0.18 ); ?>s"></u></em></li><?php endforeach; ?></ul>
</div>
</div>
<div class="pt" id="pt">
<div class="pt-copy">
<h2 class="pt-kick">Free Digital Marketing Audit</h2>
<p class="pt-h">Find your brand's missing elements.</p>
<p class="pt-lede">Eight elements make a brand grow online. Add your website and our lab tests every one you use, live, then shows you what to fix first.</p>
<form class="pt-form" id="ptf" novalidate>
<label for="ptu">Your website</label>
<div class="pt-field"><span aria-hidden="true">https://</span><input id="ptu" name="url" placeholder="yourbrand.com" autocomplete="url" inputmode="url"></div>
<div class="pt-err" id="pte" role="alert"></div>
<button class="pt-run" id="ptgo" type="submit">Run the lab</button>
</form>
<button type="button" class="pt-ns" id="ptns">No website yet? <b>Start here</b></button>
<p class="pt-fine">Use the report on your own, or have us handle the fixes.</p>
<div class="pt-bp" id="ptbp" hidden>
<div class="pt-bpk"><span>No website yet · <span id="ptbpn">1</span>/6</span><button type="button" class="pt-bpx" id="ptbpx">I have a website</button></div>
<p class="pt-bpq" id="ptbpq">What's your brand called?</p>
<div id="ptbpa"></div>
<div class="pt-bpr"><i id="ptbpb"></i></div>
<p class="pt-bpt">Tap an answer. Takes about a minute.</p>
</div>
</div>
<div class="pt-table" id="ptt"><div class="pt-poster"><i class="pt-c1"></i><i class="pt-c2"></i>
<div class="pt-title"><span><b>The FrshLabs Table</b> of growth elements</span><span id="ptstat">8 elements · 46 checks</span></div>
<div class="pt-grid fl-ink" id="ptg"><div class="pt-beam" id="ptbeam"></div>
<div class="pt-brand" id="ptb" aria-live="polite"><div class="pt-row"><span>00</span><span id="ptbsc">Your score</span></div><div class="pt-bsy" id="ptbsy"></div><div><div class="pt-bnm" id="ptbnm">Your brand</div><div class="pt-bst" id="ptbst">Add your website to join the table</div></div><div class="pt-log" id="ptlog" aria-hidden="true"></div><div class="pt-xr" id="ptxr" aria-hidden="true"><canvas id="ptxc"></canvas><div class="pt-xh"><span id="ptxs">X-ray · sample site</span><span id="ptxp"></span></div></div></div>
<?php foreach ( $flab_els as $k => $e ) : $flab_n++; list( $c, $r ) = explode( '/', $flab_pos[ $k ] ); ?>
<?php $flab_sp = flab_specimens()[ $k ] ?? null; ?>
<a class="pt-el" id="pt-<?php echo esc_attr( $k ); ?>" data-k="<?php echo esc_attr( $k ); ?>" href="<?php echo esc_url( home_url( $e[2] ) ); ?>" style="grid-column:<?php echo (int) $c; ?>;grid-row:<?php echo (int) $r; ?>"><?php if ( $flab_sp ) : ?><img class="pt-img" src="<?php echo esc_url( FLAB_URL . 'assets/img/specimens/' . $flab_sp[0] . '.svg' ); ?>" alt="<?php echo esc_attr( $flab_sp[1] ); ?>" width="300" height="324" loading="lazy" decoding="async"><?php endif; ?><span class="pt-row"><span><?php echo esc_html( sprintf( '%02d', $flab_n ) ); ?></span><span class="pt-sc"></span></span><span class="pt-sy"><?php echo esc_html( $e[0] ); ?></span><span><span class="pt-nm"><?php echo esc_html( $e[1] ); ?></span><span class="pt-dots" aria-hidden="true"></span></span></a>
<?php endforeach; ?>
</div>
<div class="pt-under"><span style="grid-column:1/3">Growth</span><span style="grid-column:3/5">Brand and web</span><span style="grid-column:5/7">Commerce</span></div>
<div class="pt-legend"><div><i class="pt-k1"></i>Working well<i class="pt-k2"></i>Needs work<i class="pt-k3"></i>Not used yet</div><div id="pthint">Each dot is one check</div></div>
</div><div class="pt-det" id="ptdet" role="dialog" aria-label="What we found"></div></div>
<div class="pt-send" id="pts">
<div class="pt-kick">Your report is ready</div>
<h3 class="pt-h">Get the fixes.</h3>
<p class="pt-lede">We'll email your full report: every check we ran, what we found, and exactly how to fix each one. Free.</p>
<ul class="pt-inc"><li>A section for each element we tested</li><li>The fixes in the order we'd do them</li><li>An optional free 15-minute call with our team</li></ul>
<form id="ptf2" novalidate>
<div class="pt-field"><input id="ptnm" placeholder="Your name" autocomplete="name" aria-label="Your name"></div>
<div class="pt-field"><input id="ptem" type="email" placeholder="you@brand.com" autocomplete="email" aria-label="Email"></div>
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<div class="pt-err" id="pte2" role="alert"></div>
<button class="pt-run" id="ptsend" type="submit">Send my report</button>
</form>
<p class="pt-tip">Tap any element on the table to see what we found.</p>
<button class="pt-again" id="ptagain" type="button">Test another website</button>
</div>
<div class="pt-send pt-bps" id="ptbps">
<div class="pt-kick">Your blueprint is ready</div>
<h3 class="pt-h">Let's build it.</h3>
<p class="pt-lede" id="ptbpl">Tell us where to reach you. We reply within one business day with a plan for your brand, in English or Spanish.</p>
<ul class="pt-inc" id="ptbpu"></ul>
<form id="ptf3" novalidate>
<div class="pt-field"><input id="ptbnm2" placeholder="Your name" autocomplete="name" aria-label="Your name"></div>
<div class="pt-field"><input id="ptbem" type="email" placeholder="you@brand.com" autocomplete="email" aria-label="Email"></div>
<div class="pt-field"><input id="ptbph" type="tel" placeholder="Phone (optional)" autocomplete="tel" aria-label="Phone"></div>
<?php echo flab_budget_markup( '', 'pbud' ); // phpcs:ignore ?>
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<div class="pt-err" id="pte3" role="alert"></div>
<button class="pt-run" id="ptbsend" type="submit">Send my blueprint</button>
</form>
<button class="pt-again" id="ptbback" type="button">Change my answers</button>
</div>
</div>
</section>
<script data-flab-inline>(function(){var sec=document.getElementById('audits');function open(){if(!sec||sec.classList.contains('pt-open'))return;sec.classList.add('pt-open');window.dispatchEvent(new Event('resize'))}document.addEventListener('submit',function(e){var f=e.target.closest('.actaf');if(!f)return;e.preventDefault();var i=f.querySelector('.actau'),v=i.value.trim(),u=document.getElementById('ptu'),pf=document.getElementById('ptf');if(!v){if(sec&&sec.contains(f)){i.focus();f.querySelector('.actar').classList.add('err');setTimeout(function(){f.querySelector('.actar').classList.remove('err')},900)}else if(sec){sec.scrollIntoView({behavior:'smooth',block:'start'});var c=sec.querySelector('.actau');setTimeout(function(){c&&c.focus({preventScroll:true})},500)}return}if(u)u.value=v;open();if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});if(pf)setTimeout(function(){pf.requestSubmit?pf.requestSubmit():pf.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))},450)});document.addEventListener('click',function(e){var b=e.target.closest('.actans');if(!b)return;open();var n=document.getElementById('ptns');sec&&sec.scrollIntoView({behavior:'smooth',block:'start'});n&&setTimeout(function(){n.click()},300)})})();</script>
