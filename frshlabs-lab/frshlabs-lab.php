<?php
/**
 * Plugin Name: FrshLabs Lab Homepage
 * Description: The FrshLabs "lab" homepage experience: server-rendered sections, specimen hero, morphing services bento, lab board blog, Lab Request intake with lead inbox, email + webhook delivery, and schema.
 * Version: 5.0.3
 * Author: FrshLabs
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Text Domain: frshlabs-lab
 */
defined( 'ABSPATH' ) || exit;

define( 'FLAB_VER', '5.0.3' );
define( 'FLAB_DIR', plugin_dir_path( __FILE__ ) );
define( 'FLAB_URL', plugin_dir_url( __FILE__ ) );
define( 'FLAB_TEMPLATE', 'frshlabs-lab-home.php' );

require FLAB_DIR . 'includes/i18n.php';
require FLAB_DIR . 'includes/content.php';
require FLAB_DIR . 'includes/settings.php';
require FLAB_DIR . 'includes/geo.php';
require FLAB_DIR . 'includes/leads.php';
require FLAB_DIR . 'includes/cf7.php';
require FLAB_DIR . 'includes/logo.php';
require FLAB_DIR . 'includes/ptable.php';
require FLAB_DIR . 'includes/board.php';
require FLAB_DIR . 'includes/schema.php';
require FLAB_DIR . 'includes/seo.php';
require FLAB_DIR . 'includes/a11y.php';
require FLAB_DIR . 'includes/rankmath.php';
require FLAB_DIR . 'includes/audit.php';
require FLAB_DIR . 'includes/service-copy.php';
require FLAB_DIR . 'includes/visuals.php';
require FLAB_DIR . 'includes/pages.php';
require FLAB_DIR . 'includes/clusters.php';
require FLAB_DIR . 'includes/sidebits.php';
require FLAB_DIR . 'includes/service-seo.php';

/* ---------- page template ---------- */
add_filter( 'theme_page_templates', function ( $t ) {
	$t[ FLAB_TEMPLATE ] = 'FrshLabs Lab (full page)';
	return $t;
} );

/** Pages drawn with the lab sections: the home page, service pages and the lab notes. */
function flab_uses_lab() {
	return flab_is_lab_page() || ( function_exists( 'flab_current_service' ) && ( flab_current_service() || ( flab_is_blog_view() && apply_filters( 'flab_take_over_blog', true ) ) ) );
}

function flab_is_lab_page() {
	return is_singular( 'page' ) && get_page_template_slug( get_queried_object_id() ) === FLAB_TEMPLATE;
}

add_filter( 'template_include', function ( $template ) {
	return flab_is_lab_page() ? FLAB_DIR . 'templates/page-lab.php' : $template;
}, 99 );

