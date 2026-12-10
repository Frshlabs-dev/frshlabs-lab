<?php
/**
 * Small animated specimens for the sub-services index (SVG + SMIL, no script needed).
 * Each sub-service is matched to a visual by keywords in its name.
 */
defined( 'ABSPATH' ) || exit;

function flab_vis_type( $name ) {
	static $used = array();
	static $by   = array();
	if ( isset( $by[ $name ] ) ) {
		return $by[ $name ];
	}
	$t   = flab_vis_type_raw( $name );
	if ( isset( $used[ $t ] ) && false !== flab_vis_picked( $name ) ) {
		$used[ $t ]   = 1;
		$by[ $name ] = $t;
		return $t;
	}
	$fam = array(
		'brand'  => array( 'brand', 'type', 'card', 'poster', 'guide', 'people', 'layout' ),
		'code'   => array( 'code', 'appscreen', 'devices', 'tap', 'links', 'cms', 'chart' ),
		'funnel' => array( 'funnel', 'people', 'chart', 'links', 'ads', 'mail', 'tap' ),
		'ads'    => array( 'ads', 'chart', 'people', 'funnel', 'tap' ),
		'mail'   => array( 'mail', 'funnel', 'people', 'chart' ),
		'search' => array( 'search', 'chart', 'tree', 'console', 'people' ),
		'cart'   => array( 'cart', 'store', 'layout', 'chart', 'stock', 'links' ),
		'chart'  => array( 'chart', 'console', 'people', 'speed' ),
		'pin'    => array( 'pin', 'links', 'search', 'console' ),
		'tap'    => array( 'tap', 'appscreen', 'layout', 'devices' ),
		'devices'=> array( 'devices', 'appscreen', 'layout', 'tap' ),
		'links'  => array( 'links', 'tree', 'chart', 'console' ),
	);
	if ( isset( $used[ $t ] ) ) {
		$try = array_merge( isset( $fam[ $t ] ) ? $fam[ $t ] : array(), array( 'chart', 'people', 'tree', 'layout', 'console', 'links', 'tap', 'cms', 'speed', 'appscreen', 'type', 'guide', 'poster', 'card' ) );
		foreach ( $try as $c ) {
			if ( ! isset( $used[ $c ] ) ) {
				$t = $c;
				break;
			}
		}
	}
	$used[ $t ]   = 1;
	$by[ $name ] = $t;
	return $t;
}

function flab_vis_picks() {
	return array(
		'keyword research' => 'search', 'local search engine optimization' => 'pin', 'on / off page search engine optimization' => 'tree', 'back linking' => 'links',
		'google analytics' => 'chart', 'google search console' => 'console', 'google business profile' => 'store', 'citations' => 'card', 'website performance' => 'speed',
		'seo - search engine optimization' => 'search', 'ppc - pay per click' => 'ads', 'social media ads' => 'appscreen', 'lead nurturing' => 'funnel',
		'campaign management' => 'console', 'content creation' => 'cms', 'local seo' => 'pin', 'retargeting' => 'people',
		'paid ads' => 'ads', 'email marketing' => 'mail', 'sms marketing' => 'appscreen', 'call tracking' => 'call', 'remarketing' => 'people', 'crm' => 'console', 'landing pages' => 'layout',
		'web design & functionality' => 'layout', 'user centric web design' => 'people', 'responsive web design' => 'devices', 'web design & seo' => 'search',
		'ui/ux' => 'tap', 'responsive' => 'appscreen', 'api' => 'links', 'architecture' => 'tree', 'cms' => 'cms',
		'brand creation & identity design' => 'brand', 'market research' => 'chart', 'consumer research' => 'people', 'logo & branding' => 'type',
		'brand creation guidelines' => 'guide', 'stationery design' => 'card', 'marketing collateral' => 'layout', 'digital assets' => 'devices', 'graphic & print design' => 'poster',
		'ios app development' => 'appscreen', 'hybrid application development' => 'devices', 'android app development' => 'tap', 'app ui/ux' => 'layout',
		'react native' => 'code', 'java' => 'terminal', 'swift' => 'speed', 'features' => 'tree',
		'ecommerce web design' => 'layout', 'ecommerce integrated merchant systems' => 'links', 'mobile responsive ecommerce site' => 'devices', 'data driven merchant solutions' => 'chart',
		'shopify' => 'store', 'woocommerce' => 'cart', 'product catalog' => 'cms', 'inventory management' => 'stock', 'order management' => 'orders',
		'google ads' => 'search', 'meta ads' => 'people', 'tiktok ads' => 'tap', 'youtube and connected tv' => 'play', 'billboards' => 'billboard',
		'out-of-home and transit' => 'pin', 'print ads' => 'poster', 'radio and podcast ads' => 'mic', 'retargeting campaigns' => 'funnel',
		'brand films' => 'reel', 'product videos' => 'camera', 'social video' => 'appscreen', 'commercials' => 'play', 'testimonial videos' => 'people',
		'event coverage' => 'pin', 'aerial and drone' => 'drone', 'motion graphics' => 'layout', 'editing and color' => 'timeline',
	);
}

function flab_vis_picked( $name ) {
	return in_array( strtolower( $name ), array_keys( flab_vis_picks() ), true ) ? true : false;
}

