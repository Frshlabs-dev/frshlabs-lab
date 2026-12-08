<?php
/**
 * Free lab tests: SEO report, UI/UX audit, marketing audit.
 * Scan is instant and public; the full report is emailed once the visitor leaves an email (lead).
 */
defined( 'ABSPATH' ) || exit;

function flab_tests() {
	return array(
		'seo' => array( 'code' => 'SEO-01', 'name' => 'SEO report', 'svc' => 'Search Engine Optimization' ),
		'ux'  => array( 'code' => 'UX-02', 'name' => 'UI/UX audit', 'svc' => 'Web Design' ),
		'mkt' => array( 'code' => 'MKT-03', 'name' => 'Marketing audit', 'svc' => 'Marketing' ),
		'lead' => array( 'code' => 'LG-05', 'name' => 'Lead capture audit', 'svc' => 'Lead Generation' ),
		'brand' => array( 'code' => 'BR-06', 'name' => 'Brand check', 'svc' => 'Brand Creation' ),
	);
}

/** Free test as its own tile in the services bento. */
function flab_test_card( $mode, $n ) {
	$t = flab_tests()[ $mode ];
	$copy = array(
		'seo' => array( 'Free SEO audit', 'We scan your page the way Google reads it: titles, meta, headings, speed, indexing and structured data.', '/search-engine-optimization/' ),
		'ux'  => array( 'Free web design audit', 'Mobile readiness, page weight, load time, accessibility basics and how easy it is to reach you.', '/web-design/' ),
		'mkt' => array( 'Free marketing audit', 'Google Analytics, Tag Manager, Meta and TikTok pixels, email capture and social previews.', '/marketing/' ),
	)[ $mode ];
	$arrow = '<svg viewBox="0 0 12 12"><path d="M1 6h10M7 2l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.4"/></svg>';
	?><article class="bc aud" data-mode="<?php echo esc_attr( $mode ); ?>"><div class="L"><div class="blbl"><span class="mono rd">TEST-<?php echo esc_html( substr( $t['code'], -2 ) ); ?> · <?php echo esc_html( strtoupper( $mode === 'mkt' ? 'Marketing' : ( $mode === 'ux' ? 'UI/UX' : 'SEO' ) ) ); ?></span><span class="tbdg">Free</span></div><div class="bbd"><h3 class="h"><?php echo esc_html( $copy[0] ); ?></h3><div class="key"><?php echo esc_html( $copy[1] ); ?></div></div>
	<div class="tst btest" data-mode="<?php echo esc_attr( $mode ); ?>"><form class="tf" novalidate><label class="sr-only" for="tu-<?php echo esc_attr( $mode ); ?>">Your website for the <?php echo esc_html( strtolower( $copy[0] ) ); ?></label><input class="in tu" id="tu-<?php echo esc_attr( $mode ); ?>" name="url" type="url" inputmode="url" placeholder="yourwebsite.com" autocomplete="url" required><button class="lr" type="submit"><i></i>Run the test</button></form><div class="tmsg mono" aria-live="polite"></div><div class="tres" aria-live="polite"></div></div>
	<?php $pv = array( 'seo' => array( 'Page title', 'Meta description', 'Structured data', 'Indexable' ), 'ux' => array( 'Mobile ready', 'Load time', 'Script count', 'Easy to contact' ), 'mkt' => array( 'Google Analytics 4', 'Meta Pixel', 'TikTok Pixel', 'Email capture' ) )[ $mode ]; ?>
	<div class="tprev" aria-hidden="true"><div class="tgauge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="g0"/><circle cx="60" cy="60" r="50" class="g1" pathLength="100" stroke-dasharray="0 100"/></svg><b class="tsc">--</b></div><ul><?php foreach ( $pv as $l ) : ?><li><span class="tk">Check</span><?php echo esc_html( $l ); ?></li><?php endforeach; ?></ul></div>
	<a class="bgo" href="<?php echo esc_url( home_url( $copy[2] ) ); ?>"><span class="t"><small>Fix it with the lab</small>Learn more about <?php echo esc_html( $t['svc'] ); ?></span><span class="ar"><?php echo $arrow; // phpcs:ignore ?></span></a></div><div class="T" aria-hidden="true"><span class="n"><?php echo esc_html( str_pad( $n, 2, '0', STR_PAD_LEFT ) ); ?></span><span class="tt"><?php echo esc_html( $copy[0] ); ?></span><span class="ar"><svg width="10" height="10" viewBox="0 0 12 12"><path d="M1 6h10M7 2l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.4"/></svg></span></div></article><?php
}

