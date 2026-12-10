<?php
/**
 * Search setup for the nine service pages: focus keyword, SEO title and description
 * (written into Rank Math when it is active, printed directly when no SEO plugin is),
 * one cited source per page, and Service + FAQ + breadcrumb structured data.
 */
defined( 'ABSPATH' ) || exit;

function flab_service_seo( $slug = null ) {
	$d = array(
		'search-engine-optimization' => array(
			'kw'    => 'SEO services',
			'title' => 'SEO Services That Grow Organic Traffic in 2026',
			'desc'  => 'SEO services from FrshLabs: keyword research, technical audits, on-page fixes and link building that lift rankings, traffic and leads.',
			'line'  => 'Our SEO services follow %s, so every fix we make is one search engines already reward.',
			'src'   => array( 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', "Google's SEO Starter Guide" ),
		),
		'marketing' => array(
			'kw'    => 'digital marketing services',
			'title' => 'Digital Marketing Services That Drive Growth in 2026',
			'desc'  => 'Digital marketing services from FrshLabs: strategy, social media, influencer marketing, paid ads and analytics, run as one plan.',
			'line'  => 'Our digital marketing services keep every sponsored post and influencer deal within %s.',
			'src'   => array( 'https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers', "the FTC's disclosure rules for influencers" ),
		),
		'lead-generation' => array(
			'kw'    => 'lead generation services',
			'title' => 'Lead Generation Services for Calls and Forms (2026)',
			'desc'  => 'Lead generation services that turn searches and clicks into qualified calls and form fills: pay-per-call, PPC, SEM and SMS.',
			'line'  => 'Our lead generation services run SMS follow-up by %s, so every lead opts in.',
			'src'   => array( 'https://api.ctia.org/wp-content/uploads/2023/05/230523-CTIA-Messaging-Principles-and-Best-Practices-FINAL.pdf', 'the CTIA messaging best practices' ),
		),
		'web-design' => array(
			'kw'    => 'web design services',
			'title' => 'Web Design Services: Fast, Sharp Sites in 2026',
			'desc'  => 'Web design services from FrshLabs: UX/UI, development and CMS builds that load fast, rank in search and turn visitors into leads.',
			'line'  => 'Our web design services build every page to pass %s before launch.',
			'src'   => array( 'https://web.dev/articles/vitals', "Google's Core Web Vitals" ),
		),
		'brand-creation' => array(
			'kw'    => 'branding agency',
			'title' => 'Branding Agency for Strategy, Logo and Voice (2026)',
			'desc'  => 'FrshLabs is a branding agency for strategy, logos, type, color and voice that make your business memorable and easy to trust.',
			'line'  => 'As a branding agency we check every new name and mark against %s before you invest in it.',
			'src'   => array( 'https://www.uspto.gov/trademarks/basics', 'the USPTO trademark basics' ),
		),
		'app-development' => array(
			'kw'    => 'app development services',
			'title' => 'App Development Services for iOS, Android and Web',
			'desc'  => 'App development services for iOS, Android and web apps built with React Native that automate manual work and launch on both stores.',
			'line'  => 'Our app development services build to %s from day one, so launch is not a surprise.',
			'src'   => array( 'https://developer.apple.com/app-store/review/guidelines/', "Apple's App Review Guidelines" ),
		),
		'ecommerce' => array(
			'kw'    => 'ecommerce marketing agency',
			'title' => 'Ecommerce Marketing Agency for Online Stores (2026)',
			'desc'  => 'Ecommerce marketing agency for Shopify, Klaviyo, Google Shopping, Amazon, Walmart and TikTok Shop, built to lift conversion and sales.',
			'line'  => 'As an ecommerce marketing agency we keep your product feeds within %s so listings stay approved.',
			'src'   => array( 'https://support.google.com/merchants/answer/7052112', "Google Merchant Center's product data rules" ),
		),
		'advertising' => array(
			'kw'    => 'advertising agency',
			'title' => 'Advertising Agency for Google, Meta, TikTok and OOH',
			'desc'  => 'Advertising agency running Google Ads, Meta, TikTok, billboards, print and radio campaigns built to turn ad spend into revenue.',
			'line'  => 'As an advertising agency we tune every search campaign around %s to cut what you pay per click.',
			'src'   => array( 'https://support.google.com/google-ads/answer/2404197', "Google Ads Quality Score" ),
		),
		'videography' => array(
			'kw'    => 'video production services',
			'title' => 'Video Production Services for Brands in 2026',
			'desc'  => 'Video production services: brand films, product videos and social cuts, shot in 4K and edited for every channel in 2 to 4 weeks.',
			'line'  => 'Our video production services fly drones only with licensed pilots under %s.',
			'src'   => array( 'https://www.faa.gov/uas', "the FAA's drone rules" ),
		),
	);
	if ( null === $slug ) {
		return $d;
	}
	return isset( $d[ $slug ] ) ? $d[ $slug ] : null;
}

/* The agency itself, repeated on inner pages so every page's graph resolves on its own. */
function flab_org_node() {
	$home = home_url( '/' );
	$o    = array(
		'@type'        => 'ProfessionalService',
		'@id'          => $home . '#organization',
		'name'         => 'FrshLabs',
		'url'          => $home,
		'telephone'    => flab_tel(),
		'contactPoint' => array( '@type' => 'ContactPoint', 'telephone' => flab_tel(), 'contactType' => 'sales', 'availableLanguage' => array( 'English', 'Spanish' ) ),
	);
	$logo = get_site_icon_url( 512 );
	if ( $logo ) {
		$o['logo'] = $logo;
	}
	return $o;
}

function flab_faq_node( $url, $faqs ) {
	$q    = array();
	$seen = array();
	foreach ( $faqs as $f ) {
		$k = strtolower( trim( wp_strip_all_tags( $f[0] ) ) );
		if ( isset( $seen[ $k ] ) ) {
			continue;
		}
		$seen[ $k ] = 1;
		$q[]        = array( '@type' => 'Question', 'name' => wp_strip_all_tags( $f[0] ), 'acceptedAnswer' => array( '@type' => 'Answer', 'text' => trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( $f[1] ) ) ) ) );
	}
	return array( '@type' => 'FAQPage', '@id' => $url . '#faq', 'mainEntity' => $q );
}

