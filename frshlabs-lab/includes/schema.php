<?php
defined( 'ABSPATH' ) || exit;

add_action( 'wp_head', function () {
	if ( ! flab_is_lab_page() ) {
		return;
	}
	$home  = home_url( '/' );
	$offer = array();
	foreach ( flab_services() as $s ) {
		$offer[] = array(
			'@type'       => 'Offer',
			'itemOffered' => $s[1] ? array( '@type' => 'Service', 'name' => $s[0], 'url' => home_url( $s[1] ) ) : array( '@type' => 'Service', 'name' => $s[0] ),
		);
	}
	$areas = array();
	foreach ( array_filter( array_map( 'trim', explode( ',', flab_opt( 'cities' ) ) ) ) as $c ) {
		$areas[] = array( '@type' => 'City', 'name' => $c );
	}
	$org = array(
		'@context'           => 'https://schema.org',
		'@type'              => 'ProfessionalService',
		'@id'                => $home . '#organization',
		'name'               => 'FrshLabs',
		'alternateName'      => 'Frshlabs',
		'description'        => flab_seo_meta()['desc'],
		'slogan'             => 'Digital Marketing Agency',
		'image'              => flab_seo_meta()['image'],
		'url'                => $home,
		'telephone'          => flab_tel(),
		'areaServed'         => $areas,
		'knowsLanguage'      => array( 'en', 'es' ),
		'hasOfferCatalog'    => array( '@type' => 'OfferCatalog', 'name' => 'Digital Marketing Agency Services', 'itemListElement' => $offer ),
	);
	$logo = get_site_icon_url( 512 );
	if ( $logo ) {
		$org['logo'] = $logo;
	}
	$faq = array( '@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array() );
	foreach ( flab_faqs() as $f ) {
		$faq['mainEntity'][] = array( '@type' => 'Question', 'name' => $f[0], 'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $f[1] ) );
	}
	$page = array(
		'@context'    => 'https://schema.org',
		'@graph'      => array(
			array( '@type' => 'WebSite', '@id' => $home . '#website', 'url' => $home, 'name' => 'FrshLabs', 'publisher' => array( '@id' => $home . '#organization' ), 'inLanguage' => 'en-US' ),
			array( '@type' => 'WebPage', '@id' => $home . '#webpage', 'url' => $home, 'name' => flab_seo_meta()['title'], 'headline' => 'Digital Marketing Agency', 'description' => flab_seo_meta()['desc'], 'isPartOf' => array( '@id' => $home . '#website' ), 'about' => array( '@id' => $home . '#organization' ), 'inLanguage' => 'en-US' ),
		),
	);
	// Rank Math already prints WebSite and WebPage nodes: skip ours so the page never carries two of each.
	if ( ! class_exists( 'RankMath' ) ) {
		echo '<script type="application/ld+json">' . wp_json_encode( $page, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
	}
	echo '<script type="application/ld+json">' . wp_json_encode( $org, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
	echo '<script type="application/ld+json">' . wp_json_encode( $faq, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
}, 20 );
