<?php
/**
 * FL-03 Free lab tests: the FrshLabs Table.
 * One scan of the visitor's homepage, scored across the 7 FrshLabs services (the elements).
 * Then an email with the full report, written for a business owner (no jargon), sent as the FrshLabs Team.
 */
defined( 'ABSPATH' ) || exit;

/** The 7 elements: symbol, service name, service page, family. Same order as the table. */
/** Specimen artwork for each element (decision 272): the original bento specimens, saved as SVG images so Google Images can index them. */
function flab_specimens() {
	return array(
		'dm' => array( 'digital-marketing-specimen', 'Digital marketing agency specimen: a brand signal reaching its audience in waves' ),
		'se' => array( 'seo-specimen', 'SEO specimen: search rankings climbing to number one on Google' ),
		'lg' => array( 'lead-generation-specimen', 'Lead generation specimen: prospects flowing through a sales funnel' ),
		'wd' => array( 'web-design-specimen', 'Web design specimen: a website wireframe being laid out' ),
		'br' => array( 'branding-specimen', 'Branding specimen: a brand mark taking shape' ),
		'ec' => array( 'ecommerce-specimen', 'Ecommerce specimen: a shopping cart filling with orders' ),
		'ad' => array( 'app-development-specimen', 'App development specimen: mobile app screens loading' ),
		'av' => array( 'advertising-specimen', 'Advertising specimen: a billboard collecting impressions' ),
		'vd' => array( 'videography-specimen', 'Videography specimen: a film reel turning beside a recording frame' ),
	);
}

function flab_pt_elements() {
	return array(
		'dm' => array( 'Dm', 'Digital marketing', '/marketing/', 'Growth' ),
		'se' => array( 'Se', 'SEO', '/search-engine-optimization/', 'Growth' ),
		'lg' => array( 'Lg', 'Lead generation', '/lead-generation/', 'Growth' ),
		'av' => array( 'Av', 'Advertising', '/advertising/', 'Growth' ),
		'wd' => array( 'Wd', 'Web design', '/web-design/', 'Brand and web' ),
		'br' => array( 'Br', 'Branding', '/brand-creation/', 'Brand and web' ),
		'ec' => array( 'Ec', 'Ecommerce', '/ecommerce/', 'Commerce' ),
		'ad' => array( 'Ad', 'App development', '/app-development/', 'Commerce' ),
	);
}

/** Plain-language verdicts per element: [good, needs work]. */
function flab_pt_verdicts() {
	return array(
		'dm' => array( 'Your marketing basics are in place', 'Your marketing is missing key pieces' ),
		'se' => array( 'Google understands your site well', 'Google is having trouble understanding your site' ),
		'lg' => array( 'Visitors can easily become leads', 'Visitors leave without a way to follow up' ),
		'av' => array( 'Your ads can see who buys and follow them up', 'Your ads cannot see who buys' ),
		'wd' => array( 'Your site is fast and works well on phones', 'Your site is slowing visitors down' ),
		'br' => array( 'Your brand looks consistent everywhere', 'Your brand looks different from place to place' ),
		'ec' => array( 'Buying from you is quick and easy', 'Your store is losing sales at checkout' ),
		'ad' => array( 'Your app is easy to find', 'Your app is hard to find' ),
	);
}

add_action( 'wp_ajax_flab_pt_scan', 'flab_pt_scan' );
add_action( 'wp_ajax_nopriv_flab_pt_scan', 'flab_pt_scan' );
add_action( 'wp_ajax_flab_pt_send', 'flab_pt_send' );
add_action( 'wp_ajax_nopriv_flab_pt_send', 'flab_pt_send' );

function flab_pt_scan() {
	if ( ! check_ajax_referer( 'flab_request', 'nonce', false ) ) {
		wp_send_json_error( array( 'msg' => 'Your session expired. Refresh the page and try again.' ), 403 );
	}
	$url = flab_audit_norm_url( wp_unslash( $_POST['url'] ?? '' ) );
	if ( ! $url ) {
		wp_send_json_error( array( 'msg' => 'Add your website, like yourbrand.com' ), 400 );
	}
	$ck  = 'flab_pt_' . md5( $url );
	$res = get_transient( $ck );
	if ( ! $res ) {
		if ( ! flab_audit_limit( 'pt', 8 ) ) {
			wp_send_json_error( array( 'msg' => 'Too many tests from this connection. Try again in a few minutes.' ), 429 );
		}
		$res = flab_pt_run( $url );
		if ( is_wp_error( $res ) ) {
			wp_send_json_error( array( 'msg' => $res->get_error_message() ), 422 );
		}
		set_transient( $ck, $res, DAY_IN_SECONDS );
	}
	$res['token'] = substr( $ck, 8 );
	wp_send_json_success( $res );
}