function flab_vis_type_raw( $name ) {
	$n   = strtolower( $name );
	/* hand-matched visuals for every sub-service on the live site */
	$pick = flab_vis_picks();

	if ( isset( $pick[ $n ] ) ) {
		return $pick[ $n ];
	}
	unset( $unused_marker );
	/* most specific first */
	$map = array(
		array( 'stock', array( 'inventory' ) ),
		array( 'store', array( 'woocommerce' ) ),
		array( 'devices', array( 'responsive', 'mobile' ) ),
		array( 'chart', array( 'data driven', 'analytics', 'campaign' ) ),
		array( 'links', array( 'integrated', 'citation', 'backlink', 'back link', 'api' ) ),
		array( 'speed', array( 'performance', 'speed' ) ),
		array( 'console', array( 'search console' ) ),
		array( 'pin', array( 'local', 'business profile' ) ),
		array( 'tree', array( 'architecture', 'on / off' ) ),
		array( 'tap', array( 'ui/ux', 'user centric', 'features' ) ),
		array( 'cms', array( 'cms', 'content', 'catalog' ) ),
		array( 'funnel', array( 'nurtur', 'landing', 'retarget', 'remarket', 'crm' ) ),
		array( 'mail', array( 'email', 'sms' ) ),
		array( 'call', array( 'call' ) ),
		array( 'ads', array( 'ppc', 'pay per click', 'ads', 'paid' ) ),
		array( 'cart', array( 'order', 'shopify', 'ecommerce', 'merchant' ) ),
		array( 'search', array( 'keyword', 'seo', 'search' ) ),
		array( 'people', array( 'research' ) ),
		array( 'code', array( 'react', 'java', 'swift', 'ios', 'android', 'hybrid' ) ),
		array( 'brand', array( 'brand', 'logo', 'guideline', 'stationery', 'collateral', 'asset', 'graphic', 'print', 'identity' ) ),
		array( 'layout', array( 'web design', 'functionality' ) ),
	);
	foreach ( $map as $m ) {
		foreach ( $m[1] as $k ) {
			if ( false !== strpos( $n, $k ) ) {
				return $m[0];
			}
		}
	}
	return 'layout';
}
/* unused */ function flab_vis_unused_map( $n ) {
	$map = array();
	foreach ( $map as $t => $keys ) {
		foreach ( $keys as $k ) {
			if ( false !== strpos( $n, $k ) ) {
				return $t;
			}
		}
	}
	return 'layout';
}

