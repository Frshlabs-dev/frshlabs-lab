<?php defined('ABSPATH')||exit; ?>

<div id="vp">
<div id="fly"></div>

<div style="position:sticky;top:0;z-index:30;height:0">
<header class="row flnav" style="justify-content:space-between;background:#0A0C00;border-bottom:1px solid rgba(255,255,255,.08)"><a href="<?php echo esc_url(home_url('/')); ?>" class="fllogo" aria-label="frshlabs home"><?php echo flab_logo_svg( '', '' ); // phpcs:ignore ?></a><nav class="row" aria-label="Primary" style="gap:14px;font-size:12px"><?php flab_nav(); ?><a class="mono flph" href="tel:<?php echo esc_attr(flab_tel()); ?>"><?php echo esc_html(flab_opt('phone')); ?></a><a class="lr go" href="<?php echo esc_url(home_url('/contact/')); ?>" style="padding:7px 12px;font-size:10px"><i></i>Let's Talk</a></nav></header>
<div class="row mono secl" style="position:absolute;top:58px;gap:8px"><span class="live"><i></i></span><span id="secl">FL-00 · Chamber</span></div>
<div style="position:absolute;left:0;top:0;height:2px;background:#FF0000;width:0" id="bar"></div></div>

<section data-l="FL-00 · Chamber" id="chamber" class="dk sp">
<div class="chpin">
<div class="row chkk"><span class="mono rd">Bench 03 · 7 open experiments</span><span class="mono chT" id="chT" aria-hidden="true">T-00:03</span></div>
<h1 class="chh">Top Best Digital Marketing Agency</h1>
<p class="chp">As a top best digital marketing agency we're leading in innovation through our team of marketing experts and digital marketing agency services. We work with startups, businesses, and corporations in different industries to develop unique digital marketing experiences.</p>
<div class="row chgo"><a class="lr go" href="<?php echo esc_url(home_url('/contact/')); ?>"><i></i>Let's Talk</a><a class="chmore" href="<?php echo esc_url(home_url('/about-us/')); ?>">Learn More</a></div>
</div>
</section>

<?php include FLAB_DIR . 'templates/hero-video.php'; ?>



<section data-l="FL-02 · Active case files" id="svcintro" class="dk sp">
<div class="mono rd">FL-02 · Active case files</div>
<h2 class="h svh">Digital Marketing Agency Services</h2>
<p class="m svp">As a top best digital marketing agency, we take the initiative to empower your brand through our digital marketing services. Our team implements digital marketing services and strategies that align with your brand's current goals and needs. We help solve digital marketing problems through innovative solutions from idea to launch. We consult you every step of the way in order to help you execute your marketing strategy.</p>
</section>

<section data-l="FL-02 · Active case files" id="services" class="lt sp">
<div class="mono rd">FL-02 · Active case files</div>
<div class="svhd"><a class="svq" href="<?php echo esc_url(home_url('/marketing/')); ?>"><i></i>Digital Marketing Agency Services</a><p class="svl">Projecting your brand's voice through the competitive noise in your industry can be challenging when it comes to online digital marketing.</p><p class="m svb">We help implement and define your online digital marketing strategy by targeting your audience through emotive instances and experiences that generate brand engagement. We create and install multiple digital marketing touchpoints that provide insight when users interact with your brand.</p></div>
<?php include FLAB_DIR . 'templates/services-folders.php'; ?>
</section>

<?php include FLAB_DIR . 'templates/audits.php'; ?>

<section data-l="FL-04 · Field report" id="s3" class="dk sp">
<div class="dclwrap" id="dcl">
<div class="mono rd dclk">FL-04 · Field report</div>
<h2 class="h dclh">Empowering Your Business in the Digital Realm</h2>
<p class="m dclp">As a leading top best digital marketing agency we take pride in the services and expertise we bring to the table. If you ask our clients what it's like working with frshlabs, they'll talk about how much we care about their success. For us, real relationships fuel real success.</p>
<div class="dclst">
<div class="st"><div class="h cn" data-v="<?php echo (int)flab_opt('years'); ?>"><?php echo (int)flab_opt('years'); ?>+</div><div class="mono">Years of experience</div></div>
<div class="st"><div class="h cn" data-v="<?php echo (int)flab_opt('projects'); ?>"><?php echo (int)flab_opt('projects'); ?>+</div><div class="mono">Successful Projects</div></div>
</div>
</div>
<?php include FLAB_DIR . 'templates/manifest.php'; ?>
</section>

