<?php
/* Lab note (single post): the article on white paper, then related notes and the home sections. */
defined( 'ABSPATH' ) || exit;
the_post();
$flab_id   = get_the_ID();
$flab_cats = get_the_category( $flab_id );
$flab_c    = $flab_cats ? $flab_cats[0] : null;
$GLOBALS['flab_ctx'] = array(
	'faqs'       => flab_blog_faqs(),
	'faqtitle'   => 'Lab notes FAQs',
	'notestitle' => 'Keep reading',
	'board'      => array_filter( array( 'cat' => $flab_c ? $flab_c->term_id : 0, 'post__not_in' => array( $flab_id ) ) ),
);
list( $flab_body, $flab_toc ) = flab_toc( apply_filters( 'the_content', get_the_content() ) );
/* the free audit, offered after the second section */
$flab_cta = flab_audit_card();
$flab_n   = 0;
$flab_body = preg_replace_callback( '#<h2 #', function ( $m ) use ( &$flab_n, $flab_cta ) {
	$flab_n++;
	return 3 === $flab_n ? $flab_cta . $m[0] : $m[0];
}, $flab_body );
if ( $flab_n < 3 ) {
	$flab_body .= $flab_cta;
}
$flab_blog = get_option( 'page_for_posts' ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/blog/' );
$flab_url  = rawurlencode( get_permalink() );
$flab_tt   = rawurlencode( get_the_title() );
include FLAB_DIR . 'templates/parts/doc-open.php';
include FLAB_DIR . 'templates/parts/nav.php';
?>
<section data-l="FL-07 · Lab note" id="note" class="dk sp" data-nostage>
<div class="mono svcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a> / <a href="<?php echo esc_url( $flab_blog ); ?>">Lab notes</a><?php if ( $flab_c ) : ?> / <a href="<?php echo esc_url( get_category_link( $flab_c ) ); ?>" class="rd"><?php echo esc_html( $flab_c->name ); ?></a><?php endif; ?></div>
<div class="artg">
<aside class="artr">

<?php if ( $flab_toc ) : ?><div class="mono">Contents</div><ul><?php foreach ( $flab_toc as $t ) : ?><li><a href="#<?php echo esc_attr( $t[0] ); ?>"><?php echo esc_html( $t[1] ); ?></a></li><?php endforeach; ?></ul><?php endif; ?>
<div class="mono">Written by</div><p>The FrshLabs team</p>
<div class="mono">Share</div><p class="artsh"><a href="https://x.com/intent/post?url=<?php echo esc_attr( $flab_url ); ?>&text=<?php echo esc_attr( $flab_tt ); ?>" target="_blank" rel="noopener">X</a><a href="https://www.linkedin.com/sharing/share-offsite/?url=<?php echo esc_attr( $flab_url ); ?>" target="_blank" rel="noopener">LinkedIn</a><button type="button" class="artcp" data-u="<?php echo esc_url( get_permalink() ); ?>">Copy link</button></p>
<?php flab_side_form( $flab_c ? $flab_c->slug : '' ); ?>
</aside>
<article class="art">
<div class="mono rd artm"><?php echo esc_html( ( $flab_c ? $flab_c->name . ' · ' : '' ) . get_the_date( 'M j, Y' ) . ' · ' . flab_read_minutes() . ' min read' ); ?></div>
<h1 class="h artt"><?php the_title(); ?></h1>
<?php if ( has_post_thumbnail() ) : ?><figure class="artf"><?php the_post_thumbnail( 'large' ); ?></figure><?php endif; ?>
<div class="artb"><?php echo $flab_body; // phpcs:ignore ?></div>
</article>

</div>
</section>

<?php include FLAB_DIR . 'templates/parts/lab-notes.php'; ?>

<?php include FLAB_DIR . 'templates/audits.php'; ?>

<section data-l="FL-02 · Active case files" id="services" class="lt sp">
<div class="mono rd">FL-02 · Active case files</div>
<div class="svhd"><h2 class="svl">Digital Marketing Agency Services</h2></div>
<?php echo flab_services_folders_markup(); // phpcs:ignore ?>
</section>

<?php include FLAB_DIR . 'templates/wiretap.php'; ?>


<?php include FLAB_DIR . 'templates/parts/intake.php'; ?>

<?php include FLAB_DIR . 'templates/parts/footer.php'; ?>
</div>
<?php flab_side_js(); ?>
<script data-flab-inline>document.addEventListener('click',function(e){var b=e.target.closest('.artcp');if(!b)return;navigator.clipboard&&navigator.clipboard.writeText(b.dataset.u).then(function(){b.textContent='Copied'})});</script>
<?php include FLAB_DIR . 'templates/parts/doc-close.php'; ?>
