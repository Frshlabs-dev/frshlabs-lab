<?php
/**
 * Rank Math integration for the lab home page.
 *
 * The page is drawn by plugin templates, so the WordPress editor that Rank Math analyzes is empty.
 * This file (1) hands Rank Math's analyzer the real rendered page, so keyword, heading, alt-text,
 * link and length tests read what visitors see; (2) seeds the homepage's Rank Math title, description
 * and focus keywords once, where they are empty or still use the retired "top best" wording;
 * anything else set in Rank Math stays.
 */
defined( 'ABSPATH' ) || exit;

function flab_rm_defaults() {
	$m = flab_seo_meta();
	return apply_filters( 'flab_rm_defaults', array(
		'rank_math_title'         => $m['title'],
		'rank_math_description'   => $m['desc'],
		'rank_math_focus_keyword' => 'digital marketing agency,digital marketing services,digital marketing agency miami,lead generation,seo services',
	) );
}

/** Pages that use the lab template. */
function flab_rm_lab_page_ids() {
	return get_posts( array(
		'post_type'      => 'page',
		'post_status'    => 'any',
		'fields'         => 'ids',
		'posts_per_page' => 5,
		'meta_key'       => '_wp_page_template', // phpcs:ignore WordPress.DB.SlowDBQuery
		'meta_value'     => FLAB_TEMPLATE, // phpcs:ignore WordPress.DB.SlowDBQuery
	) );
}

/** Seed empty Rank Math fields once per plugin version. */
add_action( 'admin_init', function () {
	if ( ! class_exists( 'RankMath' ) || get_option( 'flab_rm_seeded' ) === FLAB_VER ) {
		return;
	}
	foreach ( flab_rm_lab_page_ids() as $id ) {
		foreach ( flab_rm_defaults() as $k => $v ) {
			$cur = (string) get_post_meta( $id, $k, true );
			// Empty, or still the retired "top best" wording: set the new default. Anything else was chosen in Rank Math and stays.
			if ( '' === $cur || false !== stripos( $cur, 'top best' ) ) {
				update_post_meta( $id, $k, $v );
			}
		}
	}
	update_option( 'flab_rm_seeded', FLAB_VER, false );
} );

/** Feed the rendered page into Rank Math's content analysis on the lab page's edit screen. */
add_action( 'admin_enqueue_scripts', function ( $hook ) {
	if ( ! class_exists( 'RankMath' ) || ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
		return;
	}
	$id = isset( $_GET['post'] ) ? (int) $_GET['post'] : 0; // phpcs:ignore WordPress.Security.NonceVerification
	if ( ! $id || get_page_template_slug( $id ) !== FLAB_TEMPLATE ) {
		return;
	}
	wp_register_script( 'flab-rankmath', '', array( 'wp-hooks' ), FLAB_VER, true );
	wp_enqueue_script( 'flab-rankmath' );
	wp_add_inline_script( 'flab-rankmath', 'window.flabRM=' . wp_json_encode( array( 'url' => get_permalink( $id ) ) ) . ';' . <<<'JS'
(function(){
	var html = '';
	function body(doc){
		var vp = doc.getElementById('vp');
		if (!vp) return '';
		var c = vp.cloneNode(true);
		c.querySelectorAll('script,style,svg,noscript,form,#mega,.mg,[aria-hidden="true"]').forEach(function(n){ n.remove(); });
		return c.innerHTML;
	}
	if (window.wp && wp.hooks) {
		wp.hooks.addFilter('rank_math_content', 'frshlabs', function(content){ return html || content; });
	}
	fetch(window.flabRM.url, { credentials: 'same-origin' }).then(function(r){ return r.text(); }).then(function(t){
		html = body(new DOMParser().parseFromString(t, 'text/html'));
		if (html && window.rankMathEditor && typeof window.rankMathEditor.refresh === 'function') {
			window.rankMathEditor.refresh('content');
		}
	}).catch(function(){});
})();
JS
	);
}, 20 );
