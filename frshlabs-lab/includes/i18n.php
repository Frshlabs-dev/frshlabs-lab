<?php
/**
 * English / Spanish.
 *
 * - Spanish lives under /es/ (service pages also get Spanish slugs, e.g. /es/posicionamiento-seo/).
 * - Pages are shared: their English HTML is translated on the way out from includes/i18n/es.json.
 * - Articles are separate Spanish posts (meta _flab_lang = es, _flab_tr = the English post's ID).
 * - Text the scripts write (films, audit, form replies) comes from assets/lab.es.min.js, a copy of the bundle with its strings in Spanish (built by tools/build_es_js.py).
 * - Every page prints hreflang alternates; the nav switch goes to the same page in the other language.
 */
defined( 'ABSPATH' ) || exit;

$GLOBALS['flab_lang'] = 'en';

function flab_lang() {
	return $GLOBALS['flab_lang'];
}
function flab_is_es() {
	return 'es' === $GLOBALS['flab_lang'];
}
function flab_base_path() {
	static $b = null;
	if ( null === $b ) {
		$b = rtrim( (string) wp_parse_url( get_option( 'home' ), PHP_URL_PATH ), '/' );
	}
	return $b;
}

/* Spanish slugs for the service pages and the plugin's own links. */
function flab_es_slugs() {
	return apply_filters( 'flab_es_slugs', array(
		'search-engine-optimization' => 'posicionamiento-seo',
		'marketing'                  => 'marketing-digital',
		'lead-generation'            => 'generacion-de-leads',
		'web-design'                 => 'diseno-web',
		'brand-creation'             => 'creacion-de-marca',
		'app-development'            => 'desarrollo-de-apps',
		'ecommerce'                  => 'ecommerce',
		'advertising'                => 'publicidad',
		'videography'                => 'produccion-de-video',
		'about-us'                   => 'sobre-nosotros',
		'contact'                    => 'contacto',
		'privacy-policy'             => 'politica-de-privacidad',
	) );
}

/* ---------- detect /es/ and strip it before WordPress parses the request ---------- */
( function () {
	if ( defined( 'WP_CLI' ) && WP_CLI ) {
		return;
	}
	if ( wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		$ref = isset( $_SERVER['HTTP_REFERER'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['HTTP_REFERER'] ), PHP_URL_PATH ) : ''; // phpcs:ignore
		if ( ( isset( $_REQUEST['flab_lang'] ) && 'es' === $_REQUEST['flab_lang'] ) || preg_match( '#^' . preg_quote( flab_base_path(), '#' ) . '/es(/|$)#', $ref ) ) { // phpcs:ignore
			$GLOBALS['flab_lang'] = 'es';
		}
		return;
	}
	if ( is_admin() ) {
		return;
	}
	$uri  = isset( $_SERVER['REQUEST_URI'] ) ? (string) $_SERVER['REQUEST_URI'] : '/'; // phpcs:ignore
	$base = flab_base_path();
	if ( ! preg_match( '#^' . preg_quote( $base, '#' ) . '/es(/|\?|$)#', $uri ) ) {
		return;
	}
	$GLOBALS['flab_lang'] = 'es';
	$rest = substr( $uri, strlen( $base ) + 3 );
	if ( '' === $rest || '?' === $rest[0] ) {
		$rest = '/' . $rest;
	}
	/* Spanish slug -> the page's real slug */
	$path = strtok( $rest, '?' );
	$q    = strpos( $rest, '?' ) !== false ? substr( $rest, strpos( $rest, '?' ) ) : '';
	$seg  = explode( '/', trim( $path, '/' ) );
	if ( $seg && '' !== $seg[0] ) {
		$map = array_flip( flab_es_slugs() );
		if ( isset( $map[ $seg[0] ] ) ) {
			$seg[0] = $map[ $seg[0] ];
			$path   = '/' . implode( '/', $seg ) . '/';
		}
	}
	$_SERVER['REQUEST_URI'] = $base . $path . $q;
	foreach ( array( 'PATH_INFO', 'ORIG_PATH_INFO' ) as $k ) {
		if ( ! empty( $_SERVER[ $k ] ) && 0 === strpos( (string) $_SERVER[ $k ], '/es' ) ) {
			$_SERVER[ $k ] = $path;
		}
	}
} )();