/* The cited-source line under each service overview. */
function flab_service_source_line( $slug ) {
	$s = flab_service_seo( $slug );
	if ( ! $s ) {
		return '';
	}
	$a = '<a href="' . esc_url( $s['src'][0] ) . '" target="_blank" rel="noopener">' . esc_html( $s['src'][1] ) . '</a>';
	return ' ' . sprintf( esc_html( $s['line'] ), $a );
}

function flab_current_service_slug() {
	if ( ! is_page() ) {
		return '';
	}
	$slug = get_post_field( 'post_name', get_queried_object_id() );
	return flab_service_seo( $slug ) ? $slug : '';
}

/* Write the keyword, title and description into Rank Math once, without overwriting edits. */
function flab_service_seo_apply() {
	$n = 0;
	foreach ( flab_service_seo() as $slug => $s ) {
		$p = get_page_by_path( $slug );
		if ( ! $p ) {
			continue;
		}
		foreach ( array( 'rank_math_focus_keyword' => $s['kw'], 'rank_math_title' => $s['title'] . ' %sep% FrshLabs', 'rank_math_description' => $s['desc'] ) as $k => $v ) {
			if ( '' === (string) get_post_meta( $p->ID, $k, true ) ) {
				update_post_meta( $p->ID, $k, $v );
				$n++;
			}
		}
	}
	return $n;
}
add_action( 'admin_init', function () {
	if ( get_option( 'flab_service_seo_v' ) === '1' || ! current_user_can( 'manage_options' ) ) {
		return;
	}
	flab_service_seo_apply();
	update_option( 'flab_service_seo_v', '1', false );
} );

/* No SEO plugin: print the title, description, canonical and social tags ourselves. */
add_filter( 'pre_get_document_title', function ( $t ) {
	$slug = flab_current_service_slug();
	if ( ! $slug || flab_seo_plugin_active() ) {
		return $t;
	}
	return flab_service_seo( $slug )['title'] . ' | FrshLabs';
}, 20 );