/** Free test as an attachment inside a service folder. */
function flab_test_sheet( $mode ) {
	$t = flab_tests()[ $mode ];
	$copy = array(
		'seo' => array( 'Free SEO audit', 'We scan your page the way Google reads it: titles, meta, headings, speed, indexing and structured data.', array( 'Page title', 'Meta description', 'Structured data', 'Indexable' ) ),
		'ux'  => array( 'Free web design audit', 'Mobile readiness, page weight, load time, accessibility basics and how easy it is to reach you.', array( 'Mobile ready', 'Load time', 'Script count', 'Easy to contact' ) ),
		'mkt' => array( 'Free marketing audit', 'Google Analytics, Tag Manager, Meta and TikTok pixels, email capture and social previews.', array( 'Google Analytics 4', 'Meta Pixel', 'TikTok Pixel', 'Email capture' ) ),
		'lead' => array( 'Free lead generation audit', 'Forms, calls to action, tap-to-call, chat, booking and lead magnets: everything that turns a visit into a lead.', array( 'Contact form', 'Call to action', 'Tap-to-call', 'Lead magnet' ) ),
		'brand' => array( 'Free branding audit', 'Logo, favicon, share image, fonts, brand color and how consistently your name shows up.', array( 'Logo', 'Share image', 'Font discipline', 'Consistent name' ) ),
	)[ $mode ];
	?><div class="tst btest" data-mode="<?php echo esc_attr( $mode ); ?>"><div class="tside"><div class="mono fatl">Attachment A · Free lab test · <?php echo esc_html( $t['code'] ); ?></div><h4 class="tgh"><?php echo esc_html( $copy[0] ); ?></h4><p class="tsub"><?php echo esc_html( $copy[1] ); ?></p><form class="tf" novalidate><label class="sr-only" for="tu-<?php echo esc_attr( $mode ); ?>">Your website for the <?php echo esc_html( strtolower( $copy[0] ) ); ?></label><input class="in tu" id="tu-<?php echo esc_attr( $mode ); ?>" name="url" type="url" inputmode="url" placeholder="yourwebsite.com" autocomplete="url" required><button class="lr" type="submit"><i></i>Run the test</button></form><div class="tmsg mono" aria-live="polite"></div></div><div class="tview"><div class="tprev" aria-hidden="true"><div class="tgauge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="g0"/><circle cx="60" cy="60" r="50" class="g1" pathLength="100" stroke-dasharray="0 100"/></svg><b class="tsc">--</b></div><ul><?php foreach ( $copy[2] as $l ) : ?><li><span class="tk">Check</span><?php echo esc_html( $l ); ?></li><?php endforeach; ?></ul></div><div class="tres" aria-live="polite"></div></div></div><?php
}

/** App cost estimator (App Development attachment). Prices are placeholders: change them with the flab_app_prices filter. */
function flab_app_estimator() {
	$p = apply_filters( 'flab_app_prices', array(
		'plat' => array( 'web' => array( 'Web app (PWA)', 8000 ), 'ios' => array( 'iOS', 12000 ), 'android' => array( 'Android', 12000 ), 'both' => array( 'iOS + Android', 18000 ) ),
		'feat' => array( 'login' => array( 'Login and accounts', 2000 ), 'pay' => array( 'Payments', 4000 ), 'maps' => array( 'Maps and location', 3000 ), 'chat' => array( 'Chat', 5000 ), 'push' => array( 'Push alerts', 1500 ), 'book' => array( 'Booking', 4000 ), 'admin' => array( 'Admin panel', 6000 ), 'ai' => array( 'AI features', 6000 ) ),
	) );
	?><div class="est" data-p="<?php echo esc_attr( wp_json_encode( $p ) ); ?>"><div class="mono fatl">Attachment A · Free lab test · AP-07</div><div class="estg"><div class="estl"><h4 class="tgh">Free app development estimate</h4><p class="tsub">Pick a platform and the features you need. You get a cost and timeline range now and the full scope by email.</p>
	<div class="mono elab">Platform</div><div class="eplat" role="radiogroup" aria-label="Platform"><?php $first = true; foreach ( $p['plat'] as $k => $v ) : ?><button type="button" role="radio" class="echip<?php echo $first ? ' on' : ''; ?>" aria-checked="<?php echo $first ? 'true' : 'false'; ?>" data-k="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $v[0] ); ?></button><?php $first = false; endforeach; ?></div>
	<div class="mono elab">Features</div><div class="efeat"><?php foreach ( $p['feat'] as $k => $v ) : ?><label class="echip"><input type="checkbox" value="<?php echo esc_attr( $k ); ?>"><span><?php echo esc_html( $v[0] ); ?></span></label><?php endforeach; ?></div></div>
	<div class="estr"><div class="mono">Estimated range</div><div class="eout h">--</div><div class="ewk mono"></div><ul class="ebrk"></ul><form class="cem" id="estf" novalidate><label class="sr-only" for="ee">Email</label><input class="bin" type="email" id="ee" placeholder="Email me this scope" autocomplete="email"><button class="sb" type="submit" aria-label="Email me this scope"><svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 6h10M7 2l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.6"/></svg></button></form><div id="ebo" class="mono cmsg" aria-live="polite"></div><div class="mono enote">Estimate only. Your final quote comes after a short discovery call.</div></div></div></div><?php
}

