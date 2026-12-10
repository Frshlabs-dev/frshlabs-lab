<?php
/**
 * Service pages and blog pages built from the home page sections.
 * Service pages: any page whose slug matches a case file below gets the service template.
 * Blog: the posts page, category archives and single posts use the lab notes templates.
 */
defined( 'ABSPATH' ) || exit;

/** Case files that have a service page, keyed by page slug. [file no., title, kicker, tag for findings, intake checkbox, lead, body, method, deliverables, faqs] */
function flab_service_files() {
	return apply_filters( 'flab_service_files', array(
		'marketing'                  => array(
			'no' => 'EXP-01', 'k' => 0, 'title' => 'Digital Marketing', 'label' => 'Voice', 'tag' => 'Marketing', 'svc' => 'Digital Marketing', 'cat' => 'digital-marketing',
			'lead' => "Leverage your brand's voice through our digital marketing agency services.",
			'body' => "Your voice has to cut through the noise in your industry. We define who you're talking to, then build the touchpoints that reach them: social, influencer marketing, email and content. Each one is designed to make people feel something, and each one shows us how people respond, so the next one works better.",
			'method' => array( array( 'Listen', 'Audience, rivals, voice' ), array( 'Plan', 'Channels and calendar' ), array( 'Make', 'Content people share' ), array( 'Measure', 'Monthly report, next moves' ) ),
			'get' => array( 'Social media management', 'Influencer marketing', 'Email and SMS campaigns', 'Content calendar', 'Monthly performance report' ),
			'faqs' => array(
				array( 'Which channels should my business be on?', 'The ones your customers already use. We start with an audit of where your audience spends time and where your competitors get attention, then focus your budget on two or three channels instead of spreading it thin.' ),
				array( 'Do you create the content or do we?', 'We do. Strategy, copy, design, video and scheduling are handled by our team. You approve the calendar each month and can add your own posts any time.' ),
				array( 'Can you run campaigns in English and Spanish?', 'Yes. We write campaigns in both languages from the start, so each version sounds native rather than translated.' ),
				array( 'How do I know if it is working?', 'Every month you get a report on reach, engagement, leads and sales by channel, with what we will change next month and why.' ),
			),
		),
		'lead-generation'            => array(
			'no' => 'EXP-02', 'k' => 1, 'title' => 'Lead Generation', 'label' => 'Funnel', 'tag' => 'Marketing', 'svc' => 'Digital Marketing', 'cat' => 'lead-generation',
			'lead' => 'Qualified leads, delivered directly to your business.',
			'body' => "We use pay-per-call ads, PPC, search engine marketing and SMS to reach people at the moment they're looking, and send them to you as calls, visits and form fills. We watch every campaign and move budget toward the ones bringing in the best leads.",
			'method' => array( array( 'Target', 'Who is ready to buy' ), array( 'Launch', 'Calls, PPC, SMS' ), array( 'Qualify', 'Track every lead' ), array( 'Shift', 'Budget to winners' ) ),
			'get' => array( 'Pay-per-call campaigns', 'Google and Bing PPC', 'Landing pages built to convert', 'Call tracking and recording', 'Weekly lead report' ),
			'faqs' => array(
				array( 'What counts as a qualified lead?', 'We agree on it with you before launch: location, service, budget and how they contacted you. Only leads that meet that definition count toward results.' ),
				array( 'How fast do leads start coming in?', 'Paid campaigns usually bring the first calls and forms within the first two weeks. We then spend the first month finding which ads and keywords bring the best ones.' ),
				array( 'Do I need a new website?', 'Not always. We often build focused landing pages for each campaign, which convert better than a general home page.' ),
				array( 'How much should I spend on ads?', 'It depends on your market and what a customer is worth to you. We give you a starting budget based on real cost-per-lead data from your area and adjust it from the results.' ),
			),
		),
		'search-engine-optimization' => array(
			'no' => 'EXP-03', 'k' => 2, 'title' => 'Search Engine Optimization (SEO)', 'label' => 'Rank', 'tag' => 'SEO', 'svc' => 'SEO', 'cat' => 'seo',
			'lead' => 'SEO is the art and science of showing up when people search.',
			'body' => 'We start with a technical audit and keyword research, fix what stops search engines from reading your site, then build the content and links that earn rankings. Every month you see where you rank and what that traffic brought in.',
			'method' => array( array( 'Audit', 'Crawl, speed, index' ), array( 'Research', 'Keywords that buy' ), array( 'Build', 'Content and links' ), array( 'Report', 'Rank, traffic, leads' ) ),
			'get' => array( 'Technical SEO fixes', 'Keyword map for every page', 'Articles written for search', 'Local SEO and Google Business Profile', 'Monthly ranking report' ),
			'faqs' => array(
				array( 'How long does SEO take to work?', 'Technical fixes can lift rankings within weeks. Content and links build over three to six months, and results keep compounding after that.' ),
				array( 'Can you guarantee first place on Google?', 'No one honest can. We commit to the work and the reporting, and show you every month where you rank and what that traffic brought in.' ),
				array( 'Do you do local SEO?', 'Yes. We optimize your Google Business Profile, local pages and listings so you show up in the map results for searches near you.' ),
				array( 'What happens if we stop?', 'The fixes and content stay yours. Rankings may slip slowly if competitors keep investing, which is why most clients keep a lighter monthly plan.' ),
			),
		),
		'web-design'                 => array(
			'no' => 'EXP-04', 'k' => 3, 'title' => 'Web Design', 'label' => 'Wireframe', 'tag' => 'Web Design', 'svc' => 'Web/App Dev.', 'cat' => 'web-design',
			'lead' => 'A great website has visual composition and architecture.',
			'body' => 'It should look pixel perfect, but it also has to work: clear features, a path that guides each visitor to the next step, and pages that load fast on a phone. We build it on a CMS so your team can make changes directly.',
			'method' => array( array( 'Map', 'Pages and user paths' ), array( 'Design', 'Wireframes to final' ), array( 'Build', 'Fast, on a CMS' ), array( 'Launch', 'Test, track, train' ) ),
			'get' => array( 'Custom design, no templates', 'Mobile-first build', 'WordPress or Shopify CMS', 'SEO setup and analytics', 'Training for your team' ),
			'faqs' => array(
				array( 'How long does a website take?', 'Most sites take six to ten weeks from kickoff to launch, depending on the number of pages and features.' ),
				array( 'Can I update the site myself?', 'Yes. We build on a CMS and show your team how to edit pages, add posts and change images without calling us.' ),
				array( 'Will my site work on phones?', 'Every page is designed for phones first and tested on real devices before launch.' ),
				array( 'Do you redesign existing sites?', 'Yes. We start with an audit of what is working on your current site so the redesign keeps your rankings and fixes what is not.' ),
			),
		),
		'brand-creation'             => array(
			'no' => 'EXP-05', 'k' => 4, 'title' => 'Branding', 'label' => 'Identity', 'tag' => 'Branding', 'svc' => 'UI/UX Design', 'cat' => 'branding',
			'lead' => 'Designing a logo is not branding.',
			'body' => "Branding is strategy. It's your logo, words, typefaces, colors, personality, price, customer service and voice working together to say what you stand for. We build that system, in digital and print, so every place people meet you feels like the same brand.",
			'method' => array( array( 'Discover', 'Market and audience' ), array( 'Define', 'Position and voice' ), array( 'Design', 'Logo and system' ), array( 'Roll out', 'Digital and print' ) ),
			'get' => array( 'Brand strategy and positioning', 'Logo and visual identity', 'Voice and messaging guide', 'Brand guidelines', 'Print and digital templates' ),
			'faqs' => array(
				array( 'What is included in a brand identity?', 'Positioning, logo, color, typography, voice and the guidelines that show your team how to use them, plus the first templates you need.' ),
				array( 'Can you refresh our brand without starting over?', 'Yes. We keep what people already recognize and fix what holds the brand back.' ),
				array( 'How many logo options will we see?', 'We present a few distinct directions based on the strategy, then refine the one you choose.' ),
				array( 'Do you name businesses too?', 'Yes. Naming is part of the strategy phase, including checks for domains and trademarks.' ),
			),
		),
		'app-development'            => array(
			'no' => 'EXP-06', 'k' => 5, 'title' => 'App Development', 'label' => 'Device', 'tag' => 'Web Design', 'svc' => 'Web/App Dev.', 'cat' => 'app-development',
			'lead' => 'Apps that automate the work slowing you down.',
			'body' => 'We build native iOS and Android apps, cross-platform React Native apps and progressive web apps. Every build starts with user research so each feature earns its place, and launch includes app store optimization, analytics and the campaigns that bring in your first users.',
			'method' => array( array( 'Research', 'Users and features' ), array( 'Prototype', 'Test before code' ), array( 'Build', 'iOS, Android, web' ), array( 'Launch', 'Stores and first users' ) ),
			'get' => array( 'User research and prototypes', 'iOS and Android apps', 'Progressive web apps', 'App store optimization', 'Analytics and launch campaign' ),
			'faqs' => array(
				array( 'Native or cross-platform?', 'Cross-platform with React Native covers most apps at a lower cost. We recommend native when an app needs heavy device features or top performance.' ),
				array( 'How much does an app cost?', 'It depends on features and platforms. After a short discovery we give you a fixed scope and price for the first version.' ),
				array( 'Who owns the code?', 'You do. The code, accounts and store listings are yours from day one.' ),
				array( 'Do you maintain apps after launch?', 'Yes. We offer monthly plans for updates, fixes and new features as your users ask for them.' ),
			),
		),
		'ecommerce'                  => array(
			'no' => 'EXP-07', 'k' => 6, 'title' => 'Ecommerce Marketing', 'label' => 'Cart', 'tag' => 'Marketing', 'svc' => 'Ecommerce', 'cat' => 'ecommerce',
			'lead' => 'Stores designed around how your customers shop.',
			'body' => 'Clear product pages, fast mobile checkout and the tools behind them for inventory, shipping and invoicing, built on Shopify. Then we connect the channels that grow revenue: Klaviyo email and SMS, Google Shopping, TikTok Shop, Amazon and Walmart.',
			'method' => array( array( 'Store', 'Shopify, built to sell' ), array( 'Connect', 'Marketplaces and feeds' ), array( 'Retain', 'Klaviyo email and SMS' ), array( 'Scale', 'Ads on what sells' ) ),
			'get' => array( 'Shopify store design and build', 'Klaviyo flows and campaigns', 'Google Shopping feeds', 'TikTok Shop, Amazon and Walmart', 'Revenue reporting' ),
			'faqs' => array(
				array( 'Do you only work with Shopify?', 'Shopify is our main platform, and we also connect stores to Amazon, Walmart and TikTok Shop so you sell in more places.' ),
				array( 'Which email flows should every store have?', 'Welcome, abandoned cart, browse abandonment and post-purchase. Together they usually bring in a large share of email revenue.' ),
				array( 'Can you move my store to Shopify?', 'Yes. We migrate products, customers and orders and keep your URLs so you do not lose rankings.' ),
				array( 'How do you measure results?', 'Revenue by channel, conversion rate, average order value and repeat purchase rate, reported every month.' ),
			),
		),
		'advertising'                => array(
			'no' => 'EXP-08', 'k' => 7, 'title' => 'Advertising', 'label' => 'Billboard', 'tag' => 'Marketing', 'svc' => 'Advertising', 'cat' => 'advertising',
			'lead' => 'Spend where your buyers are, and know what every dollar returns.',
			'body' => 'We plan and run advertising online and off: Google, Meta and TikTok campaigns, billboards and out-of-home, print and radio. We test creative and audiences every week and retarget the people who almost bought.',
			'method' => array( array( 'Plan', 'Audience, budget, mix' ), array( 'Create', 'Ads for every format' ), array( 'Launch', 'Online and off' ), array( 'Optimize', 'Budget to what returns' ) ),
			'get' => array( 'Media plan and budget split', 'Ad creative for every format', 'Google, Meta and TikTok campaigns', 'Billboards, print and radio buys', 'Weekly return on ad spend report' ),
			'faqs' => array(
				array( 'How much should I spend on advertising?', 'Start with what a new customer is worth to you and what you can afford to pay for one. We set a test budget from that, then scale the channels that bring customers in below that cost.' ),
				array( 'Do you handle billboards and print, or only online ads?', 'Both. We plan and buy billboards, transit, print and radio alongside Google, Meta and TikTok, so one team manages your whole budget and reporting.' ),
				array( 'How do you track offline ads like billboards?', 'With unique phone numbers, short links, QR codes and offer codes on each placement, plus lift in branded search and direct traffic in the areas where the ads run.' ),
				array( 'Do you make the ads too?', 'Yes. Copy, design, video and audio are made by our team, sized for every placement, and tested against each other each week.' ),
			),
		),
		'videography'                => array(
			'no' => 'EXP-09', 'k' => 8, 'title' => 'Videography', 'label' => 'Reel', 'tag' => 'Marketing', 'svc' => 'Videography', 'cat' => 'videography',
			'lead' => 'Video that moves the way your brand feels.',
			'body' => 'We plan, shoot and edit brand films, product videos and short-form social content, cut for every channel where your customers watch.',
			'method' => array( array( 'Story', 'Idea, script, shot list' ), array( 'Shoot', 'Crew, camera, sound' ), array( 'Edit', 'Cut, color, motion' ), array( 'Deliver', 'Every size, every channel' ) ),
			'get' => array( 'Concept, script and storyboard', 'Shoot day with crew and gear', 'Editing, color and sound', 'Cuts for 16:9, 9:16 and 1:1', 'Captions and thumbnails' ),
			'faqs' => array(
				array( 'How long does a video take to make?', 'Most projects take two to four weeks: about a week for the plan and script, one or two shoot days, and a week or two for editing and revisions.' ),
				array( 'Do you shoot for TikTok and Instagram too?', 'Yes. We plan every shoot so one day of filming gives you a main video plus vertical cuts for TikTok, Reels and Shorts.' ),
				array( 'Do I need to provide locations, actors or gear?', 'No. We can scout locations, cast talent and bring the camera, lighting and sound. If you have a space or team you want on camera, we work with that.' ),
				array( 'How many revisions do I get?', 'Two rounds of edits are included. You review a first cut, we make your changes, then we finish color, sound and captions.' ),
			),
		),
	) );
}

