<?php /* FL-03 · client list as a redacted manifest that declassifies as it scrolls in. */ ?>
<div class="mkick"><div class="mono rd">Declassified cases</div><h2 class="h h2">Brands We've Worked With</h2><p class="m inln">From quick-service food to universities and hospitals, every project starts the same way: with the brand's voice.</p></div>
<div class="mfst" id="files" aria-label="Brands we've worked with">
<div class="mhd"><span class="mono">Brands we've worked with · Client manifest</span><span class="mstamp" aria-hidden="true">Declassified</span></div>
<div class="mrow mcols mono" aria-hidden="true"><span>File</span><span>Client</span><span>Sector</span><span>Status</span></div>
<?php foreach ( flab_clients() as $i => $f ) : $flab_cu = flab_client_url( $f[0] ); $flab_nm = $flab_cu ? '<a class="mlink" href="' . esc_url( $flab_cu ) . '" target="_blank" rel="noopener">' . esc_html( $f[0] ) . '</a>' : esc_html( $f[0] ); ?>
<div class="mrow" style="--d:<?php echo (int) $i; ?>"><span class="mono mfile">FL-<?php echo 101 + $i; ?></span><span class="mnm"><?php if ( ! empty( $f[2] ) ) : ?><img class="mlogo" src="<?php echo esc_url( $f[2] ); ?>" alt="<?php echo esc_attr( $f[0] ); ?> logo" loading="lazy" decoding="async"><span class="mnmt"><?php echo $flab_nm; // phpcs:ignore ?></span><?php else : ?><span class="mnmw"><?php echo $flab_nm; // phpcs:ignore ?></span><?php endif; ?></span><span class="mono msec"><span class="rxb"><?php echo esc_html( $f[1] ); ?></span></span><span class="mono mst rd">Closed · Success</span></div>
<?php endforeach; ?>
</div>
