<?php
/**
 * Visitor location for leads, so the forms never ask for a city.
 * The location comes from the visitor's IP on the server when a form is sent: Cloudflare's location
 * headers when the site runs behind Cloudflare (free, no lookup), otherwise one HTTPS lookup
 * (ipinfo.io with a token if one is set, else ipapi.co), cached per IP for a week.
 * The lead gets the nearest office ("city") and the place itself ("location"). The IP is not stored.
 */
defined( 'ABSPATH' ) || exit;

/** Offices the nearest-city match uses: label => lat, lon. */
function flab_geo_offices() {
	return apply_filters( 'flab_geo_offices', array(
		'Miami'         => array( 25.76, -80.19 ),
		'NYC'           => array( 40.71, -74.01 ),
		'Philly'        => array( 39.95, -75.17 ),
		'Lehigh Valley' => array( 40.60, -75.47 ),
		'Los Angeles'   => array( 34.05, -118.24 ),
	) );
}

function flab_client_ip() {
	foreach ( array( 'HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'REMOTE_ADDR' ) as $k ) {
		if ( empty( $_SERVER[ $k ] ) ) {
			continue;
		}
		$ip = trim( explode( ',', sanitize_text_field( wp_unslash( $_SERVER[ $k ] ) ) )[0] );
		if ( filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE ) ) {
			return $ip;
		}
	}
	return '';
}

/** array( city, region, country, lat, lon ) or empty array. */
function flab_geo_lookup() {
	$h = function ( $k ) {
		return isset( $_SERVER[ $k ] ) ? sanitize_text_field( wp_unslash( $_SERVER[ $k ] ) ) : '';
	};
	/* Cloudflare "visitor location headers" (Rules > Managed Transforms) */
	if ( $h( 'HTTP_CF_IPCITY' ) || $h( 'HTTP_CF_IPLATITUDE' ) ) {
		return array(
			'city'    => $h( 'HTTP_CF_IPCITY' ),
			'region'  => $h( 'HTTP_CF_REGION' ),
			'country' => $h( 'HTTP_CF_IPCOUNTRY' ),
			'lat'     => (float) $h( 'HTTP_CF_IPLATITUDE' ),
			'lon'     => (float) $h( 'HTTP_CF_IPLONGITUDE' ),
		);
	}
	$ip = flab_client_ip();
	if ( ! $ip ) {
		return array();
	}
	$key = 'flab_geo_' . md5( $ip );
	$hit = get_transient( $key );
	if ( is_array( $hit ) ) {
		return $hit;
	}
	$token = apply_filters( 'flab_geo_token', defined( 'FLAB_IPINFO_TOKEN' ) ? FLAB_IPINFO_TOKEN : '' );
	$url   = $token ? 'https://ipinfo.io/' . rawurlencode( $ip ) . '/json?token=' . rawurlencode( $token ) : 'https://ipapi.co/' . rawurlencode( $ip ) . '/json/';
	$res   = wp_remote_get( $url, array( 'timeout' => 2, 'headers' => array( 'Accept' => 'application/json' ) ) );
	$out   = array();
	if ( ! is_wp_error( $res ) && 200 === (int) wp_remote_retrieve_response_code( $res ) ) {
		$j = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		if ( is_array( $j ) && empty( $j['error'] ) ) {
			$ll  = isset( $j['loc'] ) ? explode( ',', $j['loc'] ) : array( $j['latitude'] ?? 0, $j['longitude'] ?? 0 );
			$out = array(
				'city'    => sanitize_text_field( $j['city'] ?? '' ),
				'region'  => sanitize_text_field( $j['region'] ?? '' ),
				'country' => sanitize_text_field( $j['country_code'] ?? ( $j['country'] ?? '' ) ),
				'lat'     => (float) ( $ll[0] ?? 0 ),
				'lon'     => (float) ( $ll[1] ?? 0 ),
			);
		}
	}
	set_transient( $key, $out, $out ? WEEK_IN_SECONDS : HOUR_IN_SECONDS );
	return $out;
}

/** Nearest office within ~250 km; otherwise "Remote". */
function flab_geo_office( $g ) {
	if ( empty( $g['lat'] ) && empty( $g['lon'] ) ) {
		return '';
	}
	$best = '';
	$min  = INF;
	foreach ( flab_geo_offices() as $name => $ll ) {
		$d1 = deg2rad( $g['lat'] - $ll[0] );
		$d2 = deg2rad( $g['lon'] - $ll[1] );
		$a  = sin( $d1 / 2 ) ** 2 + cos( deg2rad( $ll[0] ) ) * cos( deg2rad( $g['lat'] ) ) * sin( $d2 / 2 ) ** 2;
		$km = 6371 * 2 * atan2( sqrt( $a ), sqrt( 1 - $a ) );
		if ( $km < $min ) {
			$min  = $km;
			$best = $name;
		}
	}
	return $min <= 250 ? $best : 'Remote';
}

/** Fill city (nearest office) and location (the visitor's place) on a lead when the form left them empty. */
function flab_geo_fill( $data ) {
	if ( ! empty( $data['city'] ) && ! empty( $data['location'] ) ) {
		return $data;
	}
	$g = flab_geo_lookup();
	if ( empty( $data['city'] ) ) {
		$data['city'] = $g ? ( flab_geo_office( $g ) ?: 'Unknown' ) : 'Unknown';
	}
	if ( empty( $data['location'] ) && $g ) {
		$data['location'] = implode( ', ', array_filter( array( $g['city'], $g['region'], $g['country'] ) ) );
	}
	return $data;
}
