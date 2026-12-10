<?php
/* Service page: the case file opened up, then the home page sections tuned to this service. */
defined( 'ABSPATH' ) || exit;
$s = flab_current_service();
$GLOBALS['flab_ctx'] = array(
	'faqs'       => $s['faqs'],
	'faqtitle'   => $s['title'] . ' FAQs',
	'skip'       => $s['k'],
	'svc'        => $s['svc'],
	'notestitle' => $s['title'] . ' insights',
	'board'      => $s['cat'] ? array( 'category_name' => $s['cat'] ) : array(),
);
include FLAB_DIR . 'templates/parts/doc-open.php';
include FLAB_DIR . 'templates/parts/nav.php';
?>
<?php if ( true ) : /* every service page opens with its film */ ?>
<section data-l="<?php echo esc_attr( $s['no'] . ' · ' . $s['label'] ); ?>" id="svfilm" class="dk fl-ink" data-nostage data-film="<?php echo esc_attr( $s['slug'] ); ?>">
<div class="flm-pin">
<div class="flm-stage" aria-hidden="true"></div>
<div class="flm-big"><div class="mono rd" data-dc-count>Case file <?php echo esc_html( $s['no'] . ' · ' . $s['label'] ); ?></div><div class="flm-t" data-dc><?php echo esc_html( $s['title'] ); ?></div></div>
<div class="flm-hint mono">Scroll to run the experiment <span aria-hidden="true">↓</span></div>
<div class="flm-copy">
<div class="mono svcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a> / <a href="<?php echo esc_url( home_url( '/#services' ) ); ?>">Services</a> / <span class="rd"><?php echo esc_html( $s['no'] . ' · ' . $s['label'] ); ?></span></div>
<h1 class="h fe-t" data-dc><?php echo esc_html( $s['title'] ); ?></h1>
<div class="fe-mid">
<dl class="fe-meta">
<div><dt class="mono">Case file</dt><dd><?php echo esc_html( $s['no'] . ' · ' . $s['label'] ); ?></dd></div>
<div><dt class="mono">Services</dt><dd><?php echo (int) count( (array) $s['subs'] ); ?> in this file</dd></div>
<?php if ( $s['time'] ) : ?><div><dt class="mono">Timeline</dt><dd><?php echo esc_html( $s['time'] ); ?></dd></div><?php endif; ?>
<?php if ( $s['stack'] ) : ?><div><dt class="mono">Platforms</dt><dd><?php echo esc_html( $s['stack'] ); ?></dd></div><?php endif; ?>
<div class="fe-inc"><dt class="mono">What's included</dt><dd><ul><?php foreach ( $s['get'] as $g ) : ?><li><?php echo esc_html( $g ); ?></li><?php endforeach; ?></ul></dd></div>
</dl>
<div class="fe-txt">
<p class="svlead" data-dc><?php echo esc_html( $s['lead'] ); ?></p>
<p class="m svbody"><?php echo esc_html( $s['body'] ); ?></p>
<div class="svcta"><a class="lr redgo" href="#audits"><i></i>Run a free audit</a><a class="lr svgh" href="#hello">Let's Talk</a></div>
</div>
</div>
</div>
<div class="flm-prog" aria-hidden="true"><i></i></div>
</div>
</section>
<script data-flab-early><?php echo file_get_contents( FLAB_DIR . ( function_exists( 'flab_is_es' ) && flab_is_es() && file_exists( FLAB_DIR . 'assets/lab-film-boot.es.js' ) ? 'assets/lab-film-boot.es.js' : 'assets/lab-film-boot.js' ) ); // phpcs:ignore ?></script>
<?php else : ?>
<section data-l="<?php echo esc_attr( $s['no'] . ' · ' . $s['label'] ); ?>" id="svhero" class="dk sp" data-nostage>
<div class="mono svcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a> / <a href="<?php echo esc_url( home_url( '/#services' ) ); ?>">Services</a> / <span class="rd"><?php echo esc_html( $s['no'] . ' · ' . $s['label'] ); ?></span></div>
<div class="svhg">
<div>
<span class="svtab"><?php echo esc_html( $s['no'] ); ?></span>
<h1 class="h svht"><?php echo esc_html( $s['title'] ); ?></h1>
<p class="svlead"><?php echo esc_html( $s['lead'] ); ?></p>
<p class="m svbody"><?php echo esc_html( $s['body'] ); ?></p>
<div class="svcta"><a class="lr redgo" href="#audits"><i></i>Run a free audit</a><a class="lr svgh" href="#hello">Let's Talk</a></div>
</div>
<div class="svfile fl-ink">
<div class="row svfh"><span class="mono">File contents</span><span class="mono rd"><?php echo esc_html( $s['no'] ); ?></span></div>
<ul class="svget"><?php foreach ( $s['get'] as $g ) : ?><li><span class="rd" aria-hidden="true">+</span><?php echo esc_html( $g ); ?></li><?php endforeach; ?></ul>
</div>
</div>
</section>
<?php endif; ?>