/** FAQs for the lab notes pages. */
function flab_blog_faqs() {
	return apply_filters( 'flab_blog_faqs', array(
		array( 'How often do you publish lab notes?', 'A few times a month. Each note comes from work on real campaigns: what we tested, what worked and the numbers.' ),
		array( 'Can I use these tips without an agency?', 'Yes. Every note is written so you can apply it yourself. If you want help, the free audit shows what to fix first on your site.' ),
		array( 'Do you write in Spanish too?', 'Yes. Notes for Spanish-speaking markets are written in Spanish from the start, not translated.' ),
		array( 'Can I suggest a topic?', "Yes. Send it through the intake form below and we'll answer it in a future note." ),
	) );
}

/** Context for the shared sections on the current page. */
function flab_ctx( $k = null ) {
	$c = isset( $GLOBALS['flab_ctx'] ) ? $GLOBALS['flab_ctx'] : array();
	return null === $k ? $c : ( isset( $c[ $k ] ) ? $c[ $k ] : null );
}

/** The service file for the current page, if any. */
function flab_current_service() {
	if ( ! is_singular( 'page' ) ) {
		return null;
	}
	$slug  = get_post_field( 'post_name', get_queried_object_id() );
	$files = flab_service_files();
	if ( ! isset( $files[ $slug ] ) ) {
		return null;
	}
	$s    = $files[ $slug ] + array( 'slug' => $slug );
	/* case-file facts shown on the hero's closing frame (edit freely) */
	$facts = array(
		'marketing'                  => array( 'Monthly retainer', 'Meta · TikTok · Klaviyo' ),
		'lead-generation'            => array( 'Live in 2 weeks', 'Google Ads · Bing · Call tracking' ),
		'search-engine-optimization' => array( '3 to 6 months', 'Search Console · GA4' ),
		'web-design'                 => array( '6 to 10 weeks', 'WordPress · Shopify' ),
		'brand-creation'             => array( '4 to 8 weeks', 'Digital and print' ),
		'app-development'            => array( '10 to 16 weeks', 'iOS · Android · Web' ),
		'ecommerce'                  => array( '6 to 10 weeks', 'Shopify · WooCommerce' ),
		'advertising'                => array( 'Live in 2 weeks', 'Google · Meta · TikTok · Billboards' ),
		'videography'                => array( '2 to 4 weeks', '4K · 16:9 · 9:16 · 1:1' ),
	);
	$f            = isset( $facts[ $slug ] ) ? $facts[ $slug ] : array( '', '' );
	$s['time']    = $f[0];
	$s['stack']   = $f[1];
	$copy = flab_service_copy();
	if ( isset( $copy[ $slug ] ) ) {
		$c = $copy[ $slug ];
		$s['body'] = $c['intro'] ? $c['intro'] : $s['body'];
		$s['ovh']  = $c['ovh'];
		$s['ov']   = $c['ov'];
		$s['subs'] = $c['subs'];
		$s['faqs'] = $c['faqs'] ? $c['faqs'] : $s['faqs'];
	}
	return $s;
}