function flab_pt_run( $url ) {
	$f = flab_audit_fetch( $url );
	if ( is_wp_error( $f ) ) {
		return $f;
	}
	$html  = $f['html'];
	$ms    = $f['ms'];
	$kb    = round( strlen( $html ) / 1024 );
	$https = 0 === stripos( $url, 'https://' );

	libxml_use_internal_errors( true );
	$d = new DOMDocument();
	$d->loadHTML( '<?xml encoding="utf-8"?>' . $html );
	libxml_clear_errors();
	$x    = new DOMXPath( $d );
	$q    = function ( $p ) use ( $x ) { return $x->query( $p ); };
	$attr = function ( $p, $a ) use ( $q ) { $n = $q( $p ); return $n->length ? trim( $n->item( 0 )->getAttribute( $a ) ) : ''; };
	$has  = function ( $re ) use ( $html ) { return (bool) preg_match( $re, $html ); };
	$len  = function ( $s ) { return function_exists( 'mb_strlen' ) ? mb_strlen( $s ) : strlen( $s ); };

	$title  = trim( (string) ( $q( '//title' )->length ? $q( '//title' )->item( 0 )->textContent : '' ) );
	$desc   = $attr( '//meta[translate(@name,"DESCRIPTION","description")="description"]', 'content' );
	$h1s    = $q( '//h1' );
	$h1     = $h1s->length;
	$h1txt  = $h1 ? trim( preg_replace( '/\s+/', ' ', $h1s->item( 0 )->textContent ) ) : '';
	$robots = strtolower( $attr( '//meta[translate(@name,"ROBOTS","robots")="robots"]', 'content' ) );
	$vp     = $attr( '//meta[@name="viewport"]', 'content' );
	$lang   = $attr( '//html', 'lang' );
	$imgs   = $q( '//img' );
	$ni     = $imgs->length;
	$alt    = 0;
	$lazy   = 0;
	foreach ( $imgs as $im ) {
		if ( '' !== trim( $im->getAttribute( 'alt' ) ) ) { $alt++; }
		if ( 'lazy' === strtolower( $im->getAttribute( 'loading' ) ) ) { $lazy++; }
	}
	$og      = $q( '//meta[starts-with(@property,"og:")]' )->length;
	$ogimg   = $attr( '//meta[@property="og:image"]', 'content' );
	$site    = $attr( '//meta[@property="og:site_name"]', 'content' );
	$theme   = $attr( '//meta[@name="theme-color"]', 'content' );
	$scripts = $q( '//script[@src]' )->length;
	$fav     = $q( '//link[contains(@rel,"icon")]' )->length;
	$tel     = $q( '//a[starts-with(@href,"tel:")]' )->length;
	$mail    = $q( '//a[starts-with(@href,"mailto:")]' )->length;
	$forms   = $q( '//form' )->length;
	$fields  = $q( '//form//input[not(@type="hidden") and not(@type="submit") and not(@type="search")] | //form//textarea | //form//select' )->length;
	$emailIn = $q( '//input[@type="email"] | //input[contains(@name,"email")]' )->length;
	$nav     = $q( '//nav | //*[@role="navigation"]' )->length;
	$logo    = $q( '//img[contains(translate(@src,"LOGO","logo"),"logo") or contains(translate(@alt,"LOGO","logo"),"logo") or contains(translate(@class,"LOGO","logo"),"logo")] | //*[contains(translate(@class,"LOGO","logo"),"logo")]//svg' )->length;
	$social  = preg_match_all( '/href="https?:\/\/(www\.)?(instagram|facebook|linkedin|tiktok|x|twitter|youtube|pinterest)\.com\//i', $html );
	$orgld   = $has( '/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Store|OnlineStore|Restaurant|Corporation)/i' );
	$ga      = $has( '/gtag\(|G-[A-Z0-9]{6,}|googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/' );
	$pixels  = $has( '/fbq\(|connect\.facebook\.net|ttq\.|analytics\.tiktok\.com|AW-\d{6,}|googleadservices/' );
	$esp     = $has( '/klaviyo|mailchimp|hsforms|hubspot|omnisend|convertkit|activecampaign|attentive|postscript/i' );
	$cta = false; $seen = 0;
	foreach ( $q( '//a | //button' ) as $b ) {
		if ( ++$seen > 60 ) { break; }
		if ( preg_match( '/(contact|quote|call|book|schedule|get started|talk|demo|consult|estimate|shop now|buy|order|sign up|start)/i', $b->textContent ) ) { $cta = true; break; }
	}
	preg_match_all( '/family=([^&"\':]+)/', $html, $fm );
	$fams = array();
	foreach ( $fm[1] as $fam ) { foreach ( explode( '|', urldecode( $fam ) ) as $fx ) { $fams[ strtolower( trim( explode( ':', $fx )[0] ) ) ] = 1; } }
	preg_match_all( '/font-family\s*:\s*([^;}"]+)/i', $html, $ff );
	foreach ( $ff[1] as $fam ) { $fams[ strtolower( trim( explode( ',', $fam )[0], " '\"" ) ) ] = 1; }
	unset( $fams['inherit'], $fams['sans-serif'], $fams['serif'], $fams['monospace'], $fams['system-ui'], $fams[''] );
	$nf = count( $fams );

	$store = $has( '/cdn\.shopify\.com|Shopify\.theme|woocommerce|wc-cart|bigcommerce|squarespace-commerce|wixstores|add[_ -]to[_ -]cart|\/cart["\']/i' );
	$app   = $has( '/apps\.apple\.com|itunes\.apple\.com\/[a-z]{2}\/app|play\.google\.com\/store\/apps|name="apple-itunes-app"/i' );

	$tl = $len( $title );
	$dl = $len( $desc );
	$hw = $h1txt ? count( preg_split( '/\s+/', $h1txt ) ) : 0;

	// each check: [label, passed, what we found (plain), how to fix (plain)]
	$E = array();
	$proof = $has( '/instagram\.com\/(p|reel)\/|instagram-media|tiktok\.com\/(embed|@[^\/"]+\/video)|tiktok-embed|youtube\.com\/(embed|shorts)|user[- ]generated|\bugc\b|as seen (on|in)|featured (on|in)|influencer|creators?\b|foursixty|taggbox|curator\.io|elfsight|snapwidget|juicer\.io/i' );
	$E['dm'] = array(
		array( 'Clear offer on the homepage', $hw >= 2 && $hw <= 14, $h1txt ? 'Your main headline: "' . wp_trim_words( $h1txt, 12 ) . '"' : 'There is no main headline on your homepage.', 'Write one headline that says what you sell and who it is for.' ),
		array( 'Analytics set up', $ga, $ga ? 'Google Analytics or Tag Manager is installed.' : 'We could not find Google Analytics, so you cannot see where sales come from.', 'Install Google Analytics 4 through Google Tag Manager.' ),
		array( 'Social proof', $proof, $proof ? 'Creator content, customer posts or press mentions show people trust you.' : 'There is no creator content, customer posts or press mentions on your homepage.', 'Show creator videos, customer posts or "as seen in" press logos on your homepage.' ),
		array( 'Social profiles linked', $social >= 2, $social ? sprintf( '%d social profiles are linked.', $social ) : 'Your social profiles are not linked from your site.', 'Link your main social profiles in the header or footer.' ),
		array( 'Email signup on the site', $emailIn > 0 || $esp, ( $emailIn || $esp ) ? 'Visitors can join your email list.' : 'There is no way to join your email list.', 'Add an email signup with a reason to join, like a discount or a free guide.' ),
		array( 'Links look good when shared', $og >= 3 && '' !== $ogimg, ( $og >= 3 && $ogimg ) ? 'Shared links show your title and image.' : 'Shared links show no image or the wrong text.', 'Add a share image and title (Open Graph tags) to your pages.' ),
	);
	$E['se'] = array(
		array( 'Google can show this page', false === strpos( $robots, 'noindex' ), false === strpos( $robots, 'noindex' ) ? 'Google is allowed to show your homepage.' : 'Your homepage tells Google not to show it.', 'Remove the "noindex" setting from your homepage.' ),
		array( 'Page title', $tl >= 30 && $tl <= 65, $title ? sprintf( 'Your title is %d characters. The sweet spot is 30 to 65.', $tl ) : 'Your homepage has no title.', 'Write a title with your main service and brand name, 30 to 65 characters.' ),
		array( 'Homepage description', $dl >= 70 && $dl <= 160, $desc ? sprintf( 'Your description is %d characters. The sweet spot is 70 to 160.', $dl ) : 'There is no description, so Google writes its own.', 'Write one clear sentence about what you do, 70 to 160 characters.' ),
		array( 'One main heading', 1 === $h1, 1 === $h1 ? 'Your homepage has one main heading.' : ( $h1 ? sprintf( 'We found %d main headings. Google expects one.', $h1 ) : 'Your homepage has no main heading.' ), 'Keep one main heading (H1) per page.' ),
		array( 'Business details for Google', $orgld, $orgld ? 'Google can read your business details.' : 'Google cannot read your business name, logo and contact details.', 'Add Organization (or LocalBusiness) schema to your site.' ),
		array( 'Images described', ! $ni || $alt / $ni >= .8, $ni ? sprintf( '%d of %d images have a description.', $alt, $ni ) : 'There are no images on your homepage.', 'Describe each image in a few words (alt text).' ),
		array( 'Secure connection', $https, $https ? 'Your site uses https.' : 'Your site is not secure, so browsers warn visitors.', 'Turn on https (an SSL certificate) with your host.' ),
	);
	$E['lg'] = array(
		array( 'Easy to contact', $tel + $mail + $forms > 0, ( $tel + $mail + $forms ) ? 'Visitors can call, email or fill in a form.' : 'There is no phone link, email link or form on your homepage.', 'Add a phone link and a short contact form to your homepage.' ),
		array( 'Clear next step', $cta, $cta ? 'There is a clear button telling visitors what to do next.' : 'There is no clear "contact", "quote" or "shop" button.', 'Add one clear button near the top, like "Get a quote" or "Shop now".' ),
		array( 'Short form', $forms > 0 && $fields <= 5, $forms ? sprintf( 'Your form has %d fields. Five or fewer converts best.', $fields ) : 'There is no form on your homepage.', 'Keep your form to name, email and one question.' ),
		array( 'Offer for visitors not ready to buy', $has( '/(free (quote|consultation|guide|audit|estimate|trial|shipping|sample)|download (the|our|your)|get your free|\d+% off|discount)/i' ), 'A free offer or discount ' . ( $has( '/(free (quote|consultation|guide|audit|estimate|trial|shipping|sample)|download (the|our|your)|get your free|\d+% off|discount)/i' ) ? 'is on your page.' : 'is missing, so visitors who are not ready leave.' ), 'Offer something free (a guide, a quote, a discount) in exchange for an email.' ),
		array( 'Reviews near your offer', $has( '/testimonial|reviews?|rating|"@type"\s*:\s*"(Review|AggregateRating)"|trustpilot|judge\.me|yotpo|stamped|okendo|loox/i' ), 'Reviews or testimonials ' . ( $has( '/testimonial|reviews?|rating|trustpilot|judge\.me|yotpo|stamped|okendo|loox/i' ) ? 'are on your page.' : 'are missing from your homepage.' ), 'Show three short reviews near your main offer.' ),
		array( 'Chat or booking', $has( '/intercom|drift\.com|tawk\.to|livechat|tidio|crisp\.chat|zendesk|gorgias|manychat|calendly|acuity|cal\.com|hubspot\.com\/meetings|setmore/i' ), 'Live chat or online booking ' . ( $has( '/intercom|drift\.com|tawk\.to|livechat|tidio|crisp\.chat|zendesk|gorgias|manychat|calendly|acuity|cal\.com|hubspot\.com\/meetings|setmore/i' ) ? 'is available.' : 'is missing, so quick questions go unanswered.' ), 'Add live chat or a booking link so visitors can act right away.' ),
	);
	$gads  = $has( '/AW-\d{6,}|googleadservices|googleads\.g\.doubleclick/' );
	$meta  = $has( '/fbq\(|connect\.facebook\.net/' );
	$tt    = $has( '/ttq\.|analytics\.tiktok\.com/' );
	$conv  = $has( '/fbq\(\s*[\'"]track[\'"]|gtag\(\s*[\'"]event[\'"]\s*,\s*[\'"]conversion|ttq\.track|send_to[\'"]?\s*:\s*[\'"]AW-/i' );
	$gtm   = $has( '/googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/' );
	$offer = $has( '/(free (quote|consultation|guide|audit|estimate|trial|shipping|sample)|get your free|\d+% off|discount|limited time|save \$?\d+)/i' );
	$E['av'] = array(
		array( 'Google Ads tag', $gads, $gads ? 'The Google Ads tag is installed.' : 'There is no Google Ads tag, so Google cannot see which ads bring customers.', 'Add the Google Ads tag through Google Tag Manager.' ),
		array( 'Meta Pixel', $meta, $meta ? 'The Meta Pixel is installed.' : 'There is no Meta Pixel, so Facebook and Instagram ads cannot learn who buys.', 'Install the Meta Pixel and the Conversions API.' ),
		array( 'TikTok Pixel', $tt, $tt ? 'The TikTok Pixel is installed.' : 'There is no TikTok Pixel, so TikTok ads cannot find more buyers like yours.', 'Install the TikTok Pixel through Tag Manager.' ),
		array( 'Conversions tracked', $conv, $conv ? 'Your site reports sign-ups or purchases back to your ads.' : 'Your ads cannot see sign-ups or purchases, only clicks.', 'Send a conversion event for every sale, lead and booking.' ),
		array( 'Retargeting ready', $gads || $meta || $tt, ( $gads || $meta || $tt ) ? 'You can show ads to people who visited and left.' : 'You cannot follow up with visitors who left without buying.', 'Build retargeting audiences from your site visitors.' ),
		array( 'Offer for ad traffic', $offer, $offer ? 'Your homepage gives ad visitors a reason to act now.' : 'There is no offer to turn an ad click into a customer.', 'Lead with an offer, like a free quote or a first-order discount.' ),
	);
	$E['wd'] = array(
		array( 'Set up for phones', '' !== $vp, $vp ? 'Your site is set up for phone screens.' : 'Your site is not set up for phones.', 'Add a mobile viewport and test every page on a phone.' ),
		array( 'Fast first response', $ms < 1200, sprintf( 'Your server answered in %.1f seconds. Under 1.2 is good.', $ms / 1000 ), 'Use caching and a faster host or CDN.' ),
		array( 'Light page', $kb < 300 && $scripts <= 25, sprintf( 'Your homepage loads %d scripts and %d KB of code.', $scripts, $kb ), 'Remove apps and scripts you no longer use.' ),
		array( 'Images load as needed', $ni < 4 || $lazy / max( 1, $ni ) >= .5, $ni ? sprintf( '%d of %d images load only when needed.', $lazy, $ni ) : 'There are no images on your homepage.', 'Turn on lazy loading for images below the top of the page.' ),
		array( 'Easy navigation', $nav > 0, $nav ? 'Your menu is easy for browsers and screen readers to find.' : 'We could not find a clear menu.', 'Use a simple menu with your main pages.' ),
		array( 'Language set', '' !== $lang, $lang ? 'Your page language is set.' : 'Your page language is not set.', 'Set the page language so browsers and screen readers get it right.' ),
	);
	$E['br'] = array(
		array( 'Logo on the page', $logo > 0, $logo ? 'Your logo is on the page.' : 'We could not find your logo.', 'Put your logo at the top left of every page.' ),
		array( 'Browser tab icon', $fav > 0, $fav ? 'Your icon shows in the browser tab.' : 'There is no icon in the browser tab.', 'Add a favicon made from your logo.' ),
		array( 'Share image', '' !== $ogimg, $ogimg ? 'Shared links show your branded image.' : 'Shared links show no image.', 'Create a branded share image (1200 by 630) for your pages.' ),
		array( 'Consistent name', $site && false !== stripos( $title, $site ), ( $site && false !== stripos( $title, $site ) ) ? 'Your brand name is used the same way everywhere.' : 'Your brand name is not used consistently in titles and previews.', 'Use the exact same brand name in your page titles and social previews.' ),
		$nf ? array( 'Two or three fonts', $nf <= 3, sprintf( 'Your site uses %d fonts. Strong brands stick to 2 or 3.', $nf ), 'Pick 2 or 3 fonts and use them everywhere.' ) : null, /* fonts loaded only from theme files can't be seen here, so the check is left out */
		array( 'Brand color on phones', '' !== $theme, $theme ? 'Phones show your brand color in the browser bar.' : 'Phones show a default browser bar.', 'Set your brand color as the theme color.' ),
	);
	$E['ec'] = ! $store ? array() : array(
		array( 'Product details for Google', $has( '/"@type"\s*:\s*"Product"/i' ), $has( '/"@type"\s*:\s*"Product"/i' ) ? 'Google can read your product details.' : 'Google cannot read your prices and reviews.', 'Add Product schema so prices and stars show in Google.' ),
		array( 'Express checkout', $has( '/shop[ -]?pay|apple[ -]?pay|google[ -]?pay|paypal|afterpay|klarna|affirm/i' ), $has( '/shop[ -]?pay|apple[ -]?pay|google[ -]?pay|paypal|afterpay|klarna|affirm/i' ) ? 'Express checkout options are available.' : 'There is no Shop Pay, Apple Pay or PayPal option.', 'Turn on Shop Pay, Apple Pay and PayPal.' ),
		array( 'Shipping shown early', $has( '/free shipping|shipping/i' ), $has( '/free shipping|shipping/i' ) ? 'Shipping information is easy to find.' : 'Shipping costs are hidden until checkout.', 'Show your shipping cost or free-shipping threshold at the top.' ),
		array( 'Abandoned cart emails', $esp, $esp ? 'An email platform is set up to follow up on carts.' : 'There is no email platform to win back abandoned carts.', 'Set up Klaviyo with abandoned cart and welcome emails.' ),
		array( 'Product reviews', $has( '/judge\.me|yotpo|stamped|okendo|loox|reviews\.io|"@type"\s*:\s*"AggregateRating"/i' ), 'Product reviews ' . ( $has( '/judge\.me|yotpo|stamped|okendo|loox|reviews\.io|"@type"\s*:\s*"AggregateRating"/i' ) ? 'are set up.' : 'are not set up.' ), 'Add a reviews app and ask every buyer for a review.' ),
		array( 'Sales tracking for ads', $pixels, $pixels ? 'Your ads can see purchases.' : 'Your ads cannot see purchases.', 'Connect the Meta and Google Ads pixels to your checkout.' ),
	);
	$E['ad'] = ! $app ? array() : array(
		array( 'App Store link', $has( '/apps\.apple\.com|itunes\.apple\.com\/[a-z]{2}\/app/i' ), 'Your iPhone app ' . ( $has( '/apps\.apple\.com|itunes\.apple\.com\/[a-z]{2}\/app/i' ) ? 'is linked.' : 'is not linked.' ), 'Link your App Store listing in the header or footer.' ),
		array( 'Google Play link', $has( '/play\.google\.com\/store\/apps/i' ), 'Your Android app ' . ( $has( '/play\.google\.com\/store\/apps/i' ) ? 'is linked.' : 'is not linked.' ), 'Link your Google Play listing in the header or footer.' ),
		array( 'App banner on phones', $has( '/name="apple-itunes-app"/i' ), $has( '/name="apple-itunes-app"/i' ) ? 'iPhone visitors see a banner to open your app.' : 'Phone visitors are not invited to use your app.', 'Add a smart app banner so phone visitors can open your app.' ),
	);

	$V   = flab_pt_verdicts();
	$out = array();
	$sum = 0; $n = 0;
	foreach ( flab_pt_elements() as $k => $el ) {
		$cs = array();
		$ok = 0;
		foreach ( $E[ $k ] as $c ) {
			if ( ! $c ) { continue; }
			$cs[] = array( 'l' => $c[0], 'ok' => (bool) $c[1], 'd' => $c[2], 'fix' => $c[3] );
			if ( $c[1] ) { $ok++; }
		}
		$off   = ! $cs;
		$score = $off ? 0 : (int) round( 100 * $ok / count( $cs ) );
		if ( ! $off ) { $sum += $score; $n++; }
		$out[] = array(
			'k'       => $k,
			'sym'     => $el[0],
			'name'    => $el[1],
			'off'     => $off,
			'score'   => $score,
			'verdict' => $off ? '' : $V[ $k ][ $score >= 60 ? 0 : 1 ],
			'checks'  => $cs,
		);
	}
	return array(
		'url'   => $url,
		'host'  => preg_replace( '/^www\./', '', (string) wp_parse_url( $url, PHP_URL_HOST ) ),
		'score' => $n ? (int) round( $sum / $n ) : 0,
		'els'   => $out,
	);
}

