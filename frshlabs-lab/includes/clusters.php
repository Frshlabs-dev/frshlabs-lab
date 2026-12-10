<?php
/**
 * Topic clusters: 6 articles per service page, imported as drafts with Rank Math meta.
 */
defined( 'ABSPATH' ) || exit;

function flab_clusters_data() {
	static $d = null;
	if ( null === $d ) {
		$d = json_decode( (string) file_get_contents( FLAB_DIR . 'includes/clusters.json' ), true );
		$d = is_array( $d ) ? $d : array();
		/* Spanish articles come after the English ones, so each can link to its English version (_flab_tr) */
		$f = FLAB_DIR . 'includes/clusters-es.json';
		if ( file_exists( $f ) ) {
			$es = json_decode( (string) file_get_contents( $f ), true );
			$d  = array_merge( $d, is_array( $es ) ? $es : array() );
		}
	}
	return $d;
}

function flab_cluster_post( $slug ) {
	$q = get_posts( array( 'name' => $slug, 'post_type' => 'post', 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids' ) );
	return $q ? (int) $q[0] : 0;
}

function flab_cluster_import( $only = '' ) {
	$made = 0;
	$cats = array();
	foreach ( flab_clusters_data() as $a ) {
		if ( $only && $only !== $a['svc'] ) {
			continue;
		}
		if ( flab_cluster_post( $a['slug'] ) ) {
			continue;
		}
		list( $cs, $cn ) = $a['cat'];
		if ( ! isset( $cats[ $cs ] ) ) {
			$t = get_term_by( 'slug', $cs, 'category' );
			if ( ! $t ) {
				$r = wp_insert_term( $cn, 'category', array( 'slug' => $cs ) );
				$cats[ $cs ] = is_wp_error( $r ) ? 0 : (int) $r['term_id'];
			} else {
				$cats[ $cs ] = (int) $t->term_id;
			}
		}
		$GLOBALS['flab_no_es'] = 1;
		$html = str_replace( '{{home}}', untrailingslashit( home_url() ), $a['html'] );
		unset( $GLOBALS['flab_no_es'] );
		$id   = wp_insert_post( wp_slash( array(
			'post_type'     => 'post',
			'post_status'   => 'draft',
			'post_title'    => $a['title'],
			'post_name'     => $a['slug'],
			'post_content'  => $html,
			'post_excerpt'  => $a['desc'],
			'post_category' => $cats[ $cs ] ? array( $cats[ $cs ] ) : array(),
		) ), true );
		if ( is_wp_error( $id ) || ! $id ) {
			continue;
		}
		update_post_meta( $id, 'rank_math_focus_keyword', $a['kw'] );
		update_post_meta( $id, 'rank_math_title', $a['title'] );
		update_post_meta( $id, 'rank_math_description', $a['desc'] );
		update_post_meta( $id, '_flab_cluster', $a['svc'] );
		if ( ! empty( $a['lang'] ) && 'es' === $a['lang'] ) {
			update_post_meta( $id, '_flab_lang', 'es' );
			$en = ! empty( $a['en'] ) ? flab_cluster_post( $a['en'] ) : 0;
			if ( $en ) {
				update_post_meta( $id, '_flab_tr', $en );
			}
		}
		if ( ! empty( $a['pillar'] ) ) {
			update_post_meta( $id, 'rank_math_pillar_content', 'on' );
		}
		$made++;
	}
	return $made;
}

add_action( 'admin_menu', function () {
	add_management_page( 'FrshLabs articles', 'FrshLabs articles', 'manage_options', 'flab-clusters', 'flab_clusters_page' );
} );

add_action( 'admin_post_flab_clusters_import', function () {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( 'Not allowed.' );
	}
	check_admin_referer( 'flab_clusters_import' );
	$svc = isset( $_POST['svc'] ) ? sanitize_key( wp_unslash( $_POST['svc'] ) ) : '';
	$n   = flab_cluster_import( $svc );
	wp_safe_redirect( admin_url( 'tools.php?page=flab-clusters&made=' . $n ) );
	exit;
} );

function flab_clusters_page() {
	$data = flab_clusters_data();
	$by   = array();
	foreach ( $data as $a ) {
		$by[ $a['svc'] ][] = $a;
	}
	$left = 0;
	foreach ( $data as $a ) {
		$left += flab_cluster_post( $a['slug'] ) ? 0 : 1;
	}
	echo '<div class="wrap" style="text-align:left"><h1>FrshLabs articles</h1>';
	if ( isset( $_GET['made'] ) ) {
		echo '<div class="notice notice-success"><p>' . (int) $_GET['made'] . ' drafts created.</p></div>';
	}
	echo '<p>' . count( $data ) . ' articles (English and Spanish), 6 per service page in each language. Spanish articles are linked to their English versions. Each is created as a draft with its category, focus keyword, SEO title and description set in Rank Math. Existing posts with the same slug are skipped.</p>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	wp_nonce_field( 'flab_clusters_import' );
	echo '<input type="hidden" name="action" value="flab_clusters_import">';
	submit_button( $left ? 'Import ' . $left . ' articles as drafts' : 'All articles imported', 'primary', 'submit', true, $left ? array() : array( 'disabled' => 'disabled' ) );
	echo '</form>';
	foreach ( $by as $svc => $list ) {
		echo '<h2>/' . esc_html( $svc ) . '/</h2><table class="widefat striped"><thead><tr><th>Article</th><th>Language</th><th>Focus keyword</th><th>Status</th></tr></thead><tbody>';
		foreach ( $list as $a ) {
			$id = flab_cluster_post( $a['slug'] );
			$st = $id ? '<a href="' . esc_url( get_edit_post_link( $id ) ) . '">' . esc_html( get_post_status( $id ) ) . '</a>' : 'Not imported';
			echo '<tr><td>' . esc_html( $a['title'] ) . ( $a['pillar'] ? ' <strong>(guide)</strong>' : '' ) . '</td><td>' . ( ! empty( $a['lang'] ) && 'es' === $a['lang'] ? 'Español' : 'English' ) . '</td><td>' . esc_html( $a['kw'] ) . '</td><td>' . $st . '</td></tr>';
		}
		echo '</tbody></table>';
	}
	echo '</div>';
}
