<?php
/* Lab notes index (posts page and category/tag archives): the home lab board at full size. */
defined( 'ABSPATH' ) || exit;
$GLOBALS['flab_ctx'] = array(
	'auditflow' => true,
	'faqs'     => flab_blog_faqs(),
	'faqtitle' => 'Lab notes FAQs',
);
$flab_q   = get_queried_object();
$flab_cat = is_category() ? $flab_q : null;
$flab_pg  = max( 1, (int) get_query_var( 'paged' ) );
$flab_blog = get_option( 'page_for_posts' ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/blog/' );
include FLAB_DIR . 'templates/parts/doc-open.php';
include FLAB_DIR . 'templates/parts/nav.php';
?>
<section data-l="FL-07 · Lab notes" id="notes" class="dk sp" data-nostage>
<div class="mono svcrumb"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a> / <?php if ( $flab_cat ) : ?><a href="<?php echo esc_url( $flab_blog ); ?>">Lab notes</a> / <span class="rd"><?php echo esc_html( $flab_cat->name ); ?></span><?php else : ?><span class="rd">Lab notes</span><?php endif; ?></div>
<h1 class="h ntsh"><?php echo esc_html( $flab_cat ? $flab_cat->name . ' insights' : ( is_tag() ? single_tag_title( '', false ) : 'Digital Marketing Insights' ) ); ?></h1>
<p class="m inln"><?php echo esc_html( $flab_cat && $flab_cat->description ? wp_strip_all_tags( $flab_cat->description ) : 'What we are learning about search, ads and ecommerce, written up from real campaigns: what worked, what did not, and the numbers.' ); ?></p>
<nav class="ntchips" aria-label="Filter lab notes">
<a class="mono<?php echo $flab_cat ? '' : ' on'; ?>" href="<?php echo esc_url( $flab_blog ); ?>">All</a>
<?php foreach ( get_categories( array( 'hide_empty' => true, 'exclude' => get_option( 'default_category' ) ) ) as $c ) : ?>
<a class="mono<?php echo $flab_cat && $flab_cat->term_id === $c->term_id ? ' on' : ''; ?>" href="<?php echo esc_url( get_category_link( $c ) ); ?>"><?php echo esc_html( $c->name ); ?></a>
<?php endforeach; ?>
</nav>
<?php
$flab_args = array( 'posts_per_page' => 9, 'paged' => $flab_pg, 'no_found_rows' => false );
if ( $flab_cat ) {
	$flab_args['cat'] = $flab_cat->term_id;
} elseif ( is_tag() ) {
	$flab_args['tag_id'] = $flab_q->term_id;
}
flab_board( $flab_args );
$flab_total = (int) $GLOBALS['wp_query']->max_num_pages;
if ( $flab_total > 1 ) :
	?>
<nav class="ntpg mono" aria-label="More lab notes"><?php echo paginate_links( array( 'total' => $flab_total, 'current' => $flab_pg, 'prev_text' => '← Newer', 'next_text' => 'Older →' ) ); // phpcs:ignore ?></nav>
<?php endif; ?>
<script data-flab-inline>(function(){var sec=document.getElementById('notes');if(!sec||!window.fetch||!window.DOMParser)return;var bd=sec.querySelector('.nbd');if(!bd)return;var busy=false,next=null,sent=null;sec.classList.add('ntjs');
function nextFrom(root){var a=root.querySelector('.ntpg a.next');return a?a.href:null}
function fit(){if(!bd.isConnected)return;var it=bd.querySelectorAll('article.nt');if(!it.length)return;bd.style.height='';var last=it[Math.min(it.length,9)-1],top=bd.getBoundingClientRect().top,b=last.getBoundingClientRect().bottom;var h=Math.ceil(b-top+30);if(it.length>9||next){var was=!bd.style.height;bd.style.height=h+'px';if(was)mark()}}
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)load()})},{root:bd,rootMargin:'0px 0px 240px 0px'}):null;
function mark(){if(sent){if(io)io.unobserve(sent);sent.remove()}sent=null;if(next){sent=document.createElement('div');sent.className='ntmore mono';sent.setAttribute('aria-hidden','true');sent.textContent='More notes';bd.appendChild(sent);if(io&&bd.style.height)io.observe(sent)}}
function load(){if(busy||!next)return;busy=true;sec.classList.add('ntbusy');fetch(next,{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html'),nb=d.querySelector('#notes .nbd');if(nb){if(sent){sent.remove();sent=null}[].slice.call(nb.querySelectorAll('article.nt')).forEach(function(a){a.classList.remove('fx-drop','fx-in');var n=a.querySelector('.new');if(n)n.remove();bd.appendChild(document.importNode(a,true))})}next=nextFrom(d);mark()}).catch(function(){next=null}).then(function(){busy=false;sec.classList.remove('ntbusy');check()})}
function check(){if(next&&bd.scrollHeight-bd.scrollTop-bd.clientHeight<260)load()}
bd.addEventListener('scroll',check,{passive:true});
function swap(url,push){if(busy)return;busy=true;sec.classList.add('ntbusy');fetch(url,{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html'),ns=d.querySelector('#notes');if(!ns)throw 0;['.svcrumb','h1.ntsh','p.inln','.ntchips'].forEach(function(q){var a=sec.querySelector(q),b=ns.querySelector(q);if(a&&b)a.innerHTML=b.innerHTML});var nb=ns.querySelector('.nbd');bd.innerHTML='';bd.scrollTop=0;if(nb)[].slice.call(nb.children).forEach(function(c){c.classList.remove('fx-drop','fx-in');bd.appendChild(document.importNode(c,true))});var pg=sec.querySelector('.ntpg'),npg=ns.querySelector('.ntpg');if(pg&&npg)pg.innerHTML=npg.innerHTML;else if(pg&&!npg)pg.innerHTML='';else if(!pg&&npg)bd.insertAdjacentElement('afterend',document.importNode(npg,true));next=nextFrom(ns);if(d.title)document.title=d.title;if(push)history.pushState({flnotes:1},'',url);mark();busy=false;sec.classList.remove('ntbusy');requestAnimationFrame(fit)}).catch(function(){location.href=url})}
sec.addEventListener('click',function(e){var a=e.target.closest('.ntchips a, .svcrumb a');if(!a||a.target||e.metaKey||e.ctrlKey||e.shiftKey)return;if(a.closest('.svcrumb')&&!/\/(blog|category)\//.test(a.getAttribute('href')||''))return;e.preventDefault();sec.querySelectorAll('.ntchips a').forEach(function(x){x.classList.toggle('on',x===a)});swap(a.href,true)});
addEventListener('popstate',function(){swap(location.href,false)});
next=nextFrom(sec);mark();addEventListener('load',fit);addEventListener('resize',function(){requestAnimationFrame(fit)});setTimeout(fit,60);setTimeout(fit,900)})();</script>
</section>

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
<?php include FLAB_DIR . 'templates/parts/doc-close.php'; ?>