function flab_pt_band( $s ) {
	return $s >= 80 ? 'Great shape, a few tweaks left' : ( $s >= 60 ? 'Good start, room to grow' : 'Some important fixes to make' );
}

/* ---------- email gate: lead + the full report ---------- */

function flab_pt_send() {
	if ( ! check_ajax_referer( 'flab_request', 'nonce', false ) ) {
		wp_send_json_error( array( 'msg' => 'Your session expired. Refresh the page and try again.' ), 403 );
	}
	if ( ! empty( $_POST['website'] ) ) {
		wp_send_json_success();
	}
	if ( ! flab_audit_limit( 'ptsend', 6 ) ) {
		wp_send_json_error( array( 'msg' => 'Too many requests. Call us instead and we will send it.' ), 429 );
	}
	$email = sanitize_email( wp_unslash( $_POST['email'] ?? '' ) );
	$name  = sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) );
	if ( ! is_email( $email ) ) {
		wp_send_json_error( array( 'msg' => 'Add a valid email so we can send your report.' ), 400 );
	}
	$res = get_transient( 'flab_pt_' . preg_replace( '/[^a-f0-9]/', '', (string) ( $_POST['token'] ?? '' ) ) );
	if ( ! $res ) {
		wp_send_json_error( array( 'msg' => 'Your results expired. Run the lab again.' ), 410 );
	}

	$weak = array();
	foreach ( $res['els'] as $e ) {
		if ( ! $e['off'] && $e['score'] < 60 ) { $weak[] = $e['name'] . ' ' . $e['score']; }
	}
	$data = array(
		'kind'  => 'lab-table',
		'name'  => $name,
		'email' => $email,
		'site'  => $res['url'],
		'score' => $res['score'],
		'weak'  => implode( ', ', $weak ),
		'page'  => esc_url_raw( wp_unslash( $_POST['page'] ?? '' ) ),
		'time'  => current_time( 'mysql' ),
	);
	$title = sprintf( 'Lab table · %s · %d/100', $res['host'], $res['score'] );
	$id    = wp_insert_post( array( 'post_type' => 'flab_request', 'post_status' => 'private', 'post_title' => $title ) );
	if ( $id && ! is_wp_error( $id ) ) {
		foreach ( $data as $k => $v ) { update_post_meta( $id, '_flab_' . $k, $v ); }
		update_post_meta( $id, '_flab_results', wp_json_encode( $res ) );
	}

	$wins = flab_pt_quick_wins( $res, 3 );
	$subj = sprintf( '%s scored %d/100 · %s', $res['host'], $res['score'], count( $wins ) ? count( $wins ) . ' quick win' . ( 1 === count( $wins ) ? '' : 's' ) . ' inside' : 'your full report' );
	$team = flab_opt( 'notify' ) ?: get_option( 'admin_email' );
	add_filter( 'wp_mail_content_type', 'flab_html_mail' );
	add_filter( 'wp_mail_from_name', 'flab_pt_from_name' );
	wp_mail( $email, $subj, flab_pt_email( $res, $name, $wins ), array( 'Reply-To: FrshLabs Team <' . $team . '>' ) );
	remove_filter( 'wp_mail_from_name', 'flab_pt_from_name' );
	remove_filter( 'wp_mail_content_type', 'flab_html_mail' );

	$lines = array();
	foreach ( $data as $k => $v ) { if ( '' !== $v ) { $lines[] = ucfirst( $k ) . ': ' . $v; } }
	wp_mail( $team, 'New Lab Request: ' . $title, implode( "\n", $lines ), array( 'Reply-To: ' . ( $name ?: $email ) . ' <' . $email . '>' ) );

	$hook = flab_opt( 'webhook' );
	if ( $hook ) {
		wp_remote_post( $hook, array( 'blocking' => false, 'timeout' => 3, 'headers' => array( 'Content-Type' => 'application/json' ), 'body' => wp_json_encode( $data + array( 'results' => $res ) ) ) );
	}
	do_action( 'flab_request_received', $data, $id );
	wp_send_json_success();
}