add_action( 'wp_head', function () {
	$slug = flab_current_service_slug();
	if ( ! $slug ) {
		return;
	}
	$s   = flab_service_seo( $slug );
	$url = get_permalink( get_queried_object_id() );
	if ( ! flab_seo_plugin_active() ) {
		$t   = $s['title'] . ' | FrshLabs';
		$img = flab_seo_meta()['image'];
		echo '<meta name="description" content="' . esc_attr( $s['desc'] ) . '">' . "\n";
		echo '<meta name="robots" content="index, follow, max-image-preview:large">' . "\n";
		echo '<meta property="og:type" content="website"><meta property="og:site_name" content="FrshLabs"><meta property="og:locale" content="en_US">' . "\n";
		echo '<meta property="og:title" content="' . esc_attr( $t ) . '"><meta property="og:description" content="' . esc_attr( $s['desc'] ) . '"><meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
		echo '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' . esc_attr( $t ) . '"><meta name="twitter:description" content="' . esc_attr( $s['desc'] ) . '">' . "\n";
		if ( $img ) {
			echo '<meta property="og:image" content="' . esc_url( $img ) . '"><meta name="twitter:image" content="' . esc_url( $img ) . '">' . "\n";
		}
	}
	$home = home_url( '/' );
	$page = flab_current_service();
	$name = $page ? $page['title'] : get_the_title();
	$ld   = array(
		'@context' => 'https://schema.org',
		'@graph'   => array(
			array(
				'@type'       => 'Service',
				'@id'         => $url . '#service',
				'name'        => $name,
				'serviceType' => $s['kw'],
				'description' => $s['desc'],
				'url'         => $url,
				'provider'    => array( '@id' => $home . '#organization' ),
				'areaServed'  => 'US',
			),
			flab_org_node(),
		),
	);
	if ( ! flab_rm_breadcrumbs_on() ) {
		$ld['@graph'][] = array(
			'@type'           => 'BreadcrumbList',
			'@id'             => $url . '#breadcrumb',
			'itemListElement' => array(
				array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $home ),
				array( '@type' => 'ListItem', 'position' => 2, 'name' => $name, 'item' => $url ),
			),
		);
	}
	if ( $page && ! empty( $page['subs'] ) ) {
		$items = array();
		foreach ( $page['subs'] as $sub ) {
			$items[] = array( '@type' => 'Offer', 'itemOffered' => array( '@type' => 'Service', 'name' => wp_strip_all_tags( $sub[0] ), 'description' => wp_trim_words( wp_strip_all_tags( $sub[1] ), 40, '' ) ) );
		}
		$ld['@graph'][0]['hasOfferCatalog'] = array( '@type' => 'OfferCatalog', 'name' => $name . ' services', 'itemListElement' => $items );
	}
	$faqs = ( $page && ! empty( $page['faqs'] ) ) ? $page['faqs'] : array();
	if ( $faqs ) {
		$ld['@graph'][] = flab_faq_node( $url, $faqs );
	}
	echo '<script type="application/ld+json">' . wp_json_encode( $ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
}, 21 );

/* Rank Math prints its own breadcrumb trail when its breadcrumbs are on: then we skip ours. */
function flab_rm_breadcrumbs_on() {
	return class_exists( '\RankMath\Helper' ) && method_exists( '\RankMath\Helper', 'get_settings' ) && \RankMath\Helper::get_settings( 'general.breadcrumbs' );
}

/* The FAQ questions written into a post: the H3s under its "FAQs" H2. */
function flab_post_faqs( $html ) {
	$out = array();
	if ( ! preg_match( '#<h2[^>]*>\s*(?:FAQs?|Frequently asked questions|Preguntas frecuentes)\s*</h2>(.*?)(?=<h2|$)#is', $html, $m ) ) {
		return $out;
	}
	preg_match_all( '#<h3[^>]*>(.*?)</h3>(.*?)(?=<h3|$)#is', $m[1], $qs, PREG_SET_ORDER );
	foreach ( $qs as $q ) {
		$a = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( $q[2] ) ) );
		if ( $a ) {
			$out[] = array( trim( wp_strip_all_tags( $q[1] ) ), $a );
		}
	}
	return $out;
}

