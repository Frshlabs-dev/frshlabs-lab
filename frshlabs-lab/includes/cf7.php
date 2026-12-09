<?php
/**
 * "A Frsh Hello" intake form through Contact Form 7.
 * When CF7 is active the plugin creates (once) a CF7 form whose markup matches the lab design,
 * renders it inside the intake card, and still logs every submission as a Lab Request (+ CRM webhook).
 * Without CF7 the built-in AJAX form is used instead.
 */
defined( 'ABSPATH' ) || exit;

function flab_cf7_active() {
	return class_exists( 'WPCF7_ContactForm' ) && function_exists( 'wpcf7_contact_form' );
}

function flab_cf7_markup() {
	$privacy = get_privacy_policy_url() ?: home_url( '/privacy-policy/' );
	return '<div class="fgrid"><div><label class="mono" for="fnm">Name</label>[text* your-name id:fnm class:in autocomplete:name]</div>'
		. '<div><label class="mono" for="fe">Email</label>[email* your-email id:fe class:in autocomplete:email]</div>'
		. '<div><label class="mono" for="fph">Phone</label>[tel your-phone id:fph class:in autocomplete:tel]</div></div>' . "\n"
		. '<fieldset class="fsv"><legend class="mono">Services Needed</legend>[checkbox services id:svn use_label_element "Consultancy" "Digital Marketing" "Web/App Dev." "UI/UX Design" "SEO" "Ecommerce" "Advertising" "Videography"]</fieldset>' . "\n"
		. flab_budget_markup( '[hidden budget id:fbudv "$5k – $10k"]' ) . "\n"
		. '[hidden city id:fcityv][hidden location id:flocv][hidden brief id:fbriefv]' . "\n"
		. '[hidden ref id:fref]' . "\n"
		. '<button class="lr flsend" type="submit"><i></i>Let\'s Talk</button>' . "\n"
		. '<p class="m fpriv">By submitting, you agree to our <a href="' . esc_url( $privacy ) . '">Privacy Policy</a>.</p>';
}

/** The CF7 form id, creating the form the first time it's needed. */
function flab_cf7_form_id() {
	if ( ! flab_cf7_active() ) {
		return 0;
	}
	$id = (int) get_option( 'flab_cf7_id' );
	if ( $id && get_post( $id ) && 'wpcf7_contact_form' === get_post_type( $id ) ) {
		$ver = md5( flab_cf7_markup() ); /* keep the stored form in step with the plugin's markup */
		if ( get_option( 'flab_cf7_ver' ) !== $ver ) {
			$cf = wpcf7_contact_form( $id );
			if ( $cf ) {
				$props = array( 'form' => flab_cf7_markup() );
				$mail  = $cf->prop( 'mail' );
				if ( is_array( $mail ) && isset( $mail['body'] ) && false === strpos( $mail['body'], '[budget]' ) ) {
					$mail['body'] = str_replace( "Services: [services]\n", "Services: [services]\nBudget: [budget]\n", $mail['body'] );
					$props['mail'] = $mail;
				}
				if ( is_array( $mail ) && isset( $mail['body'] ) && false === strpos( $mail['body'], '[your-phone]' ) ) {
					$mail['body'] = str_replace( "Email: [your-email]\n", "Email: [your-email]\nPhone: [your-phone]\n", $mail['body'] );
					$props['mail'] = $mail;
				}
				if ( is_array( $mail ) && isset( $mail['body'] ) && false === strpos( $mail['body'], '[location]' ) ) {
					$mail['body'] = str_replace( "City: [city]\n", "City: [city]\nLocation: [location]\n", $mail['body'] );
					$props['mail'] = $mail;
				}
				if ( is_array( $mail ) && isset( $mail['body'] ) && false === strpos( $mail['body'], '[brief]' ) ) {
					$mail['body'] = str_replace( "Budget: [budget]\n", "Budget: [budget]\nBrief: [brief]\n", $mail['body'] );
					$props['mail'] = $mail;
				}
				$cf->set_properties( $props );
				$cf->save();
				update_option( 'flab_cf7_ver', $ver, false );
			}
		}
		return $id;
	}
	$to   = flab_opt( 'notify' ) ?: get_option( 'admin_email' );
	$form = WPCF7_ContactForm::get_template( array( 'title' => 'A Frsh Hello (FrshLabs home)' ) );
	$form->set_properties( array(
		'form'     => flab_cf7_markup(),
		'mail'     => array(
			'active'             => true,
			'subject'            => 'New Lab Request: [your-name] · [city] · [ref]',
			'sender'             => '[_site_title] <wordpress@' . wp_parse_url( home_url(), PHP_URL_HOST ) . '>',
			'recipient'          => $to,
			'body'               => "Name: [your-name]\nEmail: [your-email]\nPhone: [your-phone]\nCity: [city]\nLocation: [location]\nServices: [services]\nBudget: [budget]\nBrief: [brief]\nRef: [ref]\nPage: [_url]\nTime: [_date] [_time]",
			'additional_headers' => 'Reply-To: [your-name] <[your-email]>',
			'attachments'        => '',
			'use_html'           => false,
			'exclude_blank'      => true,
		),
		'messages' => array_merge( flab_cf7_messages(), array(
			'mail_sent_ok'     => 'Lab request logged. A strategist replies within one business day.',
			'validation_error' => 'Check the highlighted fields.',
			'invalid_required' => 'Required.',
		) ),
	) );
	$id = (int) $form->save();
	if ( $id ) {
		update_option( 'flab_cf7_id', $id, false );
		update_option( 'flab_cf7_ver', md5( flab_cf7_markup() ), false );
	}
	return $id;
}

