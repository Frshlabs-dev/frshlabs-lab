<?php /* Research findings as the click-to-open bento with folder tabs. */
$arrow = '<svg viewBox="0 0 12 12"><path d="M1 6h10M7 2l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.4"/></svg>'; ?>
<section data-l="FL-06 · Research findings" id="story" class="lt pc sp">
<div class="row" style="justify-content:space-between;align-items:baseline"><span class="mono rd">FL-06 · Research findings</span><span class="mono">Lab studies · 06 published</span></div>
<h2 class="h h2">How We Think About Digital Marketing</h2><p class="m inln">The ideas behind the work.</p>
<div class="x" id="root">
<div class="stage" id="stage">
<?php $flab_fs = flab_findings(); if ( flab_ctx( 'tag' ) ) { $flab_t = flab_ctx( 'tag' ); usort( $flab_fs, function ( $a, $b ) use ( $flab_t ) { return ( $b[5] === $flab_t ) - ( $a[5] === $flab_t ); } ); } foreach ( $flab_fs as $i => $c ) : $sv = flab_service_link( $c[5] ); ?>
<article class="bc fl-ink<?php echo 0 === $i ? ' big' : ''; ?>"><div class="L"><div class="blbl"><span class="mono">Study <?php echo esc_html( $c[1] ); ?> · 0<?php echo $i + 1; ?>/06</span><span class="stamp">Study</span></div><div class="bvz" data-s="fx<?php echo $i; ?>"></div><div class="bbd"><h3 class="h"><?php echo esc_html( $c[0] ); ?></h3><div class="key"><?php echo esc_html( $c[4] ); ?></div><div class="full"><p><?php echo esc_html( $c[3] ); ?></p><div class="finv"><?php echo esc_html( $c[4] ); ?></div></div></div><a class="bgo" href="<?php echo esc_url( home_url( $sv[1] ) ); ?>"><span class="t"><small class="bgk" aria-hidden="true"></small>Learn more about <?php echo esc_html( $sv[0] ); ?></span><span class="ar"><?php echo $arrow; // phpcs:ignore ?></span></a></div><div class="T" aria-hidden="true"><span class="n">0<?php echo $i + 1; ?></span><span class="tt"><?php echo esc_html( $c[0] ); ?></span><span class="ar"></span></div></article>
<?php endforeach; ?>
</div>
</div>
</section>