/* ---------- scanner ---------- */

add_action( 'wp_ajax_flab_audit', 'flab_audit_scan' );
add_action( 'wp_ajax_nopriv_flab_audit', 'flab_audit_scan' );
add_action( 'wp_ajax_flab_audit_send', 'flab_audit_send' );
add_action( 'wp_ajax_nopriv_flab_audit_send', 'flab_audit_send' );

function flab_audit_norm_url( $raw ) {
	$raw = trim( (string) $raw );
	if ( '' === $raw ) {
		return '';
	}
	if ( ! preg_match( '#^https?://#i', $raw ) ) {
		$raw = 'https://' . $raw;
	}
	$u = esc_url_raw( $raw, array( 'http', 'https' ) );
	$h = wp_parse_url( $u, PHP_URL_HOST );
	return ( $h && false !== strpos( $h, '.' ) ) ? $u : '';
}

function flab_audit_limit( $bucket, $max ) {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'flab_' . $bucket . '_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) {
		return false;
	}
	set_transient( $key, $n + 1, 10 * MINUTE_IN_SECONDS );
	return true;
}

function flab_audit_scan() {
	if ( ! check_ajax_referer( 'flab_request', 'nonce', false ) ) {
		wp_send_json_error( array( 'msg' => 'Session expired. Refresh the page and try again.' ), 403 );
	}
	$mode = sanitize_key( $_POST['mode'] ?? '' );
	if ( ! isset( flab_tests()[ $mode ] ) ) {
		wp_send_json_error( array( 'msg' => 'Unknown test.' ), 400 );
	}
	$url = flab_audit_norm_url( wp_unslash( $_POST['url'] ?? '' ) );
	if ( ! $url ) {
		wp_send_json_error( array( 'msg' => 'Enter a website, like yourwebsite.com' ), 400 );
	}
	$ck = 'flab_aud_' . md5( $mode . '|' . $url );
	$res = get_transient( $ck );
	if ( ! $res ) {
		if ( ! flab_audit_limit( 'scan', 8 ) ) {
			wp_send_json_error( array( 'msg' => 'Too many tests from this connection. Try again in a few minutes.' ), 429 );
		}
		$res = flab_audit_run( $mode, $url );
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'msg' => $res->get_error_message() ), 422 );
		}
		set_transient( $ck, $res, HOUR_IN_SECONDS );
	}
	$res['token'] = substr( $ck, 9 );
	wp_send_json_success( $res );
}

/** Fetch a page safely (wp_safe_remote_* rejects private/local hosts). */
function flab_audit_fetch( $url ) {
	$t0 = microtime( true );
	$r  = wp_safe_remote_get( $url, array(
		'timeout'     => 12,
		'redirection' => 4,
		'user-agent'  => 'Mozilla/5.0 (compatible; FrshLabsAudit/1.0; +https://frshlabs.co)',
		'limit_response_size' => 3 * MB_IN_BYTES,
	) );
	if ( is_wp_error( $r ) ) {
		return new WP_Error( 'fetch', 'We could not reach that website. Check the address and try again.' );
	}
	$code = wp_remote_retrieve_response_code( $r );
	if ( $code >= 400 ) {
		return new WP_Error( 'fetch', sprintf( 'That website answered with an error (%d).', $code ) );
	}
	return array( 'html' => (string) wp_remote_retrieve_body( $r ), 'ms' => (int) round( ( microtime( true ) - $t0 ) * 1000 ), 'headers' => wp_remote_retrieve_headers( $r ) );
}

