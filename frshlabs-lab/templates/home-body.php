<?php defined('ABSPATH')||exit; ?>

<div id="vp">
<div id="fly"></div>

<div style="position:sticky;top:0;z-index:30;height:0">
<header class="row flnav fln2" style="justify-content:space-between;background:#0A0C00"><a href="<?php echo esc_url(home_url('/')); ?>" class="fllogo" aria-label="frshlabs home"><?php echo flab_logo_svg( '', '' ); // phpcs:ignore ?></a><div class="row mono secl"><span class="live"><i></i></span><span id="secl">FL-01 · Chamber</span></div><span class="flsp" aria-hidden="true"></span><nav class="row" aria-label="Primary" style="gap:14px;font-size:12px"><?php flab_nav(); ?><a class="flaud" href="<?php echo esc_url( home_url( '/#audits' ) ); ?>" data-test="1">Free marketing audit</a><a class="mono flph" href="tel:<?php echo esc_attr(flab_tel()); ?>"><?php echo esc_html(flab_opt('phone')); ?></a><button type="button" class="mg-burger" id="mgb" aria-label="Open the menu" aria-controls="mega" aria-expanded="false"><i></i><i></i><span>Menu</span></button><button type="button" class="mg-x" id="mgx" aria-label="Close the services menu" hidden><span>Close</span><i aria-hidden="true"></i></button><button type="button" class="flacc" id="flacc" aria-haspopup="dialog" aria-controls="flpanel" aria-expanded="false" aria-label="Language and accessibility"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7.5h14M5 16.5h14"/></svg><b><?php echo function_exists( 'flab_is_es' ) && flab_is_es() ? 'ES' : 'EN'; ?></b><i class="sep" aria-hidden="true"></i><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="6.6" r="1.6" class="f"/><path d="M6.5 9.6l5.5 1.2 5.5-1.2M12 10.8v3.6M12 14.4l-2.6 4.6M12 14.4l2.6 4.6"/></svg></button><a class="lr go" href="#hello" style="padding:7px 12px;font-size:10px"><i></i>Let's Talk</a></nav></header><div id="flvr" aria-hidden="true"><i id="flrf"></i></div>

<div style="position:absolute;left:0;top:0;height:2px;background:#FF0000;width:0" id="bar"></div></div>
<?php include FLAB_DIR . 'templates/mega.php'; ?>
<?php flab_a11y_panel(); ?>

<?php include FLAB_DIR . 'templates/hero-video.php'; ?>



<section data-l="FL-02 · Active case files" id="svcintro" class="dk sp">
<div class="mono rd">FL-02 · Active case files</div>
<div class="svhx"><span class="svpre">Frshlabs is an innovation-led</span><h1 class="h svh">Digital Marketing Agency</h1></div>
<p class="m svp">As a digital marketing agency, we design digital experiences people feel. We don't make ads people scroll past. We build the moments they stop for: sites that respond as you move through them, campaigns that unfold like a story, and brands with a point of view. Emotion is what people are moved by to engage and experiences are what they remember.</p>
</section>

<section data-l="FL-02 · Active case files" id="services" class="lt sp">
<div class="mono rd">FL-02 · Active case files</div>
<div class="svhd"><a class="svq" href="<?php echo esc_url(home_url('/marketing/')); ?>"><i></i>Explore marketing services</a><h2 class="svl">Digital Marketing Agency Services</h2><div class="svb"><p class="m">We're a digital marketing agency leading in innovation, working with startups, businesses and corporations in different industries to develop unique digital marketing experiences. We build digital marketing services around your brand's goals, plan them with you, and consult you at every step from idea to launch.</p></div><div class="svtg" role="group" aria-label="Case file view"><button type="button" data-v="scroll" aria-pressed="true">Scroll</button><button type="button" data-v="grid" aria-pressed="false">Grid</button></div></div>
<?php include FLAB_DIR . 'templates/services-folders.php'; ?>
</section>

<?php include FLAB_DIR . 'templates/audits.php'; ?>