/* ---------- URL helpers ---------- */
function flab_url_en( $url ) {
	$base = flab_base_path();
	$p    = wp_parse_url( $url );
	if ( empty( $p['path'] ) ) {
		return $url;
	}
	$path = $p['path'];
	if ( preg_match( '#^' . preg_quote( $base, '#' ) . '/es(/|$)#', $path ) ) {
		$path = $base . substr( $path, strlen( $base ) + 3 );
		$path = '' === $path ? '/' : $path;
		$seg  = explode( '/', trim( substr( $path, strlen( $base ) ), '/' ) );
		$map  = array_flip( flab_es_slugs() );
		if ( $seg && isset( $map[ $seg[0] ] ) ) {
			$seg[0] = $map[ $seg[0] ];
			$path   = $base . '/' . implode( '/', $seg ) . '/';
		}
		if ( '/' !== substr( $path, -1 ) && false === strpos( basename( $path ), '.' ) ) {
			$path .= '/';
		}
	}
	return flab_url_build( $p, $path );
}
function flab_url_es( $url ) {
	$base = flab_base_path();
	$p    = wp_parse_url( $url );
	$path = isset( $p['path'] ) ? $p['path'] : $base . '/';
	if ( preg_match( '#^' . preg_quote( $base, '#' ) . '/es(/|$)#', $path ) ) {
		return $url;
	}
	$rest = substr( $path, strlen( $base ) );
	if ( preg_match( '#^/(wp-|xmlrpc|feed)#', $rest ) ) {
		return $url;
	}
	$seg = explode( '/', trim( $rest, '/' ) );
	$map = flab_es_slugs();
	if ( $seg && '' !== $seg[0] && isset( $map[ $seg[0] ] ) ) {
		$seg[0] = $map[ $seg[0] ];
		$rest   = '/' . implode( '/', $seg ) . '/';
	}
	return flab_url_build( $p, $base . '/es' . ( '' === $rest ? '/' : $rest ) );
}
function flab_url_build( $p, $path ) {
	$u = ( isset( $p['scheme'] ) ? $p['scheme'] . '://' : '' ) . ( isset( $p['host'] ) ? $p['host'] : '' ) . ( isset( $p['port'] ) ? ':' . $p['port'] : '' ) . $path;
	if ( isset( $p['query'] ) ) {
		$u .= '?' . $p['query'];
	}
	if ( isset( $p['fragment'] ) ) {
		$u .= '#' . $p['fragment'];
	}
	return $u;
}

/* home_url() follows the current language on the front end, so every link the plugin prints stays in Spanish. */
/* WP strips the home path from the request without a slash boundary, so "/es" would eat the start of
   slugs like "estrategia-…". The request is already rewritten to the real path, so parse it against the plain home. */
add_filter( 'do_parse_request', function ( $do ) {
	$GLOBALS['flab_parsing'] = 1;
	return $do;
}, 1 );
add_action( 'parse_request', function () {
	unset( $GLOBALS['flab_parsing'] );
}, 0 );

add_filter( 'home_url', function ( $url, $path ) {
	if ( ! flab_is_es() || ! empty( $GLOBALS['flab_no_es'] ) || ! empty( $GLOBALS['flab_parsing'] ) || ( is_admin() && ! wp_doing_ajax() ) ) {
		return $url;
	}
	if ( preg_match( '#^/?(wp-|xmlrpc|feed|\?)#', (string) $path ) ) {
		return $url;
	}
	return flab_url_es( $url );
}, 20, 2 );

/* Articles carry their own language, whatever page links to them. */
function flab_post_lang( $id ) {
	return 'es' === get_post_meta( $id, '_flab_lang', true ) ? 'es' : 'en';
}
add_filter( 'post_link', function ( $link, $post ) {
	$en = flab_url_en( $link );
	return 'es' === flab_post_lang( $post->ID ) ? flab_url_es( $en ) : $en;
}, 20, 2 );

add_filter( 'redirect_canonical', function ( $r ) {
	return flab_is_es() ? false : $r;
} );

add_filter( 'language_attributes', function ( $a ) {
	return flab_is_es() ? preg_replace( '/lang="[^"]*"/', 'lang="es"', $a ) : $a;
} );

