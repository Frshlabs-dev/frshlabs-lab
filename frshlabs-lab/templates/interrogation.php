<?php /* FL-07 · FAQ as a redacted interrogation transcript. Answers are real text in the page (SEO + FAQPage schema). */
if ( ! function_exists( 'flab_rx' ) ) {
	function flab_rx( $s ) {
		$w = preg_split( '/\s+/', trim( (string) $s ) );
		return implode( ' ', array_map( function ( $x ) { return '<span class="rx">' . esc_html( $x ) . '</span>'; }, $w ) );
	}
} ?>
<section data-l="FL-07 · Interrogation" id="faq" class="dk sp" style="overflow:hidden">
<div id="fbg" aria-hidden="true" style="position:absolute;inset:0;opacity:.28"></div>
<div class="iroom" aria-hidden="true"><span class="lamp"></span><span class="cone"></span></div>
<div class="ihead"><div class="mono rd">FL-07 · Interrogation room 07 · Top secret</div><h2 class="h h2">Digital Marketing Agency Google Search FAQ's</h2><p class="m">Google asked the questions. Our answers are on file, redacted. Pick a question to declassify the answer.</p></div>
<article class="tscr" aria-label="Interview transcript">
<header class="thd"><div><div class="mono">Interview transcript · Case FL-07</div><div class="mono">Subject · frshlabs</div><div class="mono">Interviewer · Google Search</div></div><div class="trec"><span class="mono"><i></i>Rec <b id="rect">00:00:00</b></span><span class="tstamp">Top secret</span></div></header>
<ol class="tlist">
<?php foreach ( flab_faqs() as $i => $f ) : ?>
<li class="tq" data-i="<?php echo (int) $i; ?>">
<button type="button" class="tqb" aria-expanded="false" aria-controls="ta-<?php echo (int) $i; ?>"><span class="tn mono">Q-00<?php echo $i + 1; ?></span><span class="tw mono">Interviewer</span><h3 class="tqq"><?php echo esc_html( $f[0] ); ?></h3><span class="tact mono">Declassify +</span></button>
<div class="ta" id="ta-<?php echo (int) $i; ?>"><span class="tw mono">Subject</span><p class="tap"><?php echo flab_rx( $f[1] ); // phpcs:ignore -- escaped per word ?></p><span class="tdec mono" aria-hidden="true">Declassified</span></div>
</li>
<?php endforeach; ?>
<li class="tq tq-you">
<div class="tqb tqy"><span class="tn mono">Q-00<?php echo count( flab_faqs() ) + 1; ?></span><span class="tw mono">Interviewer</span><h3 class="tqq">Your question isn't on file yet.</h3><a class="lr go" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><i></i>Let's Talk</a></div>
</li>
</ol>
<footer class="tft mono"><span>End of transcript</span><span>Clearance · Public</span></footer>
</article>
</section>
