<?php defined('ABSPATH')||exit; ?>
<section data-l="FL-07 · Lab notes" id="board" class="lt sp">
<div class="mono rd">FL-07 · Lab notes</div><div class="hd"><h2 class="h h2"><?php echo esc_html( flab_ctx( 'notestitle' ) ?: 'Digital Marketing Insights' ); ?></h2><a class="mono incta" href="<?php $flab_bc = (array) flab_ctx( 'board' ); $flab_bt = ! empty( $flab_bc['category_name'] ) ? get_category_by_slug( $flab_bc['category_name'] ) : null; echo esc_url( $flab_bt ? get_category_link( $flab_bt ) : ( get_option('page_for_posts')?get_permalink(get_option('page_for_posts')):home_url('/blog/') ) ); ?>">Read more insights <span aria-hidden="true">→</span></a></div><p class="m inln">What we're learning about search, ads and ecommerce, written up for you.</p><p class="mono inhint">Hover a note to read the excerpt</p>
<?php flab_board(); ?>
</section>
