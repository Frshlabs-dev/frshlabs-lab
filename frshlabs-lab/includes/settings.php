<?php
defined( 'ABSPATH' ) || exit;

function flab_defaults() {
	return array(
		'phone'         => '917-336-0544',
		'notify'        => get_option( 'admin_email' ),
		'webhook'       => '',
		'years'         => 10,
		'projects'      => 150,
		'clients'       => "Taco Bell | Food and beverage\nadidas | Sportswear\nTupperware | Consumer goods\nTemple University | Education\nSt. Luke's | Healthcare\nSands | Hospitality",
		'multicultural' => 'We work with startups, businesses, and corporations in different industries to develop unique digital marketing experiences.',
		'cities'        => 'Miami, NYC, Philadelphia, Los Angeles, Lehigh Valley',
		'hero_video'    => '',
		'hero_video_mobile' => '',
		'hero_poster'   => '',
		'hero_cuts'     => '',
	);
}

function flab_opt( $key ) {
	$o = wp_parse_args( (array) get_option( 'flab_settings', array() ), flab_defaults() );
	return isset( $o[ $key ] ) ? $o[ $key ] : '';
}

add_action( 'admin_init', function () {
	register_setting( 'flab', 'flab_settings', array(
		'type'              => 'array',
		'sanitize_callback' => function ( $in ) {
			$in = (array) $in;
			return array(
				'phone'         => sanitize_text_field( $in['phone'] ?? '' ),
				'notify'        => sanitize_email( $in['notify'] ?? '' ),
				'webhook'       => esc_url_raw( $in['webhook'] ?? '' ),
				'years'         => absint( $in['years'] ?? 0 ),
				'projects'      => absint( $in['projects'] ?? 0 ),
				'clients'       => sanitize_textarea_field( $in['clients'] ?? '' ),
				'multicultural' => sanitize_textarea_field( $in['multicultural'] ?? '' ),
				'cities'        => sanitize_text_field( $in['cities'] ?? '' ),
				'hero_video'    => esc_url_raw( $in['hero_video'] ?? '' ),
				'hero_video_mobile' => esc_url_raw( $in['hero_video_mobile'] ?? '' ),
				'hero_poster'   => esc_url_raw( $in['hero_poster'] ?? '' ),
				'hero_cuts'     => preg_replace( '/[^0-9.,]/', '', $in['hero_cuts'] ?? '' ),
			);
		},
	) );
} );

add_action( 'admin_menu', function () {
	add_submenu_page( 'edit.php?post_type=flab_request', 'Lab settings', 'Lab settings', 'manage_options', 'flab-settings', 'flab_settings_page' );
} );

function flab_settings_page() {
	$f = array(
		'phone'         => array( 'Phone (shown in nav, FAQ, intake)', 'text' ),
		'notify'        => array( 'Send Lab Requests to (email)', 'email' ),
		'webhook'       => array( 'CRM webhook URL (optional: Zapier, Make, HubSpot, GoHighLevel… receives JSON)', 'url' ),
		'years'         => array( 'Years of experience (FL-03 stat)', 'number' ),
		'projects'      => array( 'Successful projects (FL-03 stat)', 'number' ),
		'clients'       => array( 'Clients: one per line, "Brand | Industry | Logo URL". Upload each logo to Media and paste its URL (SVG or transparent PNG works best).', 'textarea' ),
		'multicultural' => array( 'Multicultural Marketing Initiatives: observation line (FL-04)', 'textarea' ),
		'cities'        => array( 'Areas served (schema), comma separated', 'text' ),
		'hero_video'    => array( 'Hero video (desktop, 16:9 MP4 URL). Leave empty to use the built-in lab footage.', 'url' ),
		'hero_video_mobile' => array( 'Hero video (mobile, 9:16 MP4 URL, optional)', 'url' ),
		'hero_poster'   => array( 'Hero poster image URL (first frame)', 'url' ),
		'hero_cuts'     => array( 'Custom hero video only: segment start times in seconds (Develop, Launch, Grow, Disrupt, lab finale, end)', 'text' ),
	);
	echo '<div class="wrap"><h1>FrshLabs Lab settings</h1><p>To use the homepage, edit a page and choose <strong>Template → FrshLabs Lab (full page)</strong>, then set it as the homepage in Settings → Reading.</p><form method="post" action="options.php">';
	settings_fields( 'flab' );
	echo '<table class="form-table">';
	foreach ( $f as $k => $d ) {
		$v = flab_opt( $k );
		echo '<tr><th><label for="flab_' . esc_attr( $k ) . '">' . esc_html( $d[0] ) . '</label></th><td>';
		if ( 'textarea' === $d[1] ) {
			echo '<textarea class="large-text" rows="6" id="flab_' . esc_attr( $k ) . '" name="flab_settings[' . esc_attr( $k ) . ']">' . esc_textarea( $v ) . '</textarea>';
		} else {
			echo '<input class="regular-text" type="' . esc_attr( $d[1] ) . '" id="flab_' . esc_attr( $k ) . '" name="flab_settings[' . esc_attr( $k ) . ']" value="' . esc_attr( $v ) . '">';
		}
		echo '</td></tr>';
	}
	echo '</table>';
	submit_button();
	echo '</form></div>';
}