function flab_is_blog_view() {
	return is_home() || is_category() || is_tag() || is_singular( 'post' );
}

add_filter( 'template_include', function ( $template ) {
	if ( flab_current_service() ) {
		return FLAB_DIR . 'templates/page-service.php';
	}
	if ( flab_is_blog_view() && apply_filters( 'flab_take_over_blog', true ) ) {
		return FLAB_DIR . ( is_singular( 'post' ) ? 'templates/page-article.php' : 'templates/page-notes.php' );
	}
	return $template;
}, 20 );

/** Swap the FAQ list for the page's own questions. */
add_filter( 'flab_faqs', function ( $f ) {
	$c = flab_ctx( 'faqs' );
	return $c ? $c : $f;
}, 20 );

/** Case files: hide the folder for the current service. */
function flab_services_folders_markup() {
	ob_start();
	include FLAB_DIR . 'templates/services-folders.php';
	$h    = ob_get_clean();
	$skip = flab_ctx( 'skip' );
	if ( null !== $skip ) {
		$h = preg_replace( '#<div class="fd sfd"[^>]*data-k="' . (int) $skip . '">.*?</div>\s*(?=<div class="fd )#s', '', $h, 1 );
	}
	return $h;
}

/** Headings of a post, for the contents rail, and the content with ids added. */
function flab_toc( $html ) {
	$toc = array();
	$i   = 0;
	$html = preg_replace_callback( '#<h2([^>]*)>(.*?)</h2>#is', function ( $m ) use ( &$toc, &$i ) {
		$i++;
		$id    = 'n' . $i;
		$toc[] = array( $id, wp_strip_all_tags( $m[2] ) );
		return '<h2' . $m[1] . ' id="' . $id . '">' . $m[2] . '</h2>';
	}, $html );
	return array( $html, $toc );
}

function flab_read_minutes( $post = null ) {
	return max( 1, (int) round( str_word_count( wp_strip_all_tags( get_post_field( 'post_content', $post ) ) ) / 220 ) );
}

/* Nine notes per page on the lab board. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && ( $q->is_home() || $q->is_category() || $q->is_tag() ) ) {
		$q->set( 'posts_per_page', 9 );
	}
} );