/* A Spanish article asked for without /es/ (or the reverse) goes to its right address. */
add_action( 'template_redirect', function () {
	if ( ! is_singular( 'post' ) ) {
		return;
	}
	$id = get_queried_object_id();
	$l  = flab_post_lang( $id );
	if ( $l === flab_lang() ) {
		return;
	}
	$to = $id;
	$tr = (int) get_post_meta( $id, '_flab_tr', true );
	if ( flab_is_es() && 'en' === $l ) {
		$es = get_posts( array( 'post_type' => 'post', 'meta_key' => '_flab_tr', 'meta_value' => $id, 'numberposts' => 1, 'fields' => 'ids', 'post_status' => 'publish' ) );
		$to = $es ? $es[0] : $id;
	}
	wp_safe_redirect( get_permalink( $to ), 301 );
	exit;
}, 1 );

/* Lists only show articles in the current language. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( is_admin() || $q->is_singular() || $q->get( 'name' ) || $q->get( 'p' ) || $q->get( 'post__in' ) || in_array( $q->get( 'meta_key' ), array( '_flab_lang', '_flab_tr' ), true ) ) {
		return;
	}
	$pt = $q->get( 'post_type' );
	if ( ! ( 'post' === $pt || ( '' === $pt && ( $q->is_home() || $q->is_archive() || $q->is_search() ) ) ) ) {
		return;
	}
	$mq   = (array) $q->get( 'meta_query' );
	$mq[] = flab_is_es()
		? array( 'key' => '_flab_lang', 'value' => 'es' )
		: array( 'relation' => 'OR', array( 'key' => '_flab_lang', 'compare' => 'NOT EXISTS' ), array( 'key' => '_flab_lang', 'value' => 'es', 'compare' => '!=' ) );
	$q->set( 'meta_query', $mq );
} );

/* ---------- the other language's address for the current page ---------- */
function flab_alt_urls() {
	$base = flab_base_path();
	if ( is_singular( 'post' ) ) {
		$id = get_queried_object_id();
		if ( 'es' === flab_post_lang( $id ) ) {
			$en = (int) get_post_meta( $id, '_flab_tr', true );
			return array( 'en' => $en ? get_permalink( $en ) : '', 'es' => get_permalink( $id ) );
		}
		$es = get_posts( array( 'post_type' => 'post', 'meta_key' => '_flab_tr', 'meta_value' => $id, 'numberposts' => 1, 'fields' => 'ids', 'post_status' => 'publish' ) );
		return array( 'en' => get_permalink( $id ), 'es' => $es ? get_permalink( $es[0] ) : '' );
	}
	$GLOBALS['flab_no_es'] = 1;
	$root = untrailingslashit( home_url() );
	unset( $GLOBALS['flab_no_es'] );
	$host = wp_parse_url( $root );
	$req  = isset( $_SERVER['REQUEST_URI'] ) ? strtok( (string) $_SERVER['REQUEST_URI'], '?' ) : '/'; // phpcs:ignore
	$en   = flab_url_build( $host, $req );
	return array( 'en' => $en, 'es' => flab_url_es( $en ) );
}

add_action( 'wp_head', function () {
	if ( is_404() || is_search() ) {
		return;
	}
	$a = flab_alt_urls();
	if ( ! $a['en'] || ! $a['es'] ) {
		return;
	}
	echo '<link rel="alternate" hreflang="en" href="' . esc_url( $a['en'] ) . '">' . "\n";
	echo '<link rel="alternate" hreflang="es" href="' . esc_url( $a['es'] ) . '">' . "\n";
	echo '<link rel="alternate" hreflang="x-default" href="' . esc_url( $a['en'] ) . '">' . "\n";
}, 3 );

/* ---------- the Spanish dictionary ---------- */
function flab_es_dict() {
	static $d = null;
	if ( null === $d ) {
		$f = FLAB_DIR . 'includes/i18n/es.json';
		$d = file_exists( $f ) ? (array) json_decode( (string) file_get_contents( $f ), true ) : array();
	}
	return $d;
}
function flab_es_norm( $s ) {
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( $s, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) );
}
/* One string: exact match, then "Title | Brand" style suffixes, then the number patterns. */
function flab_es( $s ) {
	$d = flab_es_dict();
	$k = flab_es_norm( $s );
	if ( '' === $k ) {
		return null;
	}
	if ( isset( $d[ $k ] ) ) {
		return $d[ $k ];
	}
	if ( preg_match( '/^(.+?)(\s[|–\-]\s)(FrshLabs|Frshlabs|frshlabs)$/u', $k, $m ) && isset( $d[ $m[1] ] ) ) {
		return $d[ $m[1] ] . $m[2] . 'FrshLabs';
	}
	foreach ( flab_es_patterns() as $re => $to ) {
		if ( preg_match( $re, $k ) ) {
			$r = preg_replace_callback( $re, function ( $m ) use ( $to, $d ) {
				return preg_replace_callback( '/\$(\d)/', function ( $x ) use ( $m, $d ) {
					$v = isset( $m[ $x[1] ] ) ? $m[ $x[1] ] : '';
					if ( isset( $d[ $v ] ) ) {
						return $d[ $v ];
					}
					$u = ucfirst( $v );
					return ( $u !== $v && isset( $d[ $u ] ) ) ? mb_strtolower( $d[ $u ] ) : $v;
				}, $to );
			}, $k );
			return $r;
		}
	}
	return null;
}
function flab_es_patterns() {
	static $p = null;
	if ( null === $p ) {
		$f = FLAB_DIR . 'includes/i18n/es-patterns.json';
		$p = file_exists( $f ) ? (array) json_decode( (string) file_get_contents( $f ), true ) : array();
	}
	return $p;
}

