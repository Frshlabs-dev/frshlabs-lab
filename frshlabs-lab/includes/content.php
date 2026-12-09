<?php
defined( 'ABSPATH' ) || exit;

/** Research findings (FL-04). [title, file id, experiment name, observation, invitation, service key] */
function flab_findings() {
	return apply_filters( 'flab_findings', array(
		array( 'Reimagining industries', 'FL-R01', 'Industry grid', "We'll work with you to refine your vision, identify innovative strategies, and develop a launch plan that makes a lasting impact.", "Let's rethink your industry.", 'Marketing' ),
		array( 'Creating emotive brand experiences', 'FL-R02', 'Emotion monitor', 'We help implement and define your online digital marketing strategy by targeting your audience through emotive instances and experiences that generate brand engagement.', "Let's make people feel your brand.", 'Branding' ),
		array( 'Bridging the gap between users & products', 'FL-R03', 'User path', 'A great website has visual composition and architecture. It needs to be built with a clear view of its necessary features and overall functionality, keeping in mind how the website will support users on their journey.', "Let's clear the path to checkout.", 'Web Design' ),
		array( 'Multicultural Marketing Initiatives', 'FL-R04', 'Overlap', flab_opt( 'multicultural' ), "Let's speak to every market.", 'Marketing' ),
		array( 'Pushing Boundaries Beyond Advertising', 'FL-R05', 'Containment breach', 'We believe in pushing boundaries and challenging the status quo to bring your ideas to life in a way that truly disrupts the market.', "Let's break out of the ad box.", 'Lead Generation' ),
		array( 'Leveraging AI in the modern age.', 'FL-R06', 'Neural net', "Using data insights, we'll refine your strategy, optimize campaigns for even better results, and identify new growth opportunities.", "Let's put your marketing on autopilot.", 'SEO' ),
	) );
}

/** FAQ (FL-07). Rendered in HTML and in FAQPage schema. */
function flab_faqs() {
	return apply_filters( 'flab_faqs', array(
		array( 'What does a digital marketing agency do?', 'Digital marketing agencies offer a range of services to help businesses achieve their online marketing goals. This can include developing comprehensive digital marketing strategies, managing social media campaigns, creating SEO-optimized content, running pay-per-click (PPC) advertising, and providing ongoing analytics and reporting.' ),
		array( 'What is a digital marketing strategist?', 'A digital marketing strategist is a professional who plans, develops, and implements digital marketing campaigns to achieve specific business objectives. They possess a deep understanding of online marketing trends, data analysis, and customer behavior.' ),
		array( 'How does digital marketing work?', 'Digital marketing encompasses various online channels to connect with potential customers. It involves creating valuable content, optimizing websites for search engines, utilizing social media platforms, running targeted ads, and analyzing data to measure campaign effectiveness.' ),
		array( 'Where is digital marketing used?', 'Digital marketing is used across various online platforms, including websites, search engines, social media networks, email marketing, mobile apps, and online advertising channels.' ),
		array( 'Why is digital marketing important?', "In today's digital age, consumers rely heavily on online resources for information and purchasing decisions. Digital marketing allows businesses to reach their target audience effectively, build brand awareness, generate leads, and drive sales through various online channels." ),
		array( 'Will digital marketing replace traditional marketing?', 'While traditional marketing tactics like print and television advertising still hold value, digital marketing is rapidly transforming the marketing landscape. Its measurable results, targeted reach, and cost-effectiveness make it a crucial component of any modern marketing strategy. However, traditional marketing channels can still be utilized effectively when integrated with a comprehensive digital marketing approach.' ),
		array( 'Can digital marketing make you rich?', "While it's not a guaranteed path to riches, successful digital marketing strategies can significantly boost income. By increasing brand awareness, driving targeted website traffic, and fostering customer engagement, digital marketing can lead to substantial sales growth and revenue generation." ),
	) );
}

/** Case files (FL-03): "Name | Industry | Logo URL" per line in settings. Logo is optional. */
function flab_clients() {
	$out = array();
	foreach ( preg_split( '/\r\n|\n/', (string) flab_opt( 'clients' ) ) as $line ) {
		$p = array_map( 'trim', explode( '|', $line ) );
		if ( '' !== $p[0] ) {
			$out[] = array( $p[0], isset( $p[1] ) ? $p[1] : '', isset( $p[2] ) ? esc_url_raw( $p[2] ) : '' );
		}
	}
	return array_slice( $out, 0, 9 );
}

