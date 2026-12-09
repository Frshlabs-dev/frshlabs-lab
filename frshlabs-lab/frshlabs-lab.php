<?php
/**
 * Plugin Name: FrshLabs Lab Homepage
 * Description: The FrshLabs "lab" homepage experience: server-rendered sections, specimen hero, morphing services bento, lab board blog, Lab Request intake with lead inbox, email + webhook delivery, and schema.
 * Version: 4.88.0
 * Author: FrshLabs
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Text Domain: frshlabs-lab
 */
defined( 'ABSPATH' ) || exit;

define( 'FLAB_VER', '4.88.0' );
define( 'FLAB_DIR', plugin_dir_path( __FILE__ ) );
define( 'FLAB_URL', plugin_dir_url( __FILE__ ) );
define( 'FLAB_TEMPLATE', 'frshlabs-lab-home.php' );

require FLAB_DIR . 'includes/content.php';
require FLAB_DIR . 'includes/settings.php';
require FLAB_DIR . 'includes/leads.php';
require FLAB_DIR . 'includes/cf7.php';
require FLAB_DIR . 'includes/logo.php';
require FLAB_DIR . 'includes/ptable.php';
require FLAB_DIR . 'includes/board.php';
require FLAB_DIR . 'includes/schema.php';
require FLAB_DIR . 'includes/seo.php';
require FLAB_DIR . 'includes/audit.php';

/* ---------- page template ---------- */
add_filter( 'theme_page_templates', function ( $t ) {
	$t[ FLAB_TEMPLATE ] = 'FrshLabs Lab (full page)';
	return $t;
} );

function flab_is_lab_page() {
	return is_singular( 'page' ) && get_page_template_slug( get_queried_object_id() ) === FLAB_TEMPLATE;
}

add_filter( 'template_include', function ( $template ) {
	return flab_is_lab_page() ? FLAB_DIR . 'templates/page-lab.php' : $template;
}, 99 );

/* ---------- assets ---------- */
add_action( 'wp_head', function () {
	if ( flab_is_lab_page() ) { echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n"; }
	/* v4.88: the hero poster is the first big paint, so fetch it first */
	if ( flab_is_lab_page() && ! flab_opt( 'hero_video' ) ) { echo '<link rel="preload" as="image" href="' . esc_url( flab_media_url( 'video/hero-lab-poster.jpg' ) ) . '" fetchpriority="high">' . "\n"; }
}, 1 );
add_action( 'wp_enqueue_scripts', function () {
	if ( ! flab_is_lab_page() ) {
		return;
	}
	wp_enqueue_style( 'flab-fonts', 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap', array(), null );
	/* v4.88: minified stylesheet when present (same rules as lab.css) */
	wp_enqueue_style( 'flab', FLAB_URL . ( file_exists( FLAB_DIR . 'assets/lab.min.css' ) ? 'assets/lab.min.css' : 'assets/lab.css' ), array(), FLAB_VER );

	wp_register_script( 'flab-three', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', array(), null, true );
	wp_register_script( 'flab-three-x', FLAB_URL . 'assets/vendor/three-extras.js', array( 'flab-three' ), FLAB_VER, true );
	wp_register_script( 'flab-core', false, array(), FLAB_VER, true );
	wp_enqueue_script( 'flab-core' );
	wp_add_inline_script( 'flab-core', 'window.FLAB=' . wp_json_encode( array(
		'ajax'  => admin_url( 'admin-ajax.php' ),
		'nonce' => wp_create_nonce( 'flab_request' ),
		'models' => FLAB_URL . 'assets/models/',
	) ) . ';' . flab_viewport_adapter_js() );

	wp_enqueue_script( 'flab-main', FLAB_URL . 'assets/lab-main.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-bento', FLAB_URL . 'assets/lab-bento.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-hero', FLAB_URL . 'assets/lab-hero.js', array( 'flab-core', 'flab-bento' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-video', FLAB_URL . 'assets/lab-video.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-folders', FLAB_URL . 'assets/lab-folders.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-redact', FLAB_URL . 'assets/lab-redact.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-wiretap', FLAB_URL . 'assets/lab-wiretap.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-tests', FLAB_URL . 'assets/lab-tests.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-ptable', FLAB_URL . 'assets/lab-ptable.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-specimens', FLAB_URL . 'assets/lab-specimens.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-mega', FLAB_URL . 'assets/lab-mega.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-cursor', FLAB_URL . 'assets/lab-cursor.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'flab-flow', FLAB_URL . 'assets/lab-flow.js', array( 'flab-core' ), FLAB_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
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

function flab_nav() {
	if ( has_nav_menu( 'flab_primary' ) ) {
		$items = wp_get_nav_menu_items( get_nav_menu_locations()['flab_primary'] );
		foreach ( (array) $items as $it ) {
			if ( (int) $it->menu_item_parent ) {
				continue;
			}
			printf( '<a href="%s">%s</a>', esc_url( $it->url ), esc_html( $it->title ) );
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
		printf( '<a href="%s">%s</a>', esc_url( $url ), esc_html( $label ) );
	}
}

/* ---------- activation ---------- */
register_activation_hook( __FILE__, function () {
	flab_register_cpt();
	flush_rewrite_rules();
} );
