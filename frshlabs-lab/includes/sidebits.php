<?php
/* Shared conversion pieces: the in-page audit card and the side intake form (articles and service pages). */
defined( 'ABSPATH' ) || exit;

function flab_audit_card() {
	return '<aside class="acta fl-ink"><div class="actal"><span class="mono actak">FL-03 · Free lab test</span><p class="actah">How does your site score?</p><p class="actas">Speed, SEO, mobile and security, checked in 60 seconds. Free, no signup.</p><form class="actaf" novalidate><label class="mono" for="actau">Your website</label><div class="actar"><input class="actau" id="actau" name="url" placeholder="yourbrand.com" inputmode="url" autocomplete="url"><button type="submit" class="actab">Run the audit</button></div></form></div><div class="actav" aria-hidden="true"><div class="actag"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="actat"/><circle cx="60" cy="60" r="50" class="actas2"/></svg><b>?</b><small class="mono">Score</small></div><ul class="mono"><li><span>Speed</span><i><u></u></i></li><li><span>SEO</span><i><u></u></i></li><li><span>Mobile</span><i><u></u></i></li><li><span>Security</span><i><u></u></i></li></ul></div><div class="actanb"><p><b>No website yet?</b> We will map out the site, brand and first campaigns from scratch.</p><button type="button" class="actans actanbb">Plan my site</button></div></aside>';
}

function flab_side_form( $key = '', $ref = '' ) {
	if ( '' === $ref ) {
		$ref = ( is_singular( 'post' ) ? 'From the article: ' : 'From the page: ' ) . get_the_title();
	}
	$flab_svmap = array( 'seo' => 'SEO', 'digital-marketing' => 'Digital Marketing', 'lead-generation' => 'Digital Marketing', 'web-design' => 'Web/App Dev.', 'app-development' => 'Web/App Dev.', 'branding' => 'UI/UX Design', 'ecommerce' => 'Ecommerce', 'advertising' => 'Advertising', 'videography' => 'Videography', 'search-engine-optimization' => 'SEO', 'marketing' => 'Digital Marketing', 'brand-creation' => 'UI/UX Design' );
$flab_pick  = isset( $flab_svmap[ $key ] ) ? $flab_svmap[ $key ] : '';
?>
<form class="artform card flform fl-ink" novalidate data-ref="<?php echo esc_attr( $ref ); ?>">
<div class="row artfh"><span class="mono">Lab intake</span><span class="mono">No. <span class="afno"></span></span></div>
<label class="mono" for="afn">Name</label><input class="in" id="afn" name="name" autocomplete="name" required>
<label class="mono" for="afe">Email</label><input class="in" id="afe" name="email" type="email" autocomplete="email" required>
<label class="mono" for="afp">Phone</label><input class="in" id="afp" name="phone" type="tel" autocomplete="tel" inputmode="tel">
<fieldset class="artsv"><legend class="mono">Services Needed</legend><div><?php foreach ( array( 'Consultancy', 'Digital Marketing', 'Web/App Dev.', 'UI/UX Design', 'SEO', 'Ecommerce', 'Advertising', 'Videography' ) as $sv ) : ?><label class="chk"><input type="checkbox" name="services[]" value="<?php echo esc_attr( $sv ); ?>"<?php checked( $sv, $flab_pick ); ?>><?php echo esc_html( $sv ); ?></label><?php endforeach; ?></div></fieldset>
<?php echo flab_budget_markup( '', 'abud' ); // phpcs:ignore ?>
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<button class="lr" type="submit"><i></i>Let's Talk</button>
<div class="artfo mono" role="status"></div>
<div class="m artpp">By submitting, you agree to our <a href="<?php echo esc_url( get_privacy_policy_url() ?: home_url( '/privacy-policy/' ) ); ?>">Privacy Policy</a>.</div>
</form>
<?php
}

function flab_side_js() {
	?>
<script data-flab-inline>document.addEventListener('submit',function(e){var f=e.target.closest('.artform');if(!f)return;e.preventDefault();var o=f.querySelector('.artfo'),n=f.querySelector('[name=name]'),m=f.querySelector('[name=email]'),b=f.querySelector('button');n.classList.remove('err');m.classList.remove('err');if(!n.value.trim()){n.classList.add('err');o.textContent='Add your name.';n.focus();return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim())){m.classList.add('err');o.textContent='Add a valid email.';m.focus();return}var fd=new FormData(f);fd.append('action','flab_request');fd.append('kind','intake');fd.append('nonce',window.FLAB?FLAB.nonce:'');fd.append('page',location.href);if(f.dataset.ref)fd.append('brief',f.dataset.ref);fd.append('ref',(f.querySelector('.afno')||{}).textContent||'');b.disabled=true;o.textContent='Sending';fetch(window.FLAB?FLAB.ajax:'',{method:'POST',body:fd,credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){if(d&&d.success){o.textContent='Lab request '+f.querySelector('.afno').textContent+' logged. A strategist replies within one business day.';f.reset();if(window.dataLayer)dataLayer.push({event:'lab_request',form:'article'})}else{o.textContent=(d&&d.data&&d.data.msg)||'That did not send. Call us instead.';b.disabled=false}}).catch(function(){o.textContent='Network error. Try again.';b.disabled=false})});(function(){var f=document.querySelector('.artform');if(!f)return;var no=f.querySelector('.afno');if(no)no.textContent='FL-'+Math.floor(1000+Math.random()*8999);})();</script>
	<?php
}