/* Translate a whole HTML document (or fragment). */
function flab_es_html( $html ) {
	$GLOBALS['flab_es_keep'] = false;
	$out = preg_replace_callback( '#(<script\b[^>]*>)(.*?)(</script>)|(<style\b[^>]*>.*?</style>)|(<!--.*?-->)|(<[^>]+>)|([^<]+)#is', function ( $m ) {
		if ( ! empty( $m[1] ) ) {
			if ( false !== stripos( $m[1], 'ld+json' ) ) {
				$j = json_decode( $m[2], true );
				if ( is_array( $j ) ) {
					return $m[1] . wp_json_encode( flab_es_walk( $j ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . $m[3];
				}
			}
			return $m[1] . flab_es_js( $m[2] ) . $m[3];
		}
		if ( ! empty( $m[4] ) || ! empty( $m[5] ) ) {
			return $m[0];
		}
		if ( ! empty( $m[6] ) ) {
			/* Text inside an element marked lang="en" (the English link of the language switch) stays English. */
			$GLOBALS['flab_es_keep'] = (bool) preg_match( '#\slang="en"#', $m[6] );
			return flab_es_tag( $m[6] );
		}
		$t = $m[7];
		if ( '' === trim( $t ) || $GLOBALS['flab_es_keep'] ) {
			return $t;
		}
		$r = flab_es( $t );
		if ( null === $r ) {
			return $t;
		}
		preg_match( '/^\s*/u', $t, $a );
		preg_match( '/\s*$/u', $t, $b );
		return $a[0] . esc_html( $r ) . $b[0];
	}, $html );
	return null === $out ? $html : $out;
}
function flab_es_tag( $tag ) {
	if ( preg_match( '#^<meta\b#i', $tag ) ) {
		if ( preg_match( '#(?:property|name)="og:locale"#', $tag ) ) {
			return preg_replace( '#content="[^"]*"#', 'content="es_LA"', $tag );
		}
		if ( ! preg_match( '#(?:name|property)="(description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"#', $tag ) ) {
			return $tag;
		}
		return preg_replace_callback( '#(content=")([^"]*)(")#', 'flab_es_attr_cb', $tag );
	}
	$tag = preg_replace_callback( '#(\s(?:aria-label|placeholder|title|alt|data-l|data-label)=")([^"]*)(")#', 'flab_es_attr_cb', $tag );
	if ( preg_match( '#^<(?:input|button)\b#i', $tag ) && preg_match( '#type="(?:submit|button)"#', $tag ) ) {
		$tag = preg_replace_callback( '#(\svalue=")([^"]*)(")#', 'flab_es_attr_cb', $tag );
	}
	return $tag;
}
function flab_es_attr_cb( $m ) {
	$r = flab_es( $m[2] );
	return null === $r ? $m[0] : $m[1] . esc_attr( $r ) . $m[3];
}
function flab_es_walk( $v, $key = '' ) {
	if ( is_array( $v ) ) {
		foreach ( $v as $k => $x ) {
			if ( in_array( $k, array( '@type', '@id', '@context', 'url', 'item', 'image', 'logo', 'telephone', 'datePublished', 'dateModified', 'mainEntityOfPage', 'sameAs' ), true ) ) {
				continue;
			}
			$v[ $k ] = flab_es_walk( $x, $k );
		}
		if ( isset( $v['inLanguage'] ) ) {
			$v['inLanguage'] = 'es';
		}
		return $v;
	}
	if ( is_string( $v ) ) {
		if ( false !== strpos( $v, '<' ) ) {
			return flab_es_html( $v );
		}
		$r = flab_es( $v );
		return null === $r ? $v : $r;
	}
	return $v;
}
/* Inline scripts: only whole quoted strings that are in the dictionary. */
function flab_es_js( $js ) {
	if ( '' === trim( $js ) ) {
		return $js;
	}
	$d = flab_es_dict();
	return preg_replace_callback( "/'((?:[^'\\\\\\n]|\\\\.){2,300})'/", function ( $m ) use ( $d ) {
		$k = str_replace( "\\'", "'", $m[1] );
		return isset( $d[ $k ] ) ? "'" . str_replace( "'", "\\'", $d[ $k ] ) . "'" : $m[0];
	}, $js );
}

/* Spanish pages: translate the finished HTML. */
add_action( 'template_redirect', function () {
	if ( flab_is_es() && ! is_feed() && ! is_robots() ) {
		ob_start( 'flab_es_html' );
	}
}, 0 );

/* Spanish AJAX replies (audit results, form messages). */
add_action( 'admin_init', function () {
	if ( wp_doing_ajax() && flab_is_es() ) {
		ob_start( function ( $out ) {
			$j = json_decode( $out, true );
			return is_array( $j ) ? wp_json_encode( flab_es_walk( $j ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) : $out;
		} );
	}
}, 0 );

/* Emails sent from a Spanish page (audit reports, confirmations) go out in Spanish. Notices to the FrshLabs team stay as written. */
add_filter( 'wp_mail', function ( $a ) {
	if ( ! flab_is_es() || ! wp_doing_ajax() ) {
		return $a;
	}
	if ( 0 === strpos( (string) $a['subject'], 'New Lab Request' ) ) {
		return $a;
	}
	$s = flab_es( $a['subject'] );
	if ( null !== $s ) {
		$a['subject'] = $s;
	}
	$a['message'] = flab_es_html( $a['message'] );
	return $a;
} );

/* ---------- Spanish sitemap: /sitemap-es.xml, listed in robots.txt and in Rank Math's sitemap index ---------- */
function flab_es_sitemap_urls() {
	$urls = array( flab_url_es( home_url( '/' ) ) );
	foreach ( array_keys( flab_es_slugs() ) as $slug ) {
		$p = get_page_by_path( $slug );
		if ( $p && 'publish' === $p->post_status ) {
			$urls[] = flab_url_es( get_permalink( $p ) );
		}
	}
	$blog = (int) get_option( 'page_for_posts' );
	if ( $blog ) {
		$urls[] = flab_url_es( get_permalink( $blog ) );
	}
	$es = get_posts( array( 'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => -1, 'meta_key' => '_flab_lang', 'meta_value' => 'es', 'fields' => 'ids' ) );
	foreach ( $es as $id ) {
		$urls[] = get_permalink( $id );
	}
	foreach ( get_categories( array( 'hide_empty' => true, 'exclude' => array( (int) get_option( 'default_category' ) ) ) ) as $c ) {
		$urls[] = flab_url_es( get_category_link( $c ) );
	}
	return array_values( array_unique( $urls ) );
}
add_action( 'parse_request', function () {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? strtok( (string) $_SERVER['REQUEST_URI'], '?' ) : ''; // phpcs:ignore
	if ( flab_base_path() . '/sitemap-es.xml' !== $uri ) {
		return;
	}
	$GLOBALS['flab_no_es'] = 1;
	header( 'Content-Type: application/xml; charset=UTF-8' );
	echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
	foreach ( flab_es_sitemap_urls() as $u ) {
		echo '<url><loc>' . esc_url( $u ) . '</loc></url>' . "\n";
	}
	echo '</urlset>';
	exit;
}, 0 );
add_filter( 'robots_txt', function ( $out ) {
	$GLOBALS['flab_no_es'] = 1;
	$out .= "\nSitemap: " . home_url( '/sitemap-es.xml' ) . "\n";
	unset( $GLOBALS['flab_no_es'] );
	return $out;
} );
add_filter( 'rank_math/sitemap/index', function ( $xml ) {
	$GLOBALS['flab_no_es'] = 1;
	$xml .= '<sitemap><loc>' . esc_url( home_url( '/sitemap-es.xml' ) ) . '</loc></sitemap>';
	unset( $GLOBALS['flab_no_es'] );
	return $xml;
} );
