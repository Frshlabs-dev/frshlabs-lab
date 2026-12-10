<?php defined('ABSPATH')||exit; ?>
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
