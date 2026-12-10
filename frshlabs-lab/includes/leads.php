<?php
defined( 'ABSPATH' ) || exit;

function flab_register_cpt() {
	register_post_type( 'flab_request', array(
		'labels'          => array( 'name' => 'Lab Requests', 'singular_name' => 'Lab Request', 'menu_name' => 'Lab Requests' ),
		'public'          => false,
		'show_ui'         => true,
		'menu_icon'       => 'dashicons-filter',
		'supports'        => array( 'title' ),
		'capability_type' => 'post',
		'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
		'map_meta_cap'    => true,
	) );
}
add_action( 'init', 'flab_register_cpt' );

add_action( 'wp_ajax_flab_request', 'flab_handle_request' );
add_action( 'wp_ajax_nopriv_flab_request', 'flab_handle_request' );

function flab_handle_request() {
	if ( ! check_ajax_referer( 'flab_request', 'nonce', false ) ) {
		wp_send_json_error( array( 'msg' => 'Session expired. Refresh the page and try again.' ), 403 );
	}
	if ( ! empty( $_POST['website'] ) ) { // honeypot
		wp_send_json_success();
	}
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'flab_rl_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= 6 ) {
		wp_send_json_error( array( 'msg' => 'Too many requests. Please call us instead.' ), 429 );
	}
	set_transient( $key, $n + 1, 10 * MINUTE_IN_SECONDS );

	$kind  = in_array( $_POST['kind'] ?? '', array( 'calculator', 'estimate', 'build', 'rfp' ), true ) ? sanitize_key( $_POST['kind'] ) : 'intake';
	$email = sanitize_email( wp_unslash( $_POST['email'] ?? '' ) );
	if ( ! is_email( $email ) ) {
		wp_send_json_error( array( 'msg' => 'Enter a valid email.' ), 400 );
	}
	$data = array(
		'kind'     => $kind,
		'email'    => $email,
		'name'     => sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) ),
		'phone'    => sanitize_text_field( wp_unslash( $_POST['phone'] ?? '' ) ),
		'city'     => sanitize_text_field( wp_unslash( $_POST['city'] ?? '' ) ),
		'services' => array_map( 'sanitize_text_field', (array) wp_unslash( $_POST['services'] ?? array() ) ),
		'budget'   => sanitize_text_field( wp_unslash( $_POST['budget'] ?? '' ) ),
		'ref'      => sanitize_text_field( wp_unslash( $_POST['ref'] ?? '' ) ),
		'visits'   => absint( $_POST['visits'] ?? 0 ),
		'conv'     => (float) ( $_POST['conv'] ?? 0 ),
		'aov'      => absint( $_POST['aov'] ?? 0 ),
		'lift'     => sanitize_text_field( wp_unslash( $_POST['lift'] ?? '' ) ),
		'platform' => sanitize_text_field( wp_unslash( $_POST['platform'] ?? '' ) ),
		'estimate' => sanitize_text_field( wp_unslash( $_POST['estimate'] ?? '' ) ),
		'idea'     => sanitize_textarea_field( wp_unslash( $_POST['idea'] ?? '' ) ),
		'brief'    => sanitize_textarea_field( wp_unslash( $_POST['brief'] ?? '' ) ),
		'company'  => sanitize_text_field( wp_unslash( $_POST['company'] ?? '' ) ),
		'deadline' => sanitize_text_field( wp_unslash( $_POST['deadline'] ?? '' ) ),
		'page'     => esc_url_raw( wp_unslash( $_POST['page'] ?? '' ) ),
		'time'     => current_time( 'mysql' ),
	);
	if ( 'intake' === $kind && '' === $data['name'] ) {
		wp_send_json_error( array( 'msg' => 'Add your name.' ), 400 );
	}

	if ( 'intake' === $kind ) {
		$data = flab_geo_fill( $data ); /* city and location from the visitor's IP: the form doesn't ask */
	}

	$flab_att = array();
	if ( 'rfp' === $kind ) {
		if ( '' === $data['name'] ) {
			wp_send_json_error( array( 'msg' => 'Add your name.' ), 400 );
		}
		if ( ! empty( $_FILES['rfp']['name'] ) ) {
			$f   = $_FILES['rfp']; // phpcs:ignore
			$ok  = array( 'pdf' => 'application/pdf', 'doc' => 'application/msword', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'xls' => 'application/vnd.ms-excel', 'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'ppt' => 'application/vnd.ms-powerpoint', 'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'txt' => 'text/plain', 'zip' => 'application/zip' );
			if ( (int) $f['size'] > 15 * MB_IN_BYTES ) {
				wp_send_json_error( array( 'msg' => 'That file is over 15 MB. Email it to us instead.' ), 400 );
			}
			require_once ABSPATH . 'wp-admin/includes/file.php';
			$dir = function ( $u ) {
				$u['subdir'] = '/flab-rfp';
				$u['path']   = $u['basedir'] . $u['subdir'];
				$u['url']    = $u['baseurl'] . $u['subdir'];
				return $u;
			};
			add_filter( 'upload_dir', $dir );
			$up = wp_handle_upload( $f, array( 'test_form' => false, 'mimes' => $ok, 'unique_filename_callback' => function ( $d, $n, $e ) { return 'rfp-' . wp_generate_password( 10, false ) . $e; } ) );
			remove_filter( 'upload_dir', $dir );
			if ( empty( $up['file'] ) ) {
				wp_send_json_error( array( 'msg' => 'Upload a PDF, Word, Excel, PowerPoint, text or zip file.' ), 400 );
			}
			$idx = dirname( $up['file'] ) . '/index.php';
			if ( ! file_exists( $idx ) ) {
				file_put_contents( $idx, '<?php // Silence.' );
			}
			$data['file'] = $up['url'];
			$flab_att[]   = $up['file'];
		}
	}

	if ( 'build' === $kind && ( '' === $data['name'] || '' === $data['idea'] ) ) {
		wp_send_json_error( array( 'msg' => 'Add your name and what you want to build.' ), 400 );
	}

	$title = 'rfp' === $kind ? sprintf( 'RFP · %s · %s', $data['company'] ?: $data['name'], $email ) : ( 'build' === $kind ? sprintf( 'Unlisted experiment · %s · %s', $data['name'], $email ) : ( 'intake' === $kind
		? ( $data['brief'] ? 'No website · ' : '' ) . sprintf( '%s · %s · %s', $data['name'], $data['city'], $data['ref'] ?: 'Intake' )
		: ( 'estimate' === $kind ? sprintf( 'App estimate · %s · %s', $email, $data['estimate'] ) : sprintf( 'Calculator · %s · %s/mo', $email, $data['lift'] ) ) ) );
	$id = wp_insert_post( array( 'post_type' => 'flab_request', 'post_status' => 'private', 'post_title' => $title ) );
	if ( $id && ! is_wp_error( $id ) ) {
		foreach ( $data as $k => $v ) {
			update_post_meta( $id, '_flab_' . $k, $v );
		}
	}

	// email the team
	$to = flab_opt( 'notify' ) ?: get_option( 'admin_email' );
	$lines = array();
	foreach ( $data as $k => $v ) {
		if ( '' !== $v && array() !== $v && 0 !== $v ) {
			$lines[] = ucfirst( $k ) . ': ' . ( is_array( $v ) ? implode( ', ', $v ) : $v );
		}
	}
	wp_mail( $to, 'New Lab Request: ' . $title, implode( "\n", $lines ), array( 'Reply-To: ' . ( $data['name'] ?: $email ) . ' <' . $email . '>' ), $flab_att );

	// optional CRM webhook
	$hook = flab_opt( 'webhook' );
	if ( $hook ) {
		wp_remote_post( $hook, array(
			'blocking' => false,
			'timeout'  => 3,
			'headers'  => array( 'Content-Type' => 'application/json' ),
			'body'     => wp_json_encode( $data ),
		) );
	}
	do_action( 'flab_request_received', $data, $id );
	wp_send_json_success();
}