/* ---------- assets ---------- */
add_action( 'wp_head', function () {
	/* page to page with no visible reload: prerender on hover, early state for the hand-played wipe */
	if ( flab_uses_lab() ) { echo file_get_contents( FLAB_DIR . 'assets/pt-head.html' ); // phpcs:ignore
	}
	if ( flab_uses_lab() ) { echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n"; }
	/* v4.88: the hero poster is the first big paint, so fetch it first */
	if ( flab_is_lab_page() && ! flab_opt( 'hero_video' ) ) { echo '<link rel="preload" as="image" href="' . esc_url( flab_media_url( 'video/hero-lab-poster.jpg' ) ) . '" fetchpriority="high">' . "\n"; }
}, 1 );
add_action( 'wp_enqueue_scripts', function () {
	if ( ! flab_uses_lab() ) {
		return;
	}
	wp_enqueue_style( 'flab-fonts', 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap', array(), null );
	/* v4.88: minified stylesheet when present (same rules as lab.css) */
	wp_enqueue_style( 'flab', FLAB_URL . ( file_exists( FLAB_DIR . 'assets/lab.min.css' ) ? 'assets/lab.min.css' : 'assets/lab.css' ), array(), FLAB_VER );

	wp_register_script( 'flab-core', false, array(), FLAB_VER, true );
	wp_enqueue_script( 'flab-core' );
	wp_add_inline_script( 'flab-core', 'window.FLAB=' . wp_json_encode( array(
		'ajax'  => admin_url( 'admin-ajax.php' ),
		'nonce' => wp_create_nonce( 'flab_request' ),
	) ) . ';' . flab_viewport_adapter_js() );

	/* v4.90 (decision 311): one minified, deferred bundle (assets/lab.min.js) when present; the readable sources are the fallback */
	$flab_js = array( 'main', 'bento', 'video', 'folders', 'redact', 'wiretap', 'tests', 'ptable', 'specimens', 'mega', 'cursor', 'flow', 'film', 'index', 'pt' );
	$flab_bundle = ( function_exists( 'flab_is_es' ) && flab_is_es() && file_exists( FLAB_DIR . 'assets/lab.es.min.js' ) ) ? 'lab.es.min.js' : 'lab.min.js';
	if ( file_exists( FLAB_DIR . 'assets/lab.min.js' ) ) {
		wp_enqueue_script( 'flab-app', FLAB_URL . 'assets/' . $flab_bundle, array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	} else {
		foreach ( $flab_js as $flab_j ) {
			wp_enqueue_script( 'flab-' . $flab_j, FLAB_URL . 'assets/lab-' . $flab_j . '.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
		}
	}
} );

/**
 * The design scrolls the page window; this adapter exposes the same interface
 * the scripts were written against (scrollTop relative to #vp, viewport height, etc).
 */
function flab_viewport_adapter_js() {
	return <<<JS
window.FLVP=(function(){var el=document.getElementById('vp');function top(){return el.getBoundingClientRect().top+window.scrollY}return{el:el,get scrollTop(){return window.scrollY-top()},get clientHeight(){return window.innerHeight},get clientWidth(){return el.clientWidth},get scrollHeight(){return el.offsetHeight},getBoundingClientRect:function(){var r=el.getBoundingClientRect();return{top:0,bottom:window.innerHeight,left:r.left,right:r.right,width:r.width,height:window.innerHeight}},scrollTo:function(o){window.scrollTo({top:o.top+top(),behavior:o.behavior||'auto'})}}})();
JS;
}

/* ---------- helpers used by the template ---------- */
function flab_tel() {
	return preg_replace( '/[^0-9+]/', '', '+1' . preg_replace( '/\D/', '', flab_opt( 'phone' ) ) );
}

function flab_words( $s ) {
	$out = array();
	foreach ( preg_split( '/\s+/', trim( $s ) ) as $w ) {
		$out[] = '<span class="rb">' . esc_html( $w ) . '</span>';
	}
	return implode( ' ', $out );
}

add_action( 'after_setup_theme', function () {
	register_nav_menu( 'flab_primary', 'FrshLabs Lab: header menu' );
} );

function flab_nav_icon( $label ) {
	$l = strtolower( $label );
	$i = array(
		'serv'    => '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect class="r" x="14" y="14" width="7" height="7" rx="1.5"/>',
		'about'   => '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path class="r" d="M7.5 15h9"/>',
		'blog'    => '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path class="r" d="M9 12h7M9 16h5"/>',
		'contact' => '<path d="M4 5h16v11H9l-5 4z"/><path class="r" d="M8 10h8"/>',
	);
	foreach ( $i as $k => $svg ) {
		if ( false !== strpos( $l, $k ) ) {
			$t = esc_attr( $label . ' icon' );
			return '<svg class="flni" viewBox="0 0 24 24" role="img" aria-label="' . $t . '"><title>' . esc_html( $label . ' icon' ) . '</title>' . $svg . '</svg>';
		}
	}
	return '';
}

function flab_nav() {
	if ( has_nav_menu( 'flab_primary' ) ) {
		$items = wp_get_nav_menu_items( get_nav_menu_locations()['flab_primary'] );
		foreach ( (array) $items as $it ) {
			if ( (int) $it->menu_item_parent ) {
				continue;
			}
			printf( '<a href="%s">%s%s</a>', esc_url( $it->url ), flab_nav_icon( $it->title ), esc_html( $it->title ) ); // phpcs:ignore
		}
		return;
	}
	$links = array(
		'Services' => home_url( '/#services' ),
		'About Us' => home_url( '/about-us/' ),
		'Blog'     => home_url( '/blog/' ),
		'Contact'  => home_url( '/contact/' ),
	);
	foreach ( $links as $label => $url ) {
		printf( '<a href="%s">%s%s</a>', esc_url( $url ), flab_nav_icon( $label ), esc_html( $label ) ); // phpcs:ignore
	}
}

/* ---------- activation ---------- */
register_activation_hook( __FILE__, function () {
	flab_register_cpt();
	flush_rewrite_rules();
} );
