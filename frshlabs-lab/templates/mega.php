<?php
/* Services menu (decision 276): hovering "Services" opens a full-page bento of the seven services.
   Plain name first, one line on what it does, what's included, then the element symbol and its specimen. */
defined( 'ABSPATH' ) || exit;
$flab_mg = array(
	array( 'dm', 'Dm', 'Digital Marketing', '/marketing/', 'Strategy and campaigns that put your brand in front of the right audience.', array( 'Strategy', 'Social media', 'Influencer marketing', 'Paid ads', 'Analytics' ) ),
	array( 'lg', 'Lg', 'Lead Generation', '/lead-generation/', 'Campaigns that turn searches and clicks into calls and form fills.', array( 'Pay-per-call', 'PPC', 'SEM', 'SMS' ) ),
	array( 'se', 'Se', 'SEO', '/search-engine-optimization/', 'Rank higher on Google and grow organic traffic.', array( 'Keyword research', 'On-page', 'Technical audits', 'Link building' ) ),
	array( 'wd', 'Wd', 'Web Design', '/web-design/', 'Sites that look sharp, load fast and are easy to update.', array( 'UX/UI', 'Development', 'CMS' ) ),
	array( 'br', 'Br', 'Branding', '/brand-creation/', 'Strategy, identity and voice that make your brand memorable.', array( 'Logo', 'Type and color', 'Voice', 'Print' ) ),
	array( 'av', 'Av', 'Advertising', '/contact/', 'Campaigns online and off, from Google, Meta and TikTok to billboards, built to turn spend into revenue.', array( 'Google Ads', 'Meta Ads', 'TikTok Ads', 'Billboards', 'Out-of-home', 'Print and radio' ) ),
	array( 'ec', 'Ec', 'Ecommerce', '/ecommerce/', 'Stores and sales channels built to convert.', array( 'Shopify', 'Klaviyo', 'Google Shopping', 'Amazon and Walmart', 'TikTok Shop' ) ),
	array( 'ad', 'Ad', 'App Development', '/app-development/', 'iOS, Android and web apps that automate manual work.', array( 'iOS and Android', 'React Native', 'Web apps', 'App store launch' ) ),
	array( 'vd', 'Vd', 'Videography', '/contact/', 'Brand films, product videos and social cuts, shot and edited for every channel.', array( 'Brand films', 'Product video', 'Social content', 'Editing' ) ),
);
$flab_sp = flab_specimens();
?>
<div class="mega" id="mega" role="region" aria-label="Services" hidden>
<nav class="mg-links" aria-label="Pages"><a href="<?php echo esc_url( home_url( '/about-us/' ) ); ?>">About Us</a><a href="<?php echo esc_url( home_url( '/blog/' ) ); ?>">Blog</a><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact</a><a href="tel:<?php echo esc_attr( flab_tel() ); ?>"><?php echo esc_html( flab_opt( 'phone' ) ); ?></a></nav>
<div class="mg-grid">
<?php foreach ( $flab_mg as $i => $m ) : ?>
<a class="mg-t mg-<?php echo esc_attr( $m[0] ); ?>" data-k="<?php echo esc_attr( $m[0] ); ?>" href="<?php echo esc_url( home_url( $m[3] ) ); ?>">
<?php if ( isset( $flab_sp[ $m[0] ] ) ) : ?><img class="pt-img" src="<?php echo esc_url( FLAB_URL . 'assets/img/specimens/' . $flab_sp[ $m[0] ][0] . '.svg' ); ?>" alt="<?php echo esc_attr( $flab_sp[ $m[0] ][1] ); ?>" width="300" height="324" loading="lazy" decoding="async"><?php endif; ?>
<span class="mg-top"><span class="mg-n"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><span class="mg-sy" aria-hidden="true"><?php echo esc_html( $m[1] ); ?></span></span>
<span class="mg-bd"><span class="mg-nm"><?php echo esc_html( $m[2] ); ?></span><span class="mg-d"><?php echo esc_html( $m[4] ); ?></span><span class="mg-in"><?php foreach ( $m[5] as $x ) : ?><span><?php echo esc_html( $x ); ?></span><?php endforeach; ?></span></span>
<span class="mg-go"><i aria-hidden="true"></i>Explore</span>
</a>
<?php endforeach; ?>
<a class="mg-t mg-test" href="<?php echo esc_url( home_url( '/#audits' ) ); ?>" data-test="1"><span class="mg-top"><span class="mg-n">00</span></span><span class="mg-bd"><span class="mg-nm">Not sure what you need?</span><span class="mg-d">Run the free lab test on your website and see which services would help most.</span></span><span class="mg-go"><i aria-hidden="true"></i>Free marketing audit</span></a>
</div>
<div class="mg-dock"><a class="mg-dtest" href="<?php echo esc_url( home_url( '/#audits' ) ); ?>" data-test="1"><b>Not sure what you need?</b><span>Free marketing audit</span></a><a class="mg-dph" href="tel:<?php echo esc_attr( flab_tel() ); ?>"><?php echo esc_html( flab_opt( 'phone' ) ); ?></a></div>
</div>
