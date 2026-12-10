<?php /* FL-07 · FAQ as intercepted calls (wiretap). Answers are real text in the page for SEO; FAQPage schema stays in schema.php. */ ?>
<section data-l="FL-05 · Intercepted calls" id="faq" class="dk sp" style="overflow:hidden">
<div id="fbg" aria-hidden="true" style="position:absolute;inset:0;opacity:.22"></div>
<div class="whead"><div class="mono rd">FL-05 · Intercepted calls · Top secret</div><h2 class="h h2"><?php echo esc_html( flab_ctx( 'faqtitle' ) ?: 'Digital Marketing Agency FAQs' ); ?></h2><p class="m">We tapped the line. These are the questions people keep calling Google about. Pick a call to hear the recording and read the transcript.</p></div>
<div class="wtap" id="wtap">
<div class="wdeck fl-ink" aria-live="polite">
<div class="wtop"><span class="mono wrec"><i></i>Live intercept</span><span class="mono" id="wcall">Line 07 · Standby</span></div>
<div class="wreels" aria-hidden="true"><span class="reel"></span><span class="wtape"></span><span class="reel"></span></div>
<canvas class="wwave" id="wwave" aria-hidden="true"></canvas>
<div class="wtime mono"><span id="wtc">00:00</span><span id="wtd">00:00</span></div>
<div class="wcap"><div class="mono wwho" id="wwho">Transcript</div><p class="wq" id="wq">Select a call to start the playback.</p></div>
<div class="wctl"><button type="button" class="wnav" id="wprev" aria-label="Previous call" disabled><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg></button><button type="button" class="wbtn" id="wplay" aria-label="Play"><svg viewBox="0 0 24 24" class="ip"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><svg viewBox="0 0 24 24" class="ipa"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg></button><button type="button" class="wnav" id="wnext" aria-label="Next call"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg></button></div>
<button type="button" class="mono wauto" id="wauto" role="switch" aria-checked="true"><span class="wsw" aria-hidden="true"><i></i></span>Autoplay</button>
</div>
<ol class="wlog" aria-label="Call log">
<?php $flab_calls = flab_call_audio(); foreach ( flab_faqs() as $i => $f ) : $flab_ca = $flab_calls[ $i ] ?? null; if ( $flab_ca ) { $sec = (int) ceil( $flab_ca['d'] ); } $sec = $flab_ca ? (int) ceil( $flab_ca['d'] ) : max( 6, (int) round( ( str_word_count( $f[0] ) + str_word_count( $f[1] ) ) / 2.55 + 1 ) ); ?>
<li class="fl-ink"><button type="button" class="wcallb" aria-expanded="false" aria-controls="wans-<?php echo (int) $i; ?>" data-i="<?php echo (int) $i; ?>" data-d="<?php echo (int) $sec; ?>"<?php if ( $flab_ca ) : ?> data-audio="<?php echo esc_url( $flab_ca['u'] ); ?>" data-qend="<?php echo esc_attr( $flab_ca['q'] ); ?>"<?php endif; ?>><span class="mono wn">Call <?php echo str_pad( $i + 1, 3, '0', STR_PAD_LEFT ); ?></span><span class="mono wdur"><?php echo esc_html( gmdate( 'i:s', $sec ) ); ?></span><span class="wqt"><?php echo esc_html( $f[0] ); ?></span><span class="wpl" aria-hidden="true">▶</span></button><div class="wans" id="wans-<?php echo (int) $i; ?>"><?php echo esc_html( $f[1] ); ?></div></li>
<?php endforeach; ?>
<li class="wyou"><span class="mono wn">Call <?php echo str_pad( count( flab_faqs() ) + 1, 3, '0', STR_PAD_LEFT ); ?> · Unanswered</span><span class="wqt">Got a question that isn't on tape?</span><a class="lr go" href="#hello"><i></i>Let's Talk</a></li>
</ol>
</div>
</section>