function flab_audit_run( $mode, $url ) {
	$f = flab_audit_fetch( $url );
	if ( is_wp_error( $f ) ) {
		return $f;
	}
	$html = $f['html'];
	$ms   = $f['ms'];
	$kb   = round( strlen( $html ) / 1024 );
	$https = 0 === stripos( $url, 'https://' );

	libxml_use_internal_errors( true );
	$d = new DOMDocument();
	$d->loadHTML( '<?xml encoding="utf-8"?>' . $html );
	libxml_clear_errors();
	$x = new DOMXPath( $d );
	$q = function ( $p ) use ( $x ) { return $x->query( $p ); };
	$attr = function ( $p, $a ) use ( $q ) { $n = $q( $p ); return $n->length ? trim( $n->item( 0 )->getAttribute( $a ) ) : ''; };

	$title = trim( (string) ( $q( '//title' )->length ? $q( '//title' )->item( 0 )->textContent : '' ) );
	$desc  = $attr( '//meta[translate(@name,"DESCRIPTION","description")="description"]', 'content' );
	$h1    = $q( '//h1' )->length;
	$canon = $attr( '//link[@rel="canonical"]', 'href' );
	$robots = strtolower( $attr( '//meta[translate(@name,"ROBOTS","robots")="robots"]', 'content' ) );
	$vp    = $attr( '//meta[@name="viewport"]', 'content' );
	$lang  = $attr( '//html', 'lang' );
	$imgs  = $q( '//img' );
	$ni    = $imgs->length;
	$alt = 0; $lazy = 0;
	foreach ( $imgs as $im ) {
		if ( '' !== trim( $im->getAttribute( 'alt' ) ) ) { $alt++; }
		if ( 'lazy' === strtolower( $im->getAttribute( 'loading' ) ) ) { $lazy++; }
	}
	$ld    = $q( '//script[@type="application/ld+json"]' )->length;
	$og    = $q( '//meta[starts-with(@property,"og:")]' )->length;
	$body  = $q( '//body' )->length ? $q( '//body' )->item( 0 )->textContent : '';
	$words = str_word_count( preg_replace( '/\s+/', ' ', wp_strip_all_tags( $body ) ) );
	$scripts = $q( '//script[@src]' )->length;
	$css   = $q( '//link[@rel="stylesheet"]' )->length;
	$fav   = $q( '//link[contains(@rel,"icon")]' )->length;
	$tel   = $q( '//a[starts-with(@href,"tel:")]' )->length;
	$mail  = $q( '//a[starts-with(@href,"mailto:")]' )->length;
	$forms = $q( '//form' )->length;
	$emailIn = $q( '//input[@type="email"] | //input[contains(@name,"email")]' )->length;
	$nav   = $q( '//nav | //*[@role="navigation"]' )->length;
	$has   = function ( $re ) use ( $html ) { return (bool) preg_match( $re, $html ); };

	$C = array();
	$add = function ( $label, $ok, $detail, $w = 1 ) use ( &$C ) { $C[] = array( 'l' => $label, 'ok' => (bool) $ok, 'd' => $detail, 'w' => $w ); };
	$tl = function_exists( 'mb_strlen' ) ? mb_strlen( $title ) : strlen( $title );
	$dl = function_exists( 'mb_strlen' ) ? mb_strlen( $desc ) : strlen( $desc );

	if ( 'seo' === $mode ) {
		$add( 'Page title', $tl >= 30 && $tl <= 65, $title ? sprintf( '%d characters. Aim for 30 to 65.', $tl ) : 'Missing. Google shows this as your headline.', 2 );
		$add( 'Meta description', $dl >= 70 && $dl <= 160, $desc ? sprintf( '%d characters. Aim for 70 to 160.', $dl ) : 'Missing. Google will pick random text for your snippet.', 2 );
		$add( 'One H1 heading', 1 === $h1, sprintf( '%d H1 headings found. Use exactly one.', $h1 ), 2 );
		$add( 'Indexable', false === strpos( $robots, 'noindex' ), false === strpos( $robots, 'noindex' ) ? 'Search engines are allowed to index this page.' : 'This page tells Google not to index it.', 3 );
		$add( 'Secure connection (HTTPS)', $https, $https ? 'Served over HTTPS.' : 'Not served over HTTPS. Browsers flag this as not secure.', 2 );
		$add( 'Canonical URL', '' !== $canon, $canon ? 'Canonical tag set.' : 'No canonical tag. Duplicate URLs can split rankings.' );
		$add( 'Structured data', $ld > 0, $ld ? sprintf( '%d schema blocks found.', $ld ) : 'No schema markup. You miss rich results in Google.', 2 );
		$add( 'Image alt text', ! $ni || $alt / $ni >= .8, $ni ? sprintf( '%d of %d images have alt text.', $alt, $ni ) : 'No images on the page.' );
		$add( 'Content depth', $words >= 300, sprintf( 'About %d words on the page. Aim for 300+.', $words ) );
		$add( 'Server response', $ms < 1200, sprintf( 'Responded in %.1f s.', $ms / 1000 ) );
		$add( 'Mobile viewport', '' !== $vp, $vp ? 'Mobile viewport set.' : 'No viewport tag. Google ranks mobile first.', 2 );
		$add( 'Social previews', $og >= 3, $og ? sprintf( '%d Open Graph tags.', $og ) : 'No Open Graph tags. Shared links look broken.' );
	} elseif ( 'ux' === $mode ) {
		$add( 'Mobile ready', '' !== $vp, $vp ? 'Viewport tag set for phones.' : 'Not set up for phones. Most of your visitors are on mobile.', 3 );
		$add( 'Load time', $ms < 1200, sprintf( 'First response in %.1f s. Aim for under 1.2 s.', $ms / 1000 ), 2 );
		$add( 'Page weight', $kb < 250, sprintf( '%d KB of HTML. Lighter pages load faster.', $kb ) );
		$add( 'Script count', $scripts <= 20, sprintf( '%d external scripts. Each one slows the first paint.', $scripts ), 2 );
		$add( 'Stylesheets', $css <= 8, sprintf( '%d stylesheets.', $css ) );
		$add( 'Lazy-loaded images', $ni < 4 || $lazy / max( 1, $ni ) >= .5, $ni ? sprintf( '%d of %d images load lazily.', $lazy, $ni ) : 'No images on the page.' );
		$add( 'Accessible images', ! $ni || $alt / $ni >= .8, $ni ? sprintf( '%d of %d images are described for screen readers.', $alt, $ni ) : 'No images on the page.' );
		$add( 'Page language set', '' !== $lang, $lang ? 'Language: ' . $lang . '.' : 'No language set. Screen readers and translators guess.' );
		$add( 'Clear navigation', $nav > 0, $nav ? 'Navigation landmark found.' : 'No navigation landmark found.' );
		$add( 'Easy to contact', $tel + $forms + $mail > 0, $tel ? 'Click-to-call link found.' : ( $forms ? 'Contact form found.' : 'No phone link, email link or form on this page.' ), 3 );
		$add( 'Secure connection (HTTPS)', $https, $https ? 'Served over HTTPS.' : 'Not served over HTTPS.', 2 );
		$add( 'Favicon', $fav > 0, $fav ? 'Favicon set.' : 'No favicon. Your tab looks generic.' );
	} elseif ( 'lead' === $mode ) {
		$fields = $q( '//form//input[not(@type="hidden") and not(@type="submit")] | //form//textarea | //form//select' )->length;
		$btns   = $q( '//a | //button' );
		$cta = 0; $seen = 0;
		foreach ( $btns as $b ) {
			$seen++;
			if ( $seen > 40 ) { break; }
			if ( preg_match( '/(contact|quote|call|book|schedule|get started|talk|demo|consult|estimate)/i', $b->textContent ) ) { $cta = 1; break; }
		}
		$chat   = $has( '/intercom|drift\.com|tawk\.to|livechat|tidio|crisp\.chat|hs-scripts|zendesk|olark|manychat/i' );
		$book   = $has( '/calendly|acuity|hubspot\.com\/meetings|cal\.com|youcanbook|setmore|squareup\.com\/appointments/i' );
		$magnet = $has( '/(free (quote|consultation|guide|audit|estimate|trial)|download (the|our|your)|get your free)/i' );
		$proof  = $has( '/(testimonial|reviews?|"@type"\s*:\s*"(Review|AggregateRating)")/i' );
		$add( 'Contact form on the page', $forms > 0, $forms ? 'A form is on this page.' : 'No form. Visitors have to go looking for a way to reach you.', 3 );
		$add( 'Short form', ! $forms || $fields <= 5, $forms ? sprintf( '%d fields. Every extra field costs leads. Aim for 5 or fewer.', $fields ) : 'No form to measure.', 2 );
		$add( 'Call to action near the top', (bool) $cta, $cta ? 'An action button shows early on the page.' : 'No clear "contact", "quote" or "book" action near the top.', 3 );
		$add( 'Tap-to-call', $tel > 0, $tel ? 'Phone link found.' : 'No tap-to-call link for mobile visitors.', 2 );
		$add( 'Live chat', $chat, $chat ? 'Chat widget detected.' : 'No live chat. Visitors with a quick question leave.' );
		$add( 'Online booking', $book, $book ? 'Booking tool detected.' : 'No online booking. Leads wait for a reply instead of picking a time.' );
		$add( 'Lead magnet', $magnet, $magnet ? 'A free offer is on the page.' : 'No free offer (quote, guide, audit) to trade for an email.', 2 );
		$add( 'Social proof', $proof, $proof ? 'Reviews or testimonials found.' : 'No reviews or testimonials near your offer.', 2 );
		$add( 'Retargeting pixel', $has( '/fbq\(|googleads|AW-\d{6,}|ttq\./' ), $has( '/fbq\(|googleads|AW-\d{6,}|ttq\./' ) ? 'Retargeting tag found.' : 'No retargeting tag. Visitors who leave are gone for good.' );
		$add( 'Secure connection (HTTPS)', $https, $https ? 'Served over HTTPS.' : 'Not served over HTTPS. Browsers warn people before they fill in forms.', 2 );
	} elseif ( 'brand' === $mode ) {
		$touch = $q( '//link[contains(@rel,"apple-touch-icon")]' )->length;
		$ogimg = $attr( '//meta[@property="og:image"]', 'content' );
		$site  = $attr( '//meta[@property="og:site_name"]', 'content' );
		$theme = $attr( '//meta[@name="theme-color"]', 'content' );
		$logo  = $q( '//img[contains(translate(@src,"LOGO","logo"),"logo") or contains(translate(@alt,"LOGO","logo"),"logo") or contains(translate(@class,"LOGO","logo"),"logo")] | //*[contains(translate(@class,"LOGO","logo"),"logo")]//svg' )->length;
		preg_match_all( '/family=([^&"\':]+)/', $html, $fm );
		$fams = array();
		foreach ( $fm[1] as $f ) { foreach ( explode( '|', urldecode( $f ) ) as $x ) { $fams[ strtolower( trim( explode( ':', $x )[0] ) ) ] = 1; } }
		preg_match_all( '/font-family\s*:\s*([^;}"]+)/i', $html, $ff );
		foreach ( $ff[1] as $f ) { $fams[ strtolower( trim( explode( ',', $f )[0], " '\"" ) ) ] = 1; }
		unset( $fams['inherit'], $fams['sans-serif'], $fams['serif'], $fams['monospace'], $fams[''] );
		$nf = count( $fams );
		$social = preg_match_all( '/href="https?:\/\/(www\.)?(instagram|facebook|linkedin|tiktok|x|twitter|youtube|pinterest)\.com\//i', $html );
		$name_ok = $site && false !== stripos( $title, $site );
		$add( 'Favicon', $fav > 0, $fav ? 'Favicon set.' : 'No favicon. Your browser tab looks generic.', 2 );
		$add( 'App icon for phones', $touch > 0, $touch ? 'Apple touch icon set.' : 'No touch icon. Saved-to-home-screen looks blurry.' );
		$add( 'Logo on the page', $logo > 0, $logo ? 'Logo found.' : 'No logo we can detect on the page.', 2 );
		$add( 'Share image', '' !== $ogimg, $ogimg ? 'Branded image set for shared links.' : 'No share image. Links show a random picture or none.', 3 );
		$add( 'Brand name in previews', '' !== $site, $site ? 'Site name: ' . $site . '.' : 'No site name for social previews.' );
		$add( 'Consistent name', $name_ok, $name_ok ? 'Page title matches your brand name.' : 'Page title and brand name don\'t match.', 2 );
		$add( 'Font discipline', $nf > 0 && $nf <= 3, $nf ? sprintf( '%d font families. Strong brands use 2 or 3.', $nf ) : 'No custom fonts detected. You look like everyone else.', 2 );
		$add( 'Brand color on mobile', '' !== $theme, $theme ? 'Theme color set: ' . $theme . '.' : 'No theme color. Mobile browsers use a default bar.' );
		$add( 'Social profiles linked', $social >= 2, $social ? sprintf( '%d social links found.', $social ) : 'No social profiles linked from the page.', 2 );
		$add( 'Business schema', $has( '/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Store|Restaurant)/i' ), $has( '/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Store|Restaurant)/i' ) ? 'Organization schema found.' : 'No Organization schema. Google can\'t show your brand panel.' );
	} else {
		$ga4 = $has( '/gtag\(|G-[A-Z0-9]{6,}/' );
		$gtm = $has( '/googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/' );
		$add( 'Google Analytics 4', $ga4 || $gtm, $ga4 ? 'GA4 tag detected.' : ( $gtm ? 'Likely loaded through Tag Manager.' : 'No analytics found. You cannot see where sales come from.' ), 3 );
		$add( 'Google Tag Manager', $gtm, $gtm ? 'Tag Manager container found.' : 'No Tag Manager. Every new pixel needs a developer.' );
		$add( 'Meta Pixel', $has( '/fbq\(|connect\.facebook\.net/' ), $has( '/fbq\(|connect\.facebook\.net/' ) ? 'Meta Pixel detected.' : 'No Meta Pixel. Facebook and Instagram ads fly blind.', 2 );
		$add( 'TikTok Pixel', $has( '/ttq\.|analytics\.tiktok\.com/' ), $has( '/ttq\.|analytics\.tiktok\.com/' ) ? 'TikTok Pixel detected.' : 'No TikTok Pixel. TikTok ads cannot optimize.' );
		$add( 'Google Ads tag', $has( '/AW-\d{6,}|googleadservices/' ), $has( '/AW-\d{6,}|googleadservices/' ) ? 'Google Ads conversion tag found.' : 'No Google Ads conversion tag.' );
		$add( 'Email capture', $emailIn > 0 || $has( '/klaviyo|mailchimp|hsforms|omnisend/i' ), $emailIn ? 'Email field found on the page.' : 'No way to join your list from this page.', 3 );
		$add( 'Email platform', $has( '/klaviyo|mailchimp|hsforms|hubspot|omnisend|convertkit|activecampaign/i' ), $has( '/klaviyo|mailchimp|hsforms|hubspot|omnisend|convertkit|activecampaign/i' ) ? 'Email marketing platform detected.' : 'No email platform detected.' );
		$add( 'Behavior analytics', $has( '/hotjar|clarity\.ms|fullstory|luckyorange/i' ), $has( '/hotjar|clarity\.ms|fullstory|luckyorange/i' ) ? 'Heatmaps or session recording found.' : 'No heatmaps. You cannot see where visitors get stuck.' );
		$add( 'Social previews', $og >= 3, $og ? sprintf( '%d Open Graph tags.', $og ) : 'No Open Graph tags. Shared links look broken.', 2 );
		$add( 'Business schema', $has( '/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Store|Restaurant)/i' ), 'Organization or LocalBusiness schema ' . ( $has( '/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Store|Restaurant)/i' ) ? 'found.' : 'missing.' ) );
		$add( 'Click-to-call', $tel > 0, $tel ? 'Phone link found.' : 'No tap-to-call link for mobile visitors.' );
	}

	$tot = 0; $got = 0;
	foreach ( $C as $c ) { $tot += $c['w']; if ( $c['ok'] ) { $got += $c['w']; } }
	usort( $C, function ( $a, $b ) { return $a['ok'] === $b['ok'] ? $b['w'] - $a['w'] : ( $a['ok'] ? 1 : -1 ); } );
	return array(
		'mode'   => $mode,
		'url'    => $url,
		'host'   => wp_parse_url( $url, PHP_URL_HOST ),
		'score'  => (int) round( 100 * $got / max( 1, $tot ) ),
		'issues' => count( array_filter( $C, function ( $c ) { return ! $c['ok']; } ) ),
		'checks' => $C,
	);
}