/* admin list columns */
add_filter( 'manage_flab_request_posts_columns', function ( $c ) {
	return array( 'cb' => $c['cb'], 'title' => 'Request', 'kind' => 'Form', 'email' => 'Email', 'services' => 'Services', 'date' => 'Received' );
} );
add_action( 'manage_flab_request_posts_custom_column', function ( $col, $id ) {
	$v = get_post_meta( $id, '_flab_' . $col, true );
	echo esc_html( is_array( $v ) ? implode( ', ', $v ) : $v );
}, 10, 2 );

/* read-only detail box */
add_action( 'add_meta_boxes_flab_request', function () {
	add_meta_box( 'flab_detail', 'Request details', function ( $post ) {
		echo '<table class="widefat striped">';
		foreach ( get_post_meta( $post->ID ) as $k => $v ) {
			if ( 0 !== strpos( $k, '_flab_' ) ) {
				continue;
			}
			$val = maybe_unserialize( $v[0] );
			echo '<tr><th style="width:140px">' . esc_html( ucfirst( substr( $k, 6 ) ) ) . '</th><td>' . esc_html( is_array( $val ) ? implode( ', ', $val ) : $val ) . '</td></tr>';
		}
		echo '</table>';
	}, 'flab_request', 'normal', 'high' );
} );