function flab_vis( $type ) {
	$R = '#FF0000';
	$W = '#ffffff';
	$a = function ( $attr, $vals, $dur = '3s', $begin = '0s' ) {
		return '<animate attributeName="' . $attr . '" values="' . $vals . '" dur="' . $dur . '" begin="' . $begin . '" repeatCount="indefinite"/>';
	};
	$s = '';
	switch ( $type ) {
		case 'search':
			$s = '<rect x="40" y="40" width="240" height="34" rx="17" fill="none" stroke="' . $W . '" stroke-opacity=".5"/><text x="60" y="62" fill="' . $W . '" font-size="12" font-family="IBM Plex Mono">best agency near me<tspan fill="' . $R . '">|</tspan></text>'
				. '<g>' . '<rect x="40" y="92" width="150" height="8" fill="' . $W . '" opacity=".35"/><rect x="40" y="110" width="200" height="5" fill="' . $W . '" opacity=".15"/><rect x="40" y="132" width="130" height="8" fill="' . $W . '" opacity=".35"/><rect x="40" y="150" width="190" height="5" fill="' . $W . '" opacity=".15"/></g>'
				. '<circle cx="230" cy="130" r="22" fill="none" stroke="' . $R . '" stroke-width="3">' . $a( 'cx', '230;120;230', '4s' ) . $a( 'cy', '130;100;130', '4s' ) . '</circle><line x1="246" y1="146" x2="266" y2="166" stroke="' . $R . '" stroke-width="4" stroke-linecap="round">' . $a( 'x1', '246;136;246', '4s' ) . $a( 'y1', '146;116;146', '4s' ) . $a( 'x2', '266;156;266', '4s' ) . $a( 'y2', '166;136;166', '4s' ) . '</line>';
			break;
		case 'pin':
			$s = '<g stroke="' . $W . '" stroke-opacity=".2" fill="none"><path d="M0 60 H320 M0 120 H320 M80 0 V200 M200 0 V200"/><path d="M0 170 Q120 140 180 80 T320 30" stroke-opacity=".35"/></g>';
			foreach ( array( array( 90, 70, '0s' ), array( 210, 120, '.6s' ), array( 150, 150, '1.2s' ) ) as $p ) {
				$s .= '<g><circle cx="' . $p[0] . '" cy="' . $p[1] . '" r="5" fill="none" stroke="' . $R . '">' . $a( 'r', '5;26', '2s', $p[2] ) . $a( 'opacity', '1;0', '2s', $p[2] ) . '</circle><path d="M' . $p[0] . ' ' . $p[1] . ' l-9 -14 a11 11 0 1 1 18 0 z" fill="' . $R . '"/><circle cx="' . $p[0] . '" cy="' . ( $p[1] - 20 ) . '" r="4" fill="#0A0C00"/></g>';
			}
			$s .= '<path d="M90 70 L150 150 L210 120" fill="none" stroke="' . $W . '" stroke-dasharray="4 5">' . $a( 'stroke-dashoffset', '0;-36', '1.5s' ) . '</path>';
			break;
		case 'links':
			$n = array( array( 160, 100 ), array( 60, 50 ), array( 260, 50 ), array( 60, 160 ), array( 260, 160 ), array( 160, 30 ) );
			foreach ( array_slice( $n, 1 ) as $i => $p ) {
				$s .= '<line x1="' . $p[0] . '" y1="' . $p[1] . '" x2="160" y2="100" stroke="' . $W . '" stroke-opacity=".3"/><circle r="3.5" fill="' . $R . '"><animateMotion dur="1.8s" begin="' . ( $i * 0.35 ) . 's" repeatCount="indefinite" path="M' . $p[0] . ' ' . $p[1] . ' L160 100"/></circle><circle cx="' . $p[0] . '" cy="' . $p[1] . '" r="9" fill="none" stroke="' . $W . '"/>';
			}
			$s .= '<circle cx="160" cy="100" r="18" fill="' . $R . '">' . $a( 'r', '18;21;18', '1.8s' ) . '</circle>';
			break;
		case 'chart':
			$s = '<g stroke="' . $W . '" stroke-opacity=".12"><path d="M30 50 H300 M30 100 H300 M30 150 H300"/></g><path d="M30 160 L80 140 L120 148 L170 104 L210 112 L250 70 L300 44" fill="none" stroke="' . $R . '" stroke-width="3" stroke-dasharray="400">' . $a( 'stroke-dashoffset', '400;0;0', '3.5s' ) . '</path><circle cx="300" cy="44" r="5" fill="' . $R . '">' . $a( 'opacity', '0;0;1', '3.5s' ) . '</circle><text x="30" y="34" fill="' . $W . '" font-size="11" font-family="IBM Plex Mono" opacity=".6">VISITORS +212%</text>';
			foreach ( array( 60, 100, 140, 180, 220, 260 ) as $i => $x ) {
				$h = array( 20, 34, 28, 52, 46, 70 )[ $i ];
				$s .= '<rect x="' . ( $x - 6 ) . '" y="' . ( 180 - $h ) . '" width="12" height="' . $h . '" fill="' . $W . '" opacity=".12"/>';
			}
			break;
		case 'console':
			$rows = array( 'Indexed pages', 'Core web vitals', 'Mobile usability', 'Sitemap' );
			foreach ( $rows as $i => $r ) {
				$y  = 46 + $i * 34;
				$b  = ( $i * 0.5 ) . 's';
				$s .= '<text x="40" y="' . $y . '" fill="' . $W . '" font-size="12" font-family="IBM Plex Mono" opacity=".75">' . $r . '</text><rect x="200" y="' . ( $y - 12 ) . '" width="80" height="16" rx="8" fill="' . $R . '" opacity="0">' . $a( 'opacity', '0;0;1;1', '3s', $b ) . '</rect><text x="214" y="' . $y . '" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity="0">PASSED' . $a( 'opacity', '0;0;1;1', '3s', $b ) . '</text>';
			}
			break;
		case 'speed':
			$s = '<path d="M70 150 A90 90 0 0 1 250 150" fill="none" stroke="' . $W . '" stroke-opacity=".2" stroke-width="12"/><path d="M70 150 A90 90 0 0 1 250 150" fill="none" stroke="' . $R . '" stroke-width="12" stroke-dasharray="283">' . $a( 'stroke-dashoffset', '283;20;20', '3s' ) . '</path>'
				. '<line x1="160" y1="150" x2="90" y2="150" stroke="' . $W . '" stroke-width="3"><animateTransform attributeName="transform" type="rotate" values="0 160 150;165 160 150;165 160 150" dur="3s" repeatCount="indefinite"/></line><circle cx="160" cy="150" r="7" fill="' . $W . '"/><text x="132" y="186" fill="' . $W . '" font-size="13" font-family="IBM Plex Mono">1.2s</text>';
			break;
		case 'tap':
			$s = '<rect x="90" y="78" width="140" height="44" rx="22" fill="none" stroke="' . $W . '"/><text x="124" y="105" fill="' . $W . '" font-size="13" font-family="IBM Plex Mono">Book now</text><circle cx="190" cy="100" r="0" fill="none" stroke="' . $R . '" stroke-width="2">' . $a( 'r', '0;0;30', '2.4s' ) . $a( 'opacity', '1;1;0', '2.4s' ) . '</circle>'
				. '<path d="M0 0 l0 24 l6 -6 l5 11 l5 -2 l-5 -11 l9 0 z" fill="' . $R . '"><animateTransform attributeName="transform" type="translate" values="250 160;190 100;190 100;250 160" keyTimes="0;.4;.7;1" dur="2.4s" repeatCount="indefinite"/></path>';
			break;
		case 'devices':
			$s = '<rect x="40" y="40" width="160" height="110" rx="6" fill="none" stroke="' . $W . '"><animate attributeName="width" values="160;100;160" dur="4s" repeatCount="indefinite"/></rect><rect x="50" y="56" width="70" height="30" fill="' . $R . '"><animate attributeName="width" values="70;40;70" dur="4s" repeatCount="indefinite"/></rect>'
				. '<rect x="220" y="60" width="56" height="100" rx="10" fill="none" stroke="' . $W . '"/><rect x="228" y="76" width="40" height="20" fill="' . $R . '"/><rect x="228" y="102" width="40" height="5" fill="' . $W . '" opacity=".3"/><rect x="228" y="112" width="30" height="5" fill="' . $W . '" opacity=".3"/>';
			break;
		case 'cms':
			$s = '<rect x="40" y="30" width="240" height="140" rx="6" fill="none" stroke="' . $W . '" stroke-opacity=".4"/><rect x="40" y="30" width="60" height="140" fill="' . $W . '" opacity=".06"/><rect x="52" y="50" width="36" height="5" fill="' . $W . '" opacity=".4"/><rect x="52" y="64" width="30" height="5" fill="' . $R . '"/><rect x="52" y="78" width="36" height="5" fill="' . $W . '" opacity=".4"/>'
				. '<rect x="116" y="50" width="120" height="10" fill="' . $W . '"/><rect x="116" y="74" width="140" height="5" fill="' . $W . '" opacity=".3"/><rect x="116" y="86" width="0" height="5" fill="' . $R . '">' . $a( 'width', '0;130;130', '3s' ) . '</rect><rect x="228" y="140" width="40" height="18" rx="9" fill="' . $R . '"/><text x="236" y="153" fill="' . $W . '" font-size="9" font-family="IBM Plex Mono">SAVE</text>';
			break;
		case 'funnel':
			$s = '<path d="M70 40 H250 L190 110 V160 H130 V110 Z" fill="none" stroke="' . $W . '" stroke-opacity=".5"/>';
			foreach ( array( 0, 0.4, 0.8, 1.2, 1.6 ) as $i => $b ) {
				$x  = 100 + $i * 30;
				$s .= '<circle r="5" fill="' . ( 2 === $i ? $R : $W ) . '"><animateMotion dur="2s" begin="' . $b . 's" repeatCount="indefinite" path="M' . $x . ' 20 L160 120 L160 185"/></circle>';
			}
			$s .= '<text x="200" y="180" fill="' . $R . '" font-size="11" font-family="IBM Plex Mono">+ QUALIFIED</text>';
			break;
		case 'ads':
			$s = '<rect x="50" y="50" width="150" height="100" rx="4" fill="none" stroke="' . $W . '" stroke-dasharray="5 5"/><text x="62" y="70" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">AD · 300×250</text><rect x="62" y="84" width="90" height="10" fill="' . $W . '" opacity=".5"/><rect x="62" y="120" width="60" height="18" rx="9" fill="' . $R . '"/>'
				. '<circle cx="240" cy="80" r="30" fill="' . $R . '">' . $a( 'r', '26;34;26', '1.6s' ) . '</circle><circle cx="240" cy="80" r="44" fill="none" stroke="' . $R . '" stroke-opacity=".4">' . $a( 'r', '34;60', '1.6s' ) . $a( 'opacity', '1;0', '1.6s' ) . '</circle><text x="210" y="150" fill="' . $W . '" font-size="11" font-family="IBM Plex Mono">CTR 6.4%</text>';
			break;
		case 'mail':
			$s = '<rect x="60" y="60" width="130" height="86" rx="6" fill="none" stroke="' . $W . '"/><path d="M60 64 L125 112 L190 64" fill="none" stroke="' . $W . '"/><rect x="210" y="70" width="70" height="100" rx="12" fill="none" stroke="' . $W . '" stroke-opacity=".6"/>'
				. '<rect x="220" y="90" width="50" height="22" rx="8" fill="' . $R . '">' . $a( 'opacity', '0;1;1;0', '3s' ) . '</rect><text x="228" y="105" fill="' . $W . '" font-size="9" font-family="IBM Plex Mono">20% OFF' . $a( 'opacity', '0;1;1;0', '3s' ) . '</text><circle cx="190" cy="62" r="9" fill="' . $R . '">' . $a( 'r', '6;10;6', '1.5s' ) . '</circle>';
			break;
		case 'call':
			$s = '<rect x="120" y="30" width="80" height="140" rx="14" fill="none" stroke="' . $W . '"/><circle cx="160" cy="90" r="18" fill="' . $R . '"/><path d="M152 84 q2 -6 6 -2 l-2 4 q4 6 8 8 l4 -2 q4 4 -2 6 q-12 -2 -14 -14z" fill="' . $W . '"/>'
				. '<circle cx="160" cy="90" r="18" fill="none" stroke="' . $R . '">' . $a( 'r', '18;46', '1.4s' ) . $a( 'opacity', '1;0', '1.4s' ) . '</circle><text x="136" y="140" fill="' . $W . '" font-size="12" font-family="IBM Plex Mono">02:47</text><text x="210" y="60" fill="' . $R . '" font-size="10" font-family="IBM Plex Mono">SOURCE: GOOGLE ADS</text>';
			break;
		case 'cart':
			$s = '<path d="M70 60 H96 L120 140 H230 L250 80 H106" fill="none" stroke="' . $W . '" stroke-width="2"/><circle cx="132" cy="158" r="8" fill="none" stroke="' . $W . '"/><circle cx="216" cy="158" r="8" fill="none" stroke="' . $W . '"/>';
			foreach ( array( 0, 0.7, 1.4 ) as $i => $b ) {
				$s .= '<rect width="22" height="22" rx="3" fill="' . ( 1 === $i ? $R : $W ) . '"><animateMotion dur="2.1s" begin="' . $b . 's" repeatCount="indefinite" path="M' . ( 140 + $i * 28 ) . ' 0 L' . ( 140 + $i * 28 ) . ' 100"/>' . $a( 'opacity', '1;1;0', '2.1s', $b . 's' ) . '</rect>';
			}
			$s .= '<text x="200" y="40" fill="' . $R . '" font-size="12" font-family="IBM Plex Mono">$1,284</text>';
			break;
		case 'store':
			$s = '<path d="M70 70 L84 40 H236 L250 70 Z" fill="none" stroke="' . $W . '"/><path d="M70 70 q15 16 30 0 q15 16 30 0 q15 16 30 0 q15 16 30 0 q15 16 30 0 q15 16 30 0" fill="none" stroke="' . $R . '" stroke-width="2"/><rect x="80" y="84" width="160" height="86" fill="none" stroke="' . $W . '"/><rect x="96" y="100" width="56" height="70" fill="none" stroke="' . $W . '" stroke-opacity=".5"/>'
				. '<rect x="168" y="100" width="56" height="40" fill="' . $W . '" opacity=".12"/><text x="170" y="160" fill="' . $R . '" font-size="11" font-family="IBM Plex Mono">OPEN' . $a( 'opacity', '1;.2;1', '1.6s' ) . '</text>';
			break;
		case 'type':
			$s = '<text x="40" y="120" fill="' . $W . '" font-size="86" font-weight="700" font-family="IBM Plex Mono">Ag</text><line x1="36" y1="120" x2="290" y2="120" stroke="' . $R . '"/><line x1="36" y1="58" x2="290" y2="58" stroke="' . $R . '" stroke-dasharray="3 4"/>'
				. '<text x="200" y="80" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">Plex Mono 700</text><text x="200" y="96" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">72 / 76</text><rect x="200" y="140" width="0" height="4" fill="' . $R . '">' . $a( 'width', '0;80;80', '3s' ) . '</rect><rect x="40" y="150" width="140" height="4" fill="' . $W . '" opacity=".25"/><rect x="40" y="162" width="110" height="4" fill="' . $W . '" opacity=".25"/>';
			break;
		case 'card':
			$s = '<g><animateTransform attributeName="transform" type="rotate" values="-8 160 100;4 160 100;-8 160 100" dur="5s" repeatCount="indefinite"/><rect x="70" y="56" width="180" height="104" rx="6" fill="' . $W . '"/><circle cx="100" cy="86" r="14" fill="' . $R . '"/><rect x="90" y="126" width="90" height="6" fill="#0A0C00"/><rect x="90" y="138" width="60" height="4" fill="#0A0C00" opacity=".5"/></g>'
				. '<rect x="84" y="70" width="180" height="104" rx="6" fill="none" stroke="' . $W . '" stroke-opacity=".3"/>';
			break;
		case 'poster':
			$s = '<rect x="110" y="24" width="100" height="150" fill="none" stroke="' . $W . '"/><rect x="122" y="38" width="76" height="76" fill="' . $R . '">' . $a( 'height', '0;76;76', '3s' ) . '</rect><rect x="122" y="124" width="60" height="8" fill="' . $W . '"/><rect x="122" y="140" width="76" height="4" fill="' . $W . '" opacity=".3"/><rect x="122" y="150" width="50" height="4" fill="' . $W . '" opacity=".3"/>'
				. '<g stroke="' . $R . '" stroke-width="1.5"><path d="M100 24 h-10 v10 M220 24 h10 v10 M100 174 h-10 v-10 M220 174 h10 v-10"/></g>';
			break;
		case 'guide':
			$s = '<g fill="none" stroke="' . $W . '"><rect x="60" y="40" width="96" height="124"/><rect x="164" y="40" width="96" height="124"/></g><rect x="72" y="54" width="40" height="40" fill="' . $R . '"/><rect x="72" y="104" width="70" height="5" fill="' . $W . '" opacity=".4"/><rect x="72" y="116" width="56" height="5" fill="' . $W . '" opacity=".4"/>'
				. '<rect x="176" y="54" width="18" height="18" fill="' . $R . '"/><rect x="198" y="54" width="18" height="18" fill="' . $W . '"/><rect x="220" y="54" width="18" height="18" fill="#808080"/><text x="176" y="100" fill="' . $W . '" font-size="20" font-weight="700" font-family="IBM Plex Mono">Aa</text>'
				. '<path d="M164 40 L164 164" stroke="' . $R . '" stroke-width="2"><animate attributeName="opacity" values="1;.2;1" dur="2s" repeatCount="indefinite"/></path>';
			break;
		case 'appscreen':
			$s = '';
			foreach ( array( 70, 140, 210 ) as $i => $x ) {
				$s .= '<rect x="' . ( $x - 26 ) . '" y="36" width="52" height="104" rx="9" fill="none" stroke="' . $W . '" stroke-opacity="' . ( 1 === $i ? 1 : 0.45 ) . '"/><rect x="' . ( $x - 18 ) . '" y="50" width="36" height="22" fill="' . ( 1 === $i ? $R : $W ) . '" opacity="' . ( 1 === $i ? 1 : 0.25 ) . '"/><rect x="' . ( $x - 18 ) . '" y="80" width="30" height="4" fill="' . $W . '" opacity=".35"/><rect x="' . ( $x - 18 ) . '" y="90" width="24" height="4" fill="' . $W . '" opacity=".35"/>';
			}
			$s .= '<path d="M96 88 H114 M166 88 H184" stroke="' . $R . '" stroke-dasharray="3 3">' . $a( 'stroke-dashoffset', '0;-12', '1s' ) . '</path><text x="104" y="170" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">LOGIN → HOME → PAY</text>';
			break;
		case 'terminal':
			$L = array( '$ gradle build', 'compiling 214 files', 'tests 98 passed', 'BUILD SUCCESSFUL' );
			foreach ( $L as $i => $l ) {
				$s .= '<text x="40" y="' . ( 56 + $i * 28 ) . '" fill="' . ( 3 === $i ? $R : $W ) . '" font-size="12" font-family="IBM Plex Mono" opacity="0">' . $l . $a( 'opacity', '0;0;1;1', '3.2s', ( $i * 0.45 ) . 's' ) . '</text>';
			}
			$s .= '<rect x="36" y="30" width="248" height="146" rx="6" fill="none" stroke="' . $W . '" stroke-opacity=".35"/>';
			break;
		case 'orders':
			$O = array( array( '#1042', 'Shipped' ), array( '#1043', 'Packed' ), array( '#1044', 'Paid' ) );
			foreach ( $O as $i => $o ) {
				$y  = 50 + $i * 44;
				$s .= '<rect x="40" y="' . ( $y - 18 ) . '" width="240" height="32" rx="5" fill="none" stroke="' . $W . '" stroke-opacity=".3"/><text x="52" y="' . $y . '" fill="' . $W . '" font-size="12" font-family="IBM Plex Mono">Order ' . $o[0] . '</text>'
					. '<rect x="196" y="' . ( $y - 12 ) . '" width="72" height="18" rx="9" fill="' . ( 0 === $i ? $R : 'none' ) . '" stroke="' . $R . '"/><text x="208" y="' . ( $y + 1 ) . '" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono">' . $o[1] . '</text>';
			}
			$s .= '<rect x="40" y="168" width="0" height="3" fill="' . $R . '">' . $a( 'width', '0;240;240', '3s' ) . '</rect>';
			break;
		case 'stock':
			foreach ( array( 70, 120, 170, 220 ) as $i => $x ) {
				$s .= '<rect x="' . $x . '" y="60" width="34" height="110" fill="none" stroke="' . $W . '" stroke-opacity=".3"/><rect x="' . $x . '" y="100" width="34" height="70" fill="' . ( 2 === $i ? $R : $W ) . '" opacity="' . ( 2 === $i ? 1 : 0.5 ) . '">' . $a( 'y', ( 80 + $i * 10 ) . ';' . ( 140 - $i * 12 ) . ';' . ( 80 + $i * 10 ), ( 3 + $i * 0.4 ) . 's' ) . $a( 'height', ( 90 - $i * 10 ) . ';' . ( 30 + $i * 12 ) . ';' . ( 90 - $i * 10 ), ( 3 + $i * 0.4 ) . 's' ) . '</rect>';
			}
			break;
		case 'brand':
			$s = '<circle cx="90" cy="100" r="36" fill="' . $R . '"><animateTransform attributeName="transform" type="translate" values="-30 0;0 0;0 0" dur="3s" repeatCount="indefinite"/></circle><text x="140" y="96" fill="' . $W . '" font-size="34" font-weight="700" font-family="IBM Plex Mono">Aa' . $a( 'opacity', '0;1;1', '3s' ) . '</text>'
				. '<rect x="140" y="112" width="26" height="26" fill="' . $R . '"/><rect x="172" y="112" width="26" height="26" fill="' . $W . '"/><rect x="204" y="112" width="26" height="26" fill="#0A0C00" stroke="' . $W . '"/><rect x="236" y="112" width="26" height="26" fill="#808080"/>';
			break;
		case 'people':
			foreach ( array( array( 90, 90 ), array( 160, 70 ), array( 230, 100 ), array( 130, 140 ), array( 200, 150 ) ) as $i => $p ) {
				$s .= '<g opacity=".9"><circle cx="' . $p[0] . '" cy="' . $p[1] . '" r="10" fill="none" stroke="' . ( 1 === $i ? $R : $W ) . '"/><path d="M' . ( $p[0] - 14 ) . ' ' . ( $p[1] + 26 ) . ' q14 -18 28 0" fill="none" stroke="' . ( 1 === $i ? $R : $W ) . '"/></g>';
			}
			$s .= '<circle cx="160" cy="70" r="26" fill="none" stroke="' . $R . '">' . $a( 'r', '22;34;22', '2s' ) . '</circle><text x="40" y="186" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">AUDIENCE · 5 SEGMENTS</text>';
			break;
		case 'code':
			$s = '<text x="40" y="60" fill="' . $R . '" font-size="13" font-family="IBM Plex Mono">&lt;App&gt;</text><text x="60" y="86" fill="' . $W . '" font-size="13" font-family="IBM Plex Mono" opacity=".8">&lt;Booking /&gt;</text><text x="60" y="112" fill="' . $W . '" font-size="13" font-family="IBM Plex Mono" opacity=".8">&lt;Payments /&gt;</text><text x="40" y="138" fill="' . $R . '" font-size="13" font-family="IBM Plex Mono">&lt;/App&gt;</text>'
				. '<rect x="168" y="100" width="8" height="15" fill="' . $R . '">' . $a( 'opacity', '1;0;1', '1s' ) . '</rect><rect x="220" y="40" width="64" height="124" rx="10" fill="none" stroke="' . $W . '"/><rect x="230" y="58" width="44" height="0" fill="' . $R . '">' . $a( 'height', '0;30;30', '3s' ) . '</rect>';
			break;
		case 'tree':
			$s = '<rect x="135" y="24" width="50" height="22" fill="' . $R . '"/><path d="M160 46 V70 M70 70 H250 M70 70 V92 M160 70 V92 M250 70 V92" fill="none" stroke="' . $W . '" stroke-dasharray="300">' . $a( 'stroke-dashoffset', '300;0;0', '3s' ) . '</path>';
			foreach ( array( 70, 160, 250 ) as $x ) {
				$s .= '<rect x="' . ( $x - 25 ) . '" y="92" width="50" height="20" fill="none" stroke="' . $W . '"/><rect x="' . ( $x - 20 ) . '" y="124" width="40" height="12" fill="' . $W . '" opacity=".2"/><rect x="' . ( $x - 20 ) . '" y="144" width="40" height="12" fill="' . $W . '" opacity=".2"/>';
			}
			break;
		case 'billboard':
			$s = '<path d="M160 150 V186 M120 186 H200" stroke="' . $W . '" stroke-width="3"/><rect x="60" y="40" width="200" height="110" fill="none" stroke="' . $W . '" stroke-opacity=".6"/><rect x="66" y="46" width="188" height="98" fill="' . $R . '"/>'
				. '<text x="82" y="90" fill="' . $W . '" font-size="22" font-weight="700" font-family="IBM Plex Mono">WAKE UP</text><text x="82" y="118" fill="' . $W . '" font-size="22" font-weight="700" font-family="IBM Plex Mono">BETTER.</text>';
			foreach ( array( array( 20, 180, '0s' ), array( 300, 170, '.7s' ), array( 40, 30, '1.4s' ), array( 290, 24, '.35s' ) ) as $d ) {
				$s .= '<circle r="4" fill="' . $W . '"><animateMotion dur="2.2s" begin="' . $d[2] . '" repeatCount="indefinite" path="M' . $d[0] . ' ' . $d[1] . ' L160 95"/>' . $a( 'opacity', '1;1;0', '2.2s', $d[2] ) . '</circle>';
			}
			$s .= '<text x="214" y="30" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">1.2M VIEWS</text>';
			break;
		case 'play':
			$s = '<rect x="40" y="30" width="240" height="135" rx="6" fill="none" stroke="' . $W . '" stroke-opacity=".5"/><circle cx="160" cy="92" r="26" fill="' . $R . '">' . $a( 'r', '26;29;26', '1.6s' ) . '</circle><path d="M152 80 L152 104 L172 92 Z" fill="' . $W . '"/>'
				. '<rect x="40" y="176" width="240" height="4" fill="' . $W . '" opacity=".2"/><rect x="40" y="176" width="0" height="4" fill="' . $R . '">' . $a( 'width', '0;240', '5s' ) . '</rect><text x="40" y="22" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">0:15 · SKIPPABLE IN 5</text>';
			break;
		case 'mic':
			$s = '<rect x="146" y="50" width="28" height="60" rx="14" fill="' . $R . '"/><path d="M134 96 A26 26 0 0 0 186 96 M160 122 V148 M140 148 H180" fill="none" stroke="' . $W . '" stroke-width="3"/>';
			foreach ( array( 0, 1, 2 ) as $i ) {
				$b = ( $i * 0.5 ) . 's';
				$s .= '<path d="M' . ( 112 - $i * 22 ) . ' ' . ( 50 - $i * 6 ) . ' Q' . ( 90 - $i * 26 ) . ' 82 ' . ( 112 - $i * 22 ) . ' ' . ( 114 + $i * 6 ) . ' M' . ( 208 + $i * 22 ) . ' ' . ( 50 - $i * 6 ) . ' Q' . ( 230 + $i * 26 ) . ' 82 ' . ( 208 + $i * 22 ) . ' ' . ( 114 + $i * 6 ) . '" fill="none" stroke="' . $W . '" stroke-width="2">' . $a( 'opacity', '0;1;0', '1.5s', $b ) . '</path>';
			}
			$s .= '<text x="40" y="186" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">ON AIR · 30s SPOT</text>';
			break;
		case 'reel':
			$s = '<g><circle cx="110" cy="100" r="62" fill="none" stroke="' . $W . '" stroke-width="3"/><circle cx="110" cy="100" r="10" fill="' . $R . '"/>';
			foreach ( array( 0, 72, 144, 216, 288 ) as $d ) {
				$s .= '<circle cx="' . ( 110 + 34 * cos( deg2rad( $d ) ) ) . '" cy="' . ( 100 + 34 * sin( deg2rad( $d ) ) ) . '" r="13" fill="none" stroke="' . $W . '" stroke-opacity=".7"/>';
			}
			$s .= '<animateTransform attributeName="transform" type="rotate" values="0 110 100;360 110 100" dur="6s" repeatCount="indefinite"/></g><path d="M110 162 H300" stroke="' . $W . '" stroke-opacity=".4" stroke-width="22"/>';
			foreach ( array( 180, 220, 260 ) as $x ) {
				$s .= '<rect x="' . $x . '" y="153" width="28" height="18" fill="' . $R . '">' . $a( 'opacity', '.4;1;.4', '1.2s', ( ( $x - 180 ) / 100 ) . 's' ) . '</rect>';
			}
			break;
		case 'camera':
			$s = '<g fill="none" stroke="' . $W . '" stroke-width="3"><path d="M40 60 V36 H70 M250 36 H280 V60 M280 140 V164 H250 M70 164 H40 V140"/></g><path d="M150 100 H170 M160 90 V110" stroke="' . $W . '" stroke-opacity=".6"/>'
				. '<circle cx="62" cy="60" r="6" fill="' . $R . '">' . $a( 'opacity', '1;0;1', '1s' ) . '</circle><text x="74" y="64" fill="' . $W . '" font-size="11" font-family="IBM Plex Mono">REC</text><text x="196" y="64" fill="' . $W . '" font-size="11" font-family="IBM Plex Mono" opacity=".7">00:01:24</text>'
				. '<text x="62" y="152" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".5">4K · 24FPS · ISO 800</text><rect x="120" y="70" width="80" height="60" fill="none" stroke="' . $R . '" stroke-width="2">' . $a( 'width', '80;70;80', '2s' ) . $a( 'x', '120;125;120', '2s' ) . '</rect>';
			break;
		case 'drone':
			$s = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="3s" repeatCount="indefinite"/><rect x="140" y="64" width="40" height="18" rx="6" fill="' . $W . '"/><path d="M140 70 L104 56 M180 70 L216 56 M140 78 L104 92 M180 78 L216 92" stroke="' . $W . '" stroke-width="3"/>';
			foreach ( array( array( 104, 56 ), array( 216, 56 ), array( 104, 92 ), array( 216, 92 ) ) as $r ) {
				$s .= '<ellipse cx="' . $r[0] . '" cy="' . $r[1] . '" rx="22" ry="4" fill="none" stroke="' . $R . '" stroke-width="2">' . $a( 'rx', '22;6;22', '.2s' ) . '</ellipse>';
			}
			$s .= '<path d="M150 82 L110 180 H210 L170 82" fill="' . $R . '" opacity=".12"/></g><path d="M20 186 Q90 160 160 182 T300 176" fill="none" stroke="' . $W . '" stroke-opacity=".35"/>';
			break;
		case 'timeline':
			$s = '<text x="30" y="34" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">V1</text><text x="30" y="84" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">V2</text><text x="30" y="134" fill="' . $W . '" font-size="10" font-family="IBM Plex Mono" opacity=".6">A1</text>';
			foreach ( array( array( 56, 20, 70, 1 ), array( 132, 20, 90, 0 ), array( 228, 20, 60, 1 ), array( 90, 70, 110, 0 ), array( 206, 70, 80, 1 ) ) as $c ) {
				$s .= '<rect x="' . $c[0] . '" y="' . $c[1] . '" width="' . $c[2] . '" height="30" rx="3" fill="' . ( $c[3] ? $R : $W ) . '" opacity="' . ( $c[3] ? '1' : '.3' ) . '"/>';
			}
			$s .= '<path d="M56 136 Q70 118 84 136 T112 136 T140 136 T168 136 T196 136 T224 136 T252 136 T280 136" fill="none" stroke="' . $W . '" stroke-opacity=".5" stroke-width="2"/><g><line x1="56" y1="12" x2="56" y2="170" stroke="' . $W . '" stroke-width="2"/><path d="M50 8 H62 L56 16 Z" fill="' . $W . '"/><animateTransform attributeName="transform" type="translate" values="0 0;232 0" dur="4s" repeatCount="indefinite"/></g>';
			break;
		default: /* layout */
			$s = '<rect x="40" y="30" width="240" height="140" rx="6" fill="none" stroke="' . $W . '" stroke-opacity=".5"/><rect x="40" y="30" width="240" height="18" fill="' . $W . '" opacity=".1"/>'
				. '<rect x="54" y="62" width="110" height="56" fill="' . $R . '">' . $a( 'width', '0;110;110', '3s' ) . '</rect><rect x="176" y="62" width="90" height="56" fill="none" stroke="' . $W . '" stroke-dasharray="4 4"/>'
				. '<rect x="54" y="130" width="64" height="26" fill="' . $W . '" opacity=".15"/><rect x="128" y="130" width="64" height="26" fill="' . $W . '" opacity=".15"/><rect x="202" y="130" width="64" height="26" fill="' . $W . '" opacity=".15"/>';
	}
	return '<svg viewBox="0 0 320 200" class="flvis" aria-hidden="true">' . $s . '</svg>';
}
