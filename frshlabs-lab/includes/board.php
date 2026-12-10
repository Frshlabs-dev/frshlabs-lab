<?php
defined( 'ABSPATH' ) || exit;

/** FL-06 lab board: latest 3 posts as pinned sticky notes (hover shows the excerpt). */
function flab_board( $args = array() ) {
	$q = new WP_Query( array_merge( array(
		'post_type'           => 'post',
		'posts_per_page'      => 3,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	), (array) flab_ctx( 'board' ), $args ) );
	/* On a service page, the cluster's main guide leads: it links to every other article in the cluster. */
	$flab_b = (array) flab_ctx( 'board' );
	if ( ! empty( $flab_b['category_name'] ) && empty( $args ) ) {
		$pil = get_posts( array( 'post_type' => 'post', 'category_name' => $flab_b['category_name'], 'meta_key' => 'rank_math_pillar_content', 'meta_value' => 'on', 'numberposts' => 1, 'fields' => 'ids' ) );
		if ( $pil ) {
			$rest = get_posts( array( 'post_type' => 'post', 'category_name' => $flab_b['category_name'], 'post__not_in' => $pil, 'numberposts' => 2, 'fields' => 'ids', 'ignore_sticky_posts' => true ) );
			$q    = new WP_Query( array( 'post_type' => 'post', 'post__in' => array_merge( $pil, $rest ), 'orderby' => 'post__in', 'posts_per_page' => 3, 'ignore_sticky_posts' => true, 'no_found_rows' => true ) );
		}
	}
	if ( ! $q->have_posts() && flab_ctx( 'board' ) ) {
		$q = new WP_Query( array_merge( array( 'post_type' => 'post', 'posts_per_page' => 3, 'ignore_sticky_posts' => true, 'no_found_rows' => true ), $args ) );
	}
	if ( ! $q->have_posts() ) {
		return;
	}
	$rot = array( '-2.5', '1.8', '-1' );
	$i   = 0;
	echo '<div class="nbd">';
	while ( $q->have_posts() ) {
		$q->the_post();
		$id    = get_the_ID();
		$cats  = get_the_category( $id );
		$tags  = wp_get_post_tags( $id, array( 'fields' => 'names' ) );
		$ex    = wp_trim_words( wp_strip_all_tags( get_the_excerpt() ), 22, '…' );
		$cls   = is_sticky( $id ) ? 'nt red' : ( 1 === $i % 2 ? 'nt alt' : 'nt' );
		printf(
			'<article class="%1$s" style="--r:%2$sdeg">%3$s<span class="st">%4$s</span><div class="dt"><time datetime="%5$s">%6$s</time> · %7$s</div><h3><a href="%8$s">%9$s</a></h3><p class="ex">%10$s</p><a class="rl" href="%8$s" tabindex="-1" aria-hidden="true">Read more: %9$s →</a></article>',
			esc_attr( $cls ),
			esc_attr( $rot[ $i % 3 ] ),
			0 === $i ? '<span class="new">NEW</span>' : '',
			esc_html( $cats ? $cats[0]->name : 'Lab note' ),
			esc_attr( get_the_date( 'c' ) ),
			esc_html( get_the_date( 'M j, Y' ) ),
			esc_html( $tags ? $tags[0] : 'All markets' ),
			esc_url( get_permalink() ),
			esc_html( get_the_title() ),
			esc_html( $ex )
		);
		$i++;
	}
	wp_reset_postdata();
	echo '</div>';
}