/* ---------- email gate → lead ---------- */

function flab_audit_send() {
	if ( ! check_ajax_referer( 'flab_request', 'nonce', false ) ) {
		wp_send_json_error( array( 'msg' => 'Session expired. Refresh the page and try again.' ), 403 );
	}
	if ( ! empty( $_POST['website'] ) ) {
		wp_send_json_success();
	}
	if ( ! flab_audit_limit( 'send', 6 ) ) {
		wp_send_json_error( array( 'msg' => 'Too many requests. Please call us instead.' ), 429 );
	}
	$email = sanitize_email( wp_unslash( $_POST['email'] ?? '' ) );
	if ( ! is_email( $email ) ) {
		wp_send_json_error( array( 'msg' => 'Enter a valid email.' ), 400 );
	}
	$res = get_transient( 'flab_aud_' . preg_replace( '/[^a-f0-9]/', '', (string) ( $_POST['token'] ?? '' ) ) );
	if ( ! $res ) {
		wp_send_json_error( array( 'msg' => 'Run the test again, the result expired.' ), 410 );
	}
	$t = flab_tests()[ $res['mode'] ];

	$data = array(
		'kind'   => 'audit',
		'test'   => $t['name'],
		'email'  => $email,
		'name'   => sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) ),
		'site'   => $res['url'],
		'score'  => $res['score'],
		'issues' => $res['issues'],
		'page'   => esc_url_raw( wp_unslash( $_POST['page'] ?? '' ) ),
		'time'   => current_time( 'mysql' ),
	);
	$title = sprintf( '%s · %s · %d/100', $t['name'], $res['host'], $res['score'] );
	$id = wp_insert_post( array( 'post_type' => 'flab_request', 'post_status' => 'private', 'post_title' => $title ) );
	if ( $id && ! is_wp_error( $id ) ) {
		foreach ( $data as $k => $v ) {
			update_post_meta( $id, '_flab_' . $k, $v );
		}
	}

	// report to the visitor
	$rows = '';
	foreach ( $res['checks'] as $c ) {
		$rows .= '<tr><td style="padding:10px 12px;border-bottom:1px solid #e5e3da;font:600 13px Arial;color:' . ( $c['ok'] ? '#0A0C00' : '#FF0000' ) . '">' . ( $c['ok'] ? 'PASS' : 'FIX' ) . '</td><td style="padding:10px 12px;border-bottom:1px solid #e5e3da;font:600 14px Arial;color:#0A0C00">' . esc_html( $c['l'] ) . '<div style="font:400 13px Arial;color:#555;margin-top:3px">' . esc_html( $c['d'] ) . '</div></td></tr>';
	}
	$phone = flab_opt( 'phone' );
	$body  = '<div style="background:#F4F3EE;padding:28px"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden">'
		. '<div style="background:#0A0C00;color:#fff;padding:24px"><div style="font:12px monospace;color:#FF0000;letter-spacing:2px">FRSHLABS · ' . esc_html( $t['code'] ) . '</div>'
		. '<div style="font:700 22px Arial;margin-top:8px">Your ' . esc_html( $t['name'] ) . ' for ' . esc_html( $res['host'] ) . '</div>'
		. '<div style="font:700 44px Arial;color:#FF0000;margin-top:10px">' . (int) $res['score'] . '<span style="font-size:18px;color:#fff">/100</span></div>'
		. '<div style="font:14px Arial;color:#ccc">' . (int) $res['issues'] . ' things to fix</div></div>'
		. '<table style="width:100%;border-collapse:collapse">' . $rows . '</table>'
		. '<div style="padding:24px;font:14px Arial;color:#0A0C00">Want us to fix these for you? Reply to this email or call ' . esc_html( $phone ) . '.<br><br><a href="' . esc_url( home_url( '/contact/' ) ) . '" style="display:inline-block;background:#FF0000;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font:600 13px Arial;letter-spacing:1px">LET\'S TALK</a></div></div></div>';
	$team = flab_opt( 'notify' ) ?: get_option( 'admin_email' );
	add_filter( 'wp_mail_content_type', 'flab_html_mail' );
	wp_mail( $email, 'Your ' . $t['name'] . ' for ' . $res['host'] . ': ' . $res['score'] . '/100', $body, array( 'Reply-To: FrshLabs <' . $team . '>' ) );
	remove_filter( 'wp_mail_content_type', 'flab_html_mail' );

	// notify the team
	$lines = array();
	foreach ( $data as $k => $v ) {
		if ( '' !== $v ) { $lines[] = ucfirst( $k ) . ': ' . $v; }
	}
	wp_mail( $team, 'New Lab Request: ' . $title, implode( "\n", $lines ), array( 'Reply-To: ' . $email ) );

	$hook = flab_opt( 'webhook' );
	if ( $hook ) {
		wp_remote_post( $hook, array( 'blocking' => false, 'timeout' => 3, 'headers' => array( 'Content-Type' => 'application/json' ), 'body' => wp_json_encode( $data ) ) );
	}
	do_action( 'flab_request_received', $data, $id );
	wp_send_json_success();
}

function flab_html_mail() {
	return 'text/html';
}