function flab_cf7_messages() {
	$out = array();
	if ( function_exists( 'wpcf7_messages' ) ) {
		foreach ( wpcf7_messages() as $k => $m ) {
			$out[ $k ] = $m['default'];
		}
	}
	return $out;
}

/** Log CF7 intake submissions as Lab Requests and forward them to the CRM webhook. */
add_action( 'wpcf7_mail_sent', function ( $cf ) {
	if ( (int) $cf->id() !== (int) get_option( 'flab_cf7_id' ) ) {
		return;
	}
	$sub = WPCF7_Submission::get_instance();
	if ( ! $sub ) {
		return;
	}
	$p    = $sub->get_posted_data();
	$data = array(
		'kind'     => 'intake',
		'email'    => sanitize_email( $p['your-email'] ?? '' ),
		'name'     => sanitize_text_field( $p['your-name'] ?? '' ),
		'phone'    => sanitize_text_field( $p['your-phone'] ?? '' ),
		'city'     => sanitize_text_field( is_array( $p['city'] ?? '' ) ? reset( $p['city'] ) : ( $p['city'] ?? '' ) ),
		'services' => array_map( 'sanitize_text_field', (array) ( $p['services'] ?? array() ) ),
		'budget'   => sanitize_text_field( (string) ( $p['budget'] ?? '' ) ),
		'location' => sanitize_text_field( (string) ( $p['location'] ?? '' ) ),
		'brief'    => sanitize_textarea_field( (string) ( $p['brief'] ?? '' ) ),
		'ref'      => sanitize_text_field( $p['ref'] ?? '' ),
		'page'     => esc_url_raw( $sub->get_meta( 'url' ) ),
		'time'     => current_time( 'mysql' ),
	);
	$id = wp_insert_post( array( 'post_type' => 'flab_request', 'post_status' => 'private', 'post_title' => ( $data['brief'] ? 'No website · ' : '' ) . sprintf( '%s · %s · %s', $data['name'], $data['city'], $data['ref'] ?: 'Intake' ) ) );
	if ( $id && ! is_wp_error( $id ) ) {
		foreach ( $data as $k => $v ) {
			update_post_meta( $id, '_flab_' . $k, $v );
		}
	}
	$hook = flab_opt( 'webhook' );
	if ( $hook ) {
		wp_remote_post( $hook, array( 'blocking' => false, 'timeout' => 3, 'headers' => array( 'Content-Type' => 'application/json' ), 'body' => wp_json_encode( $data ) ) );
	}
	do_action( 'flab_request_received', $data, $id );
} );

/* our markup is already structured: no automatic <p>/<br> around the fields */
add_filter( 'wpcf7_autop_or_not', function ( $autop ) {
	$cf = function_exists( 'wpcf7_get_current_contact_form' ) ? wpcf7_get_current_contact_form() : null;
	return ( $cf && (int) $cf->id() === (int) get_option( 'flab_cf7_id' ) ) ? false : $autop;
} );

/* city and location from the visitor's IP before Contact Form 7 builds the mail, so [city] and [location] are filled */
add_filter( 'wpcf7_posted_data', function ( $d ) {
	if ( ! is_array( $d ) || ! array_key_exists( 'your-name', $d ) || ! array_key_exists( 'city', $d ) ) {
		return $d;
	}
	$f = flab_geo_fill( array( 'city' => is_array( $d['city'] ) ? reset( $d['city'] ) : (string) $d['city'], 'location' => (string) ( $d['location'] ?? '' ) ) );
	$d['city']     = $f['city'];
	$d['location'] = $f['location'] ?? '';
	return $d;
} );
