<?php defined( 'ABSPATH' ) || exit; ?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0A0C00">
<?php wp_head(); ?>
</head>
<body <?php body_class( 'flab-page' ); ?>>
<?php wp_body_open(); ?>
<main id="flab-main">
<?php include FLAB_DIR . 'templates/home-body.php'; ?>
</main>
<?php wp_footer(); ?>
</body>
</html>