function flab_pt_from_name() {
	return 'FrshLabs Team';
}

/** The failed checks to fix first: weakest elements first, one per element, then the rest. */
function flab_pt_quick_wins( $res, $max ) {
	$els = array_filter( $res['els'], function ( $e ) { return ! $e['off']; } );
	usort( $els, function ( $a, $b ) { return $a['score'] - $b['score']; } );
	$wins = array();
	foreach ( $els as $e ) {
		foreach ( $e['checks'] as $c ) {
			if ( ! $c['ok'] ) { $wins[] = array( $e, $c ); break; }
		}
		if ( count( $wins ) >= $max ) { break; }
	}
	return $wins;
}

/** The full report, as an email. Plain words, same look as the site: paper, black type, one red. */
function flab_pt_email( $res, $name, $wins ) {
	$font  = "font-family:'IBM Plex Mono',Menlo,Consolas,monospace";
	$ink   = '#0A0C00';
	$red   = '#E00000';
	$els   = $res['els'];
	usort( $els, function ( $a, $b ) { return $a['off'] === $b['off'] ? $a['score'] - $b['score'] : ( $a['off'] ? 1 : -1 ); } );
	$s     = (int) $res['score'];
	$phone = flab_opt( 'phone' );
	$book  = esc_url( home_url( '/contact/' ) );

	$h  = '<div style="background:#F4F3EE;padding:24px 12px;' . $font . ';color:' . $ink . '">';
	$h .= '<div style="max-width:620px;margin:0 auto">';

	// note
	$h .= '<div style="background:#fff;border-radius:14px;padding:26px 26px 22px;font-size:14px;line-height:1.65">';
	$h .= '<p style="margin:0 0 14px">Hi' . ( $name ? ' ' . esc_html( $name ) : ' there' ) . ',</p>';
	$h .= '<p style="margin:0 0 14px">We ran <b>' . esc_html( $res['host'] ) . '</b> through the lab. You scored <b>' . $s . ' out of 100</b>. ' . esc_html( flab_pt_band( $s ) ) . '.</p>';
	if ( $wins ) {
		$h .= '<p style="margin:0 0 8px">Here is what would make the biggest difference first:</p>';
		foreach ( $wins as $i => $w ) {
			$h .= '<div style="padding:9px 0;border-bottom:1px solid #eee"><b style="color:' . $red . ';margin-right:10px">' . ( $i + 1 ) . '</b>' . esc_html( $w[1]['fix'] ) . '</div>';
		}
	}
	$h .= '<p style="margin:16px 0 0">Your full report is below, with every check we ran and how to fix each one.</p>';
	$h .= '<p style="margin:18px 0 0"><a href="' . $book . '" style="display:inline-block;background:' . $red . ';color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:13px">Book a free 15-minute call</a></p>';
	$h .= '</div>';

	// score
	$h .= '<div style="background:#fff;border-radius:14px;padding:22px 26px;margin-top:12px">';
	$h .= '<div style="font-size:11px;letter-spacing:1.5px;color:#999;border-bottom:1px solid #eee;padding-bottom:8px">FRSHLABS LAB REPORT · <span style="color:' . $red . '">' . esc_html( strtoupper( $res['host'] ) ) . '</span></div>';
	$h .= '<table role="presentation" style="width:100%;margin-top:14px"><tr><td style="width:120px;font-size:56px;font-weight:700;letter-spacing:-3px;line-height:1">' . $s . '</td><td style="vertical-align:middle"><div style="font-size:14px;font-weight:600;margin-bottom:8px">' . esc_html( flab_pt_band( $s ) ) . '</div>';
	$h .= '<div style="position:relative;height:8px;border-radius:8px;background:linear-gradient(90deg,' . $red . ' 0 40%,#e8e6dc 40% 70%,' . $ink . ' 70%)"></div>';
	$h .= '<table role="presentation" style="width:100%;font-size:10px;color:#888;margin-top:6px"><tr><td>Needs work</td><td style="text-align:center">Good</td><td style="text-align:right">Great</td></tr></table></td></tr></table>';
	$good = ''; $fix = '';
	foreach ( $els as $e ) {
		if ( $e['off'] ) { continue; }
		if ( $e['score'] >= 60 ) { $good .= '<div style="padding:4px 0;font-size:13px"><b style="color:#2e7d32">✓</b> ' . esc_html( $e['verdict'] ) . '</div>'; }
		else { $fix .= '<div style="padding:4px 0;font-size:13px"><b style="color:' . $red . '">!</b> ' . esc_html( $e['verdict'] ) . '</div>'; }
	}
	$h .= '<table role="presentation" style="width:100%;margin-top:16px"><tr><td style="width:50%;vertical-align:top;padding-right:10px"><div style="font-size:13px;font-weight:700;margin-bottom:4px">What\'s working</div>' . ( $good ?: '<div style="font-size:13px;color:#888">We will build these up together.</div>' ) . '</td><td style="vertical-align:top"><div style="font-size:13px;font-weight:700;margin-bottom:4px">What to fix first</div>' . ( $fix ?: '<div style="font-size:13px;color:#888">Nothing urgent. Nice work.</div>' ) . '</td></tr></table>';
	$h .= '</div>';

	// one block per element
	foreach ( $els as $e ) {
		$h .= '<div style="background:#fff;border-radius:14px;padding:22px 26px;margin-top:12px">';
		$h .= '<div style="font-size:11px;letter-spacing:1.5px;color:#999;border-bottom:1px solid #eee;padding-bottom:8px">' . esc_html( strtoupper( $e['sym'] . ' · ' . $e['name'] ) ) . '</div>';
		if ( $e['off'] ) {
			$h .= '<div style="font-size:17px;font-weight:700;margin-top:12px">Not part of your site yet</div>';
			$h .= '<div style="font-size:13px;color:#555;margin-top:6px;line-height:1.6">' . ( 'ec' === $e['k'] ? 'We did not find an online store. If selling online is on your list, we can help you plan it.' : 'We did not find an app. Most brands do not need one yet. If your customers buy from you often, it can be worth a conversation.' ) . '</div></div>';
			continue;
		}
		$col = $e['score'] >= 60 ? '#2e7d32' : $red;
		$h .= '<table role="presentation" style="width:100%;margin-top:12px"><tr><td style="font-size:18px;font-weight:700;letter-spacing:-.5px;line-height:1.25;padding-right:12px">' . esc_html( $e['verdict'] ) . '<div style="font-size:12px;font-weight:400;color:#888;margin-top:3px">We checked ' . count( $e['checks'] ) . ' things.</div></td><td style="text-align:right;vertical-align:top;font-size:34px;font-weight:700;color:' . $col . '">' . (int) $e['score'] . '</td></tr></table>';
		$steps = '';
		foreach ( $e['checks'] as $c ) {
			$h .= '<div style="padding:8px 0;border-bottom:1px solid #f0efe8;font-size:13px"><b style="color:' . ( $c['ok'] ? '#2e7d32' : $red ) . '">' . ( $c['ok'] ? '✓' : '✕' ) . '</b> <b>' . esc_html( $c['l'] ) . '</b><div style="color:#666;font-size:12px;margin:2px 0 0 18px">' . esc_html( $c['d'] ) . '</div></div>';
			if ( ! $c['ok'] ) { $steps .= '<li style="margin-bottom:5px">' . esc_html( $c['fix'] ) . '</li>'; }
		}
		if ( $steps ) {
			$h .= '<div style="font-size:13px;font-weight:700;margin-top:14px">What to do</div><ol style="margin:6px 0 0;padding-left:20px;font-size:13px;line-height:1.55">' . $steps . '</ol>';
			$h .= '<div style="margin-top:14px;background:#F4F3EE;border-radius:10px;padding:12px 14px;font-size:13px">Want a hand with this? <a href="' . esc_url( home_url( $e['k'] ? flab_pt_elements()[ $e['k'] ][2] : '/' ) ) . '" style="color:' . $red . '">See how we do ' . esc_html( strtolower( $e['name'] ) ) . '</a> or reply to this email.</div>';
		} else {
			$h .= '<div style="font-size:13px;color:#555;margin-top:12px">Keep doing what you are doing here.</div>';
		}
		$h .= '</div>';
	}

	// next steps
	$h .= '<div style="background:' . $ink . ';color:#F4F3EE;border-radius:14px;padding:26px;margin-top:12px">';
	$h .= '<div style="font-size:24px;font-weight:700;letter-spacing:-1px;line-height:1.15">We look fancy.<br>We\'re easy to work with.</div>';
	$h .= '<p style="font-size:13px;line-height:1.65;color:#cfcdc4;margin:12px 0 16px">Use this report on your own, or have us handle the fixes. Not sure where to start? Talk it through with us, free, in 15 minutes.</p>';
	$h .= '<a href="' . $book . '" style="display:inline-block;background:' . $red . ';color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:13px">Book a call</a>';
	$h .= '<div style="font-size:12px;color:#9c9a92;margin-top:18px">The FrshLabs Team' . ( $phone ? ' · ' . esc_html( $phone ) : '' ) . ' · frshlabs.co</div>';
	$h .= '</div></div></div>';
	return $h;
}