<?php include FLAB_DIR . 'templates/wiretap.php'; ?>

<?php include FLAB_DIR . 'templates/findings-bento.php'; ?>



<section data-l="FL-07 · Lab notes" id="board" class="lt sp">
<div class="mono rd">FL-07 · Lab notes</div><div class="hd"><h2 class="h h2">FRSH INSIGHTS</h2><a class="mono incta" href="<?php echo esc_url(get_option('page_for_posts')?get_permalink(get_option('page_for_posts')):home_url('/blog/')); ?>">Read more insights <span aria-hidden="true">→</span></a></div><p class="mono inhint">Hover a note to read the excerpt</p>
<?php flab_board(); ?>
</section>


<section data-l="FL-08 · Intake" id="hello" class="lt sp pc">
<div class="mono rd">FL-08 · Intake</div>
<div style="display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:26px;margin-top:10px">
<div><h2 class="h" style="font-size:38px">A Frsh Hello,</h2><p class="m"><a href="tel:<?php echo esc_attr(flab_tel()); ?>" style="color:inherit;text-decoration:none"><?php echo esc_html(flab_opt('phone')); ?></a></p><div class="mono" style="margin-top:14px;line-height:1.9">Response time · 1 business day<br>Languages · EN / ES</div>
<div class="mono" style="margin-top:26px">Lab locations · Field stations</div>
<?php flab_stations(); ?>
</div>
<?php $flab_cf = flab_cf7_form_id(); if ( $flab_cf ) : ?>
<div class="card flform flcf7" style="padding:22px"><div class="row" style="justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px"><span class="mono">Lab intake</span><span class="mono">No. <span id="fno" style="color:#fff"></span></span></div><?php echo do_shortcode( '[contact-form-7 id="' . (int) $flab_cf . '" html_class="flcf"]' ); // phpcs:ignore ?></div>
<?php else : ?>
<form class="card flform" id="intake" style="padding:22px" novalidate>
<div class="row" style="justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px"><span class="mono">Lab intake</span><span class="mono">No. <span id="fno" style="color:#fff"></span></span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;margin-top:14px"><div><label class="mono" for="fnm">Name</label><input class="in" id="fnm" name="name" autocomplete="name" required></div><div><label class="mono" for="fe">Email</label><input class="in" id="fe" name="email" type="email" autocomplete="email" required></div></div>
<div style="margin-top:14px"><label class="mono" for="city">Select City</label><select id="city" name="city" required><option value=""></option><option>Miami</option><option>NYC</option><option>Philly</option><option>Los Angeles</option><option>Lehigh Valley</option></select></div>
<fieldset style="border:0;padding:0;margin:16px 0 0"><legend class="mono">Services Needed</legend>
<div id="svn" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><?php foreach(array('Consultancy','Digital Marketing','Web/App Dev.','UI/UX Design','SEO','Ecommerce') as $sv): ?><label class="chk"><input type="checkbox" name="services[]" value="<?php echo esc_attr($sv); ?>"><?php echo esc_html($sv); ?></label><?php endforeach; ?></div></fieldset>
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<button class="lr" id="fgo" type="submit" style="margin-top:18px"><i></i>Let's Talk</button><div id="fo" class="mono" role="status" style="margin-top:10px;color:rgba(255,255,255,.75);text-transform:none;font-size:11px"></div>
<div class="m" style="font-size:10px;margin-top:12px;line-height:1.5">By submitting, you agree to our <a href="<?php echo esc_url(get_privacy_policy_url()?:home_url('/privacy-policy/')); ?>" style="color:#fff">Privacy Policy</a>.</div></form>
<?php endif; ?></div></div></section>

<footer data-l="Locations" id="ft" class="dk" style="padding:40px 20px 0;overflow:hidden;border-top:1px solid rgba(255,255,255,.07)">
<div class="row mono" style="justify-content:space-between;margin-top:0;flex-wrap:wrap"><span>FRSHLABS © COPYRIGHT <?php echo esc_html(gmdate('Y')); ?>. ALL RIGHTS RESERVED.</span><a href="<?php echo esc_url(get_privacy_policy_url()?:home_url('/privacy-policy/')); ?>" style="color:inherit;text-decoration:none">Privacy Policy</a></div>
<div id="wm" aria-hidden="true" style="transform:translateY(60%)"><?php echo flab_logo_svg( '', '' ); // phpcs:ignore ?></div>
</footer>
</div>