<section data-l="FL-04 · Field report" id="s3" class="dk sp">
<div class="dclwrap" id="dcl">
<div class="mono rd dclk">FL-04 · Field report</div>
<h2 class="h dclh">Empowering Your Business in the Digital Realm</h2>
<p class="m dclp">As a leading digital marketing agency, we take pride in the services and expertise we bring to the table. If you ask our clients what it's like working with frshlabs, they'll talk about how much we care about their success. For us, real relationships fuel real success.</p>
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
<div class="mono rd">FL-07 · Lab notes</div><div class="hd"><h2 class="h h2">Digital Marketing Insights</h2><a class="mono incta" href="<?php echo esc_url(get_option('page_for_posts')?get_permalink(get_option('page_for_posts')):home_url('/blog/')); ?>">Read more insights <span aria-hidden="true">→</span></a></div><p class="m inln">What we're learning about search, ads and ecommerce, written up for you.</p><p class="mono inhint">Hover a note to read the excerpt</p>
<?php flab_board(); ?>
</section>


<section data-l="FL-08 · Intake" id="hello" class="lt sp pc">
<div class="mono rd">FL-08 · Intake</div>
<div style="display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:26px;margin-top:10px">
<div><h2 class="h" style="font-size:38px">A Frsh Hello,</h2><p class="m inln">Working with a digital marketing agency should start with a conversation. Tell us about your brand and what you want it to do. We reply within one business day, in English or Spanish.</p>
<?php flab_stations(); ?>
</div>
<?php $flab_cf = flab_cf7_form_id(); if ( $flab_cf ) : ?>
<div class="card flform flcf7 fl-ink" style="padding:22px"><div class="row" style="justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px"><span class="mono">Lab intake</span><span class="mono">No. <span id="fno" style="color:#fff"></span></span></div><?php echo do_shortcode( '[contact-form-7 id="' . (int) $flab_cf . '" html_class="flcf"]' ); // phpcs:ignore ?></div>
<?php else : ?>
<form class="card flform fl-ink" id="intake" style="padding:22px" novalidate>
<div class="row" style="justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px"><span class="mono">Lab intake</span><span class="mono">No. <span id="fno" style="color:#fff"></span></span></div>
<div class="fgrid3" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px 18px;margin-top:14px"><div><label class="mono" for="fnm">Name</label><input class="in" id="fnm" name="name" autocomplete="name" required></div><div><label class="mono" for="fe">Email</label><input class="in" id="fe" name="email" type="email" autocomplete="email" required></div><div><label class="mono" for="fph">Phone</label><input class="in" id="fph" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div></div>

<fieldset style="border:0;padding:0;margin:16px 0 0"><legend class="mono">Services Needed</legend>
<div id="svn" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><?php foreach(array('Consultancy','Digital Marketing','Web/App Dev.','UI/UX Design','SEO','Ecommerce','Advertising','Videography') as $sv): ?><label class="chk"><input type="checkbox" name="services[]" value="<?php echo esc_attr($sv); ?>"><?php echo esc_html($sv); ?></label><?php endforeach; ?></div></fieldset>
<?php echo flab_budget_markup(); // phpcs:ignore ?><input type="hidden" name="brief" id="fbrief" value="">
<input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<button class="lr" id="fgo" type="submit" style="margin-top:18px"><i></i>Let's Talk</button><div id="fo" class="mono" role="status" style="margin-top:10px;color:rgba(255,255,255,.75);text-transform:none;font-size:11px"></div>
<div class="m" style="font-size:10px;margin-top:12px;line-height:1.5">By submitting, you agree to our <a href="<?php echo esc_url(get_privacy_policy_url()?:home_url('/privacy-policy/')); ?>" style="color:#fff">Privacy Policy</a>.</div></form>
<?php endif; ?></div></div></section>

<footer data-l="Locations" id="ft" class="dk" style="padding:40px 20px 0;overflow:hidden;border-top:1px solid rgba(255,255,255,.07)">
<div class="row mono" style="justify-content:space-between;margin-top:0;flex-wrap:wrap"><span>FRSHLABS © COPYRIGHT <?php echo esc_html(gmdate('Y')); ?>. ALL RIGHTS RESERVED.</span><a href="<?php echo esc_url(get_privacy_policy_url()?:home_url('/privacy-policy/')); ?>" style="color:inherit;text-decoration:none">Privacy Policy</a></div>
<div id="wm" aria-hidden="true" style="transform:translateY(60%)"><?php echo flab_logo_svg( '', '' ); // phpcs:ignore ?></div>
</footer>
</div>
