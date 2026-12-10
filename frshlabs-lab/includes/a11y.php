<?php
/**
 * One nav button for language and accessibility (decision: combined panel).
 * Saved choices are applied in <head> before the page paints, so there is no flash.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'wp_head', function () {
	if ( ! flab_uses_lab() ) {
		return;
	}
	echo "<script>(function(){try{var a=JSON.parse(localStorage.getItem('flabA11y')||'{}'),h=document.documentElement;if(a.mode==='light')h.classList.add('fl-light');if(a.size===1)h.classList.add('fl-s1');if(a.size===2)h.classList.add('fl-s2');if(a.motion)h.classList.add('fl-rm');if(a.ul)h.classList.add('fl-ul')}catch(e){}})();</script>\n";
}, 1 );

/** The panel markup (printed once, after the nav). */
function flab_a11y_panel() {
	$alt = function_exists( 'flab_alt_urls' ) ? flab_alt_urls() : array( 'en' => '', 'es' => '' );
	$GLOBALS['flab_no_es'] = 1;
	$en = $alt['en'] ? $alt['en'] : home_url( '/' );
	unset( $GLOBALS['flab_no_es'] );
	$es = $alt['es'] ? $alt['es'] : ( function_exists( 'flab_url_es' ) ? flab_url_es( $en ) : home_url( '/es/' ) );
	$is_es = function_exists( 'flab_is_es' ) && flab_is_es();
	?>
<div class="flpanel fl-ink" id="flpanel" role="dialog" aria-modal="false" aria-labelledby="flpt" hidden>
<div class="flp-hd"><span id="flpt">Language &amp; accessibility</span><button type="button" class="flp-x" id="flpx" aria-label="Close">✕</button></div>
<?php if ( function_exists( 'flab_is_es' ) ) : ?><div class="flp-row"><span class="flp-l">Language</span><div class="flp-seg" role="group" aria-label="Language"><a href="<?php echo esc_url( $en ); ?>" hreflang="en" lang="en"<?php echo $is_es ? '' : ' aria-current="true"'; ?>>English</a><a href="<?php echo esc_url( $es ); ?>" hreflang="es" lang="es"<?php echo $is_es ? ' aria-current="true"' : ''; ?>>Español</a></div></div><?php endif; ?>
<div class="flp-row"><span class="flp-l">Text size</span><div class="flp-seg" role="group" aria-label="Text size"><button type="button" data-size="0" aria-pressed="true">A</button><button type="button" data-size="1" aria-pressed="false" style="font-size:13px">A+</button><button type="button" data-size="2" aria-pressed="false" style="font-size:15px">A++</button></div></div>
<div class="flp-row"><span class="flp-l">Mode</span><div class="flp-seg" role="group" aria-label="Color mode"><button type="button" data-mode="dark" aria-pressed="true">Dark</button><button type="button" data-mode="light" aria-pressed="false">Light</button></div></div>
<label class="flp-tg"><span>Reduce motion</span><input type="checkbox" data-t="motion"><i aria-hidden="true"></i></label>
<label class="flp-tg"><span>Underline links</span><input type="checkbox" data-t="ul"><i aria-hidden="true"></i></label>
<button type="button" class="flp-rs" id="flprs">Reset</button>
</div>
	<?php
}
