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
	array( 'av', 'Av', 'Advertising', '/advertising/', 'Campaigns online and off, from Google, Meta and TikTok to billboards, built to turn spend into revenue.', array( 'Google Ads', 'Meta Ads', 'TikTok Ads', 'Billboards', 'Out-of-home', 'Print and radio' ) ),
	array( 'ec', 'Ec', 'Ecommerce', '/ecommerce/', 'Stores and sales channels built to convert.', array( 'Shopify', 'Klaviyo', 'Google Shopping', 'Amazon and Walmart', 'TikTok Shop' ) ),
	array( 'ad', 'Ad', 'App Development', '/app-development/', 'iOS, Android and web apps that automate manual work.', array( 'iOS and Android', 'React Native', 'Web apps', 'App store launch' ) ),
	array( 'vd', 'Vd', 'Videography', '/videography/', 'Brand films, product videos and social cuts, shot and edited for every channel.', array( 'Brand films', 'Product video', 'Social content', 'Editing' ) ),
);
$flab_sp = flab_specimens();
$flab_ic = array(
	'dm' => '<path d="M8 20v8h6l12 8V12l-12 8H8z"/><path class="r" d="M32 18c3 2 3 10 0 12"/><path d="M36 14c6 4 6 16 0 20"/><path d="M14 28l3 10h5l-3-10"/>',
	'lg' => '<path d="M6 10h36l-14 16v12l-8 4V26z"/><circle class="rf" cx="24" cy="15" r="2.6"/>',
	'se' => '<circle cx="20" cy="20" r="11"/><path d="M28 28l12 12"/><path class="r" d="M14 24v-4M20 24v-8M26 24v-6"/>',
	'wd' => '<rect x="5" y="9" width="38" height="30" rx="3"/><path d="M5 16h38"/><circle class="rf" cx="10" cy="12.5" r="1.4"/><path class="r" d="M11 23h14M11 29h22"/>',
	'br' => '<path d="M24 6l14 14-14 22L10 20z"/><path d="M24 6v20"/><circle class="rf" cx="24" cy="26" r="3"/>',
	'av' => '<rect x="6" y="8" width="36" height="20" rx="2"/><path class="r" d="M11 14h16M11 20h22"/><path d="M24 28v12M16 40h16"/>',
	'ec' => '<path d="M10 16h28l-3 24H13z"/><path d="M18 16v-3a6 6 0 0112 0v3"/><path class="r" d="M18 26l4 4 8-8"/>',
	'ad' => '<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M14 11h20M14 36h20"/><rect class="r" x="18" y="16" width="12" height="14" rx="1"/>',
	'vd' => '<rect x="5" y="14" width="28" height="22" rx="3"/><path d="M33 22l10-6v18l-10-6"/><circle class="rf" cx="11" cy="20" r="2"/>',
	'test' => '<circle cx="24" cy="24" r="17"/><path class="r" d="M24 7a17 17 0 0117 17"/><path d="M20 20a4 4 0 117 3c-2 1.4-3 2.2-3 4.5"/><circle class="f" cx="24" cy="32.5" r="1.4"/>',
);

?>
<div class="mega" id="mega" role="region" aria-label="Services" hidden>
<nav class="mg-links" aria-label="Pages"><a href="<?php echo esc_url( home_url( '/about-us/' ) ); ?>">About Us</a><a href="<?php echo esc_url( home_url( '/blog/' ) ); ?>">Blog</a><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact</a><a href="tel:<?php echo esc_attr( flab_tel() ); ?>"><?php echo esc_html( flab_opt( 'phone' ) ); ?></a></nav>
<div class="mg-grid">
<?php foreach ( $flab_mg as $i => $m ) : ?>
<a class="mg-t mg-<?php echo esc_attr( $m[0] ); ?>" data-k="<?php echo esc_attr( $m[0] ); ?>" href="<?php echo esc_url( home_url( $m[3] ) ); ?>">
<svg class="mg-ic" viewBox="0 0 48 48" role="img" aria-label="<?php echo esc_attr( $m[2] . ' icon' ); ?>"><title><?php echo esc_html( $m[2] . ' icon' ); ?></title><?php echo $flab_ic[ $m[0] ]; // phpcs:ignore ?></svg>
<span class="mg-top"><span class="mg-n"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><span class="mg-sy" aria-hidden="true"><?php echo esc_html( $m[1] ); ?></span></span>
<span class="mg-bd"><span class="mg-nm"><?php echo esc_html( $m[2] ); ?></span><span class="mg-d"><?php echo esc_html( $m[4] ); ?></span><span class="mg-in"><?php foreach ( $m[5] as $x ) : ?><span><?php echo esc_html( $x ); ?></span><?php endforeach; ?></span></span>
<span class="mg-go"><i aria-hidden="true"></i>Explore</span>
</a>
<?php endforeach; ?>
<a class="mg-t mg-test" href="<?php echo esc_url( home_url( '/#audits' ) ); ?>" data-test="1"><span class="mg-top"><span class="mg-n">00</span></span><svg class="mg-ic" viewBox="0 0 48 48" role="img" aria-label="Free marketing audit icon"><title>Free marketing audit icon</title><?php echo $flab_ic['test']; // phpcs:ignore ?></svg><span class="mg-bd"><span class="mg-nm">Not sure what you need?</span><span class="mg-d">Run the free lab test on your website and see which services would help most.</span></span><span class="mg-go"><i aria-hidden="true"></i>Free marketing audit</span></a>
</div>
<div class="mg-dock"><a class="mg-dtest" href="<?php echo esc_url( home_url( '/#audits' ) ); ?>" data-test="1"><b>Not sure what you need?</b><span>Free marketing audit</span></a><a class="mg-dph" href="tel:<?php echo esc_attr( flab_tel() ); ?>"><?php echo esc_html( flab_opt( 'phone' ) ); ?></a></div>
</div>