add_action( 'wp_head', function () {
	if ( ! is_singular( 'post' ) ) {
		return;
	}
	$id   = get_queried_object_id();
	$url  = get_permalink( $id );
	$home = home_url( '/' );
	$t    = get_the_title( $id );
	$desc = has_excerpt( $id ) ? get_the_excerpt( $id ) : wp_trim_words( wp_strip_all_tags( get_post_field( 'post_content', $id ) ), 28, '' );
	if ( ! flab_seo_plugin_active() ) {
		echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
		echo '<meta property="og:type" content="article"><meta property="og:site_name" content="FrshLabs"><meta property="og:title" content="' . esc_attr( $t ) . '"><meta property="og:description" content="' . esc_attr( $desc ) . '"><meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
		echo '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' . esc_attr( $t ) . '"><meta name="twitter:description" content="' . esc_attr( $desc ) . '">' . "\n";
	}
	$graph = array();
	if ( ! flab_seo_plugin_active() ) {
		$graph[] = array(
			'@type'            => 'BlogPosting',
			'@id'              => $url . '#article',
			'headline'         => $t,
			'description'      => $desc,
			'url'              => $url,
			'datePublished'    => get_the_date( 'c', $id ),
			'dateModified'     => get_the_modified_date( 'c', $id ),
			'author'           => array( '@type' => 'Organization', 'name' => 'FrshLabs', 'url' => $home ),
			'publisher'        => array( '@type' => 'Organization', '@id' => $home . '#organization', 'name' => 'FrshLabs' ),
			'mainEntityOfPage' => $url,
			'inLanguage'       => 'en-US',
		);
	}
	if ( ! flab_rm_breadcrumbs_on() ) {
		$items = array( array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $home ) );
		$blog  = get_option( 'page_for_posts' ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/blog/' );
		$items[] = array( '@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => $blog );
		$cats    = get_the_category( $id );
		if ( $cats ) {
			$items[] = array( '@type' => 'ListItem', 'position' => 3, 'name' => $cats[0]->name, 'item' => get_category_link( $cats[0] ) );
		}
		$items[] = array( '@type' => 'ListItem', 'position' => count( $items ) + 1, 'name' => $t, 'item' => $url );
		$graph[] = array( '@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => $items );
	}
	/* the article's own questions only: the shared lab-notes FAQ is marked up once, on the blog page (Google's rule for repeated FAQs) */
	$faqs = flab_post_faqs( get_post_field( 'post_content', $id ) );
	if ( $faqs ) {
		$graph[] = flab_faq_node( $url, $faqs );
	}
	if ( ! flab_seo_plugin_active() ) {
		$graph[] = flab_org_node();
	}
	if ( $graph ) {
		echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
	}
}, 21 );

/* Blog index and category archives without an SEO plugin: description and canonical. */
add_action( 'wp_head', function () {
	if ( flab_seo_plugin_active() || ! ( is_home() || is_category() ) ) {
		return;
	}
	$paged = max( 1, (int) get_query_var( 'paged' ) );
	if ( is_category() ) {
		$c    = get_queried_object();
		$url  = get_category_link( $c );
		$desc = $c->description ? wp_strip_all_tags( $c->description ) : 'Guides from FrshLabs on ' . strtolower( $c->name ) . ': how it works, what it costs and how to get results.';
	} else {
		$url  = get_option( 'page_for_posts' ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/blog/' );
		$desc = 'Digital marketing guides from FrshLabs on SEO, ads, lead generation, web design, branding, ecommerce, apps and video.';
	}
	if ( $paged > 1 ) {
		$url = trailingslashit( $url ) . 'page/' . $paged . '/';
	}
	echo '<link rel="canonical" href="' . esc_url( $url ) . '">' . "\n";
	echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
}, 2 );

/* No SEO plugin: brand the title suffix as "FrshLabs" and give the blog a real title. */
add_filter( 'document_title_parts', function ( $p ) {
	if ( flab_seo_plugin_active() ) {
		return $p;
	}
	if ( isset( $p['site'] ) ) {
		$p['site'] = 'FrshLabs';
	}
	if ( is_home() && ! is_front_page() && isset( $p['title'] ) ) {
		$p['title'] = 'Digital Marketing Blog';
	}
	if ( is_singular( 'post' ) ) {
		unset( $p['site'] );
	}
	return $p;
} );
add_filter( 'document_title_separator', function ( $s ) {
	return flab_seo_plugin_active() ? $s : '|';
} );

/* Blog index and category archives: the collection, the notes listed on it, the trail and the FAQ section. */
add_action( 'wp_head', function () {
	if ( ! ( is_home() || is_category() ) || is_front_page() ) {
		return;
	}
	global $wp_query;
	$home  = home_url( '/' );
	$blog  = get_option( 'page_for_posts' ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/blog/' );
	$cat   = is_category() ? get_queried_object() : null;
	$url   = $cat ? get_category_link( $cat ) : $blog;
	$name  = $cat ? $cat->name . ' insights' : 'Digital Marketing Insights';
	$list  = array();
	$i     = 0;
	foreach ( (array) $wp_query->posts as $p ) {
		$list[] = array( '@type' => 'ListItem', 'position' => ++$i, 'url' => get_permalink( $p ), 'name' => get_the_title( $p ) );
	}
	$graph = array(
		array(
			'@type'      => 'CollectionPage',
			'@id'        => $url . '#webpage',
			'url'        => $url,
			'name'       => $name,
			'isPartOf'   => array( '@id' => $home . '#website' ),
			'about'      => array( '@id' => $home . '#organization' ),
			'mainEntity' => array( '@type' => 'ItemList', 'itemListElement' => $list ),
			'inLanguage' => 'en-US',
		),
		flab_org_node(),
	);
	if ( ! flab_rm_breadcrumbs_on() ) {
		$crumb = array( array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $home ), array( '@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => $blog ) );
		if ( $cat ) {
			$crumb[] = array( '@type' => 'ListItem', 'position' => 3, 'name' => $cat->name, 'item' => $url );
		}
		$graph[] = array( '@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => $crumb );
	}
	if ( ! $cat && function_exists( 'flab_blog_faqs' ) && max( 1, (int) get_query_var( 'paged' ) ) === 1 ) {
		$graph[] = flab_faq_node( $url, flab_blog_faqs() );
	}
	echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
}, 21 );
