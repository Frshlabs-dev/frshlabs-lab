<?php
/**
 * On-page SEO for the lab home page (decision 270).
 * Title, meta description, Open Graph and Twitter tags for the target keyword
 * "digital marketing agency". Skipped when a dedicated SEO plugin is active,
 * so the site never ships two sets of tags. All values are filterable.
 */
defined( 'ABSPATH' ) || exit;

function flab_seo_plugin_active() {
	return defined( 'WPSEO_VERSION' ) || class_exists( 'RankMath' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' ) || defined( 'THE_SEO_FRAMEWORK_VERSION' );
}

function flab_seo_meta() {
	$years = (int) flab_opt( 'years' );
	return apply_filters( 'flab_seo_meta', array(
		'title' => 'Award-Winning Digital Marketing Agency',
		'desc'  => 'Digital marketing agency for startups, businesses and corporations. SEO, ads, lead generation, web design, branding, apps and video.' . ( $years ? ' ' . $years . '+ years.' : '' ),
		'image' => flab_opt( 'hero_poster' ) ?: flab_media_url( 'video/hero-lab-poster.jpg' ),
	) );
}

add_filter( 'pre_get_document_title', function ( $t ) {
	if ( ! flab_is_lab_page() || flab_seo_plugin_active() ) {
		return $t;
	}
	return flab_seo_meta()['title'];
}, 20 );

add_action( 'wp_head', function () {
	if ( ! flab_is_lab_page() || flab_seo_plugin_active() ) {
		return;
	}
	$m   = flab_seo_meta();
	$url = home_url( '/' );
	$out = array(
		'<meta name="description" content="' . esc_attr( $m['desc'] ) . '">',
		'<meta name="robots" content="index, follow, max-image-preview:large">',
		'<meta property="og:type" content="website">',
		'<meta property="og:site_name" content="FrshLabs">',
		'<meta property="og:title" content="' . esc_attr( $m['title'] ) . '">',
		'<meta property="og:description" content="' . esc_attr( $m['desc'] ) . '">',
		'<meta property="og:url" content="' . esc_url( $url ) . '">',
		'<meta property="og:locale" content="en_US">',
		'<meta name="twitter:card" content="summary_large_image">',
		'<meta name="twitter:title" content="' . esc_attr( $m['title'] ) . '">',
		'<meta name="twitter:description" content="' . esc_attr( $m['desc'] ) . '">',
	);
	if ( $m['image'] ) {
		$out[] = '<meta property="og:image" content="' . esc_url( $m['image'] ) . '">';
		$out[] = '<meta property="og:image:alt" content="FrshLabs digital marketing agency: the lab bench film">';
		$out[] = '<meta name="twitter:image" content="' . esc_url( $m['image'] ) . '">';
	}
	echo implode( "\n", $out ) . "\n";
}, 2 );