<?php if ( ! empty( $s['subs'] ) ) : ?>
<section data-l="<?php echo esc_attr( $s['no'] ); ?> · Services" id="svsubs" class="dk sp" data-nostage>
<div class="svacta"><?php echo flab_audit_card(); // phpcs:ignore ?></div>
<div class="sx-head">
<div><div class="mono rd"><?php echo esc_html( $s['no'] ); ?> · Services</div><h2 class="h sx-h"><?php echo esc_html( $s['ovh'] ? $s['ovh'] : $s['title'] . ' Services' ); ?></h2></div>
<?php if ( $s['ov'] ) : ?><p class="m"><?php echo esc_html( $s['ov'] ); echo flab_service_source_line( $s['slug'] ); // phpcs:ignore ?></p><?php endif; ?>
</div>
<div class="sx-wrap">
<ol class="sx-list">
<?php foreach ( array_slice( $s['subs'], 0, 4 ) as $i => $sub ) : $flab_v = flab_vis( flab_vis_type( $sub[0] ) ); ?>
<li class="sx-row" data-i="<?php echo (int) $i; ?>">
<div class="sx-btn"><span class="mono sx-n"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><h3 class="sx-t"><span><?php echo esc_html( $sub[0] ); ?></span><span aria-hidden="true"><?php echo esc_html( $sub[0] ); ?></span></h3></div>
<div class="sx-body"><div class="sx-in"><div class="sx-vm"><?php echo $flab_v; // phpcs:ignore ?></div><p class="m"><?php echo esc_html( $sub[1] ); ?></p></div></div>
</li>
<?php endforeach; ?>
</ol>
<aside class="sx-prev" aria-hidden="true">
<?php foreach ( array_slice( $s['subs'], 0, 4 ) as $i => $sub ) : $flab_first = preg_split( '/(?<=[.!?])\s+/', $sub[1] ); ?>
<div class="sx-pv<?php echo 0 === $i ? ' on' : ''; ?>" data-i="<?php echo (int) $i; ?>"><div class="sx-pvt mono"><span class="rd"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span> <?php echo esc_html( $sub[0] ); ?></div><?php echo flab_vis( flab_vis_type( $sub[0] ) ); // phpcs:ignore ?><p><?php echo esc_html( $flab_first[0] ); ?></p></div>
<?php endforeach; ?>
</aside>
</div>
</section>
<?php endif; ?>

<section data-l="<?php echo esc_attr( $s['no'] ); ?> · Tools" id="svmethod" class="dk sp" data-nostage>
<div class="svmg">
<aside class="svmf"><?php flab_side_form( $s['slug'], 'From the page: ' . $s['title'] ); ?></aside>
<div class="svmb">
<?php if ( count( $s['subs'] ) > 4 ) : ?>
<div class="mono rd"><?php echo esc_html( $s['no'] ); ?> · Tools and specialties</div>
<h2 class="h h2">Tools and specialties</h2>
<div class="svtools">
<?php foreach ( array_slice( $s['subs'], 4 ) as $i => $sub ) : ?>
<?php $flab_sent = preg_split( '/(?<=[.!?])\s+/', $sub[1], 2 ); ?>
<div class="svtool"><div class="svtv"><?php echo flab_vis( flab_vis_type( $sub[0] ) ); // phpcs:ignore ?></div><div class="svtb"><div class="svth"><span class="mono rd"><?php echo esc_html( sprintf( '%02d', $i + 5 ) ); ?></span><h3 class="h"><?php echo esc_html( $sub[0] ); ?></h3></div><p class="m svts"><?php echo esc_html( $flab_sent[0] ); ?></p><?php if ( ! empty( $flab_sent[1] ) || strlen( $flab_sent[0] ) > 110 ) : ?><div class="svtx"><div><?php if ( ! empty( $flab_sent[1] ) ) : ?><p class="m"><?php echo esc_html( $flab_sent[1] ); ?></p><?php endif; ?></div></div><button type="button" class="svtm mono" aria-expanded="false">More</button><?php endif; ?></div></div>
<?php endforeach; ?>
</div>
<?php endif; ?>
</div>
</div>
</section>
<?php flab_side_js(); ?>

<section data-l="FL-02 · Other case files" id="services" class="lt sp">
<div class="mono rd">FL-02 · Other case files</div>
<div class="svhd"><h2 class="svl">More Digital Marketing Agency Services</h2></div>
<?php echo flab_services_folders_markup(); // phpcs:ignore ?>
</section>

<?php include FLAB_DIR . 'templates/audits.php'; ?>


<?php include FLAB_DIR . 'templates/wiretap.php'; ?>


<?php include FLAB_DIR . 'templates/parts/lab-notes.php'; ?>

<?php include FLAB_DIR . 'templates/parts/intake.php'; ?>

<?php include FLAB_DIR . 'templates/parts/footer.php'; ?>
</div>
<script data-flab-inline>document.addEventListener('DOMContentLoaded',function(){var v=<?php echo wp_json_encode( $s['svc'] ); ?>;document.querySelectorAll('#hello input[type=checkbox]').forEach(function(c){if(c.value===v){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}})});</script>
<?php include FLAB_DIR . 'templates/parts/doc-close.php'; ?>