/** Services, used by schema. [name, url path] */
function flab_services() {
	return array(
		array( 'Digital Marketing', '/marketing/' ),
		array( 'Lead Generation', '/lead-generation/' ),
		array( 'Search Engine Optimization (SEO)', '/search-engine-optimization/' ),
		array( 'Web Design', '/web-design/' ),
		array( 'Branding', '/brand-creation/' ),
		array( 'App Development', '/app-development/' ),
		array( 'Ecommerce', '/ecommerce/' ),
		array( 'Advertising', '' ),
		array( 'Videography', '' ),
	);
}

/** Service key (used by research findings) → [menu name, url path]. */
function flab_service_link( $key ) {
	$map = array(
		'Marketing'       => array( 'Marketing', '/marketing/' ),
		'Lead Generation' => array( 'Lead Generation', '/lead-generation/' ),
		'SEO'             => array( 'Search Engine Optimization', '/search-engine-optimization/' ),
		'Web Design'      => array( 'Web Design', '/web-design/' ),
		'Branding'        => array( 'Brand Creation', '/brand-creation/' ),
		'App Development' => array( 'App Development', '/app-development/' ),
		'Ecommerce'       => array( 'Ecommerce', '/ecommerce/' ),
	);
	return isset( $map[ $key ] ) ? $map[ $key ] : array( $key, '/' );
}

/** FL-08 field stations (city tiles). */
function flab_stations() {
	$st = apply_filters( 'flab_stations', array(
		array( 'MIA-01', 'MIAMI', 'Miami', '/miami/', '25.76°N 80.19°W', 'America/New_York', array( 58, 44 ) ),
		array( 'NYC-02', 'NYC', 'New York City', '/new-york-city/', '40.71°N 74.01°W', 'America/New_York', array( 44, 40 ) ),
		array( 'PHL-03', 'PHILLY', 'Philadelphia', '/philadelphia/', '39.95°N 75.17°W', 'America/New_York', array( 54, 58 ) ),
		array( 'LAX-04', 'LA', 'Los Angeles', '/los-angeles/', '34.05°N 118.24°W', 'America/Los_Angeles', array( 40, 56 ) ),
	) );
	echo '<div class="stg">';
	foreach ( $st as $s ) {
		printf(
			'<a class="sta" href="%1$s"><span class="top"><span class="mono"><span class="pulse"></span>Station %2$s</span><span class="mono">%3$s</span></span><span class="ct">%4$s</span><span class="clk" data-tz="%5$s">--:--:--</span><svg class="ret" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="50" cy="50" r="14" fill="none" stroke="#fff" stroke-opacity=".3"/><path d="M50 10v80M10 50h80" stroke="#fff" stroke-opacity=".25"/><circle cx="%6$d" cy="%7$d" r="3" fill="#FF0000"/></svg><span class="go2"><span>Digital marketing in %8$s</span><span aria-hidden="true">→</span></span></a>',
			esc_url( home_url( $s[3] ) ), esc_html( $s[0] ), esc_html( $s[4] ), esc_html( $s[1] ), esc_attr( $s[5] ), (int) $s[6][0], (int) $s[6][1], esc_html( $s[2] )
		);
	}
	echo '</div>';
}

/* Recorded FAQ calls: assets/audio/call-01.mp3 … with assets/audio/calls.json ({"1":{"d":seconds,"q":question_end}}). */
function flab_call_audio() {
	$f = FLAB_DIR . 'assets/audio/calls.json';
	if ( ! file_exists( $f ) ) { return array(); }
	$m = json_decode( (string) file_get_contents( $f ), true );
	$out = array();
	foreach ( (array) $m as $n => $v ) {
		$out[ (int) $n - 1 ] = array( 'u' => FLAB_URL . 'assets/audio/call-' . str_pad( (int) $n, 2, '0', STR_PAD_LEFT ) . '.mp3', 'd' => (float) $v['d'], 'q' => (float) $v['q'] );
	}
	return $out;
}

/**
 * Heavy hero media (footage + frame sheets). Bundled in the plugin zip; when a build ships without them
 * (the GitHub / Playground copy), they load from the repo's media/ folder on jsDelivr instead.
 */
function flab_media_url( $rel ) {
	if ( file_exists( FLAB_DIR . 'assets/' . $rel ) ) {
		return FLAB_URL . 'assets/' . $rel;
	}
	return apply_filters( 'flab_media_cdn', 'https://cdn.jsdelivr.net/gh/Frshlabs-dev/frshlabs-lab@main/media/' ) . $rel;
}
