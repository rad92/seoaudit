<?php
/**
 * RadConsultings landing page (sr). The content is in templates/home-sr.php.
 */
defined( 'ABSPATH' ) || exit;
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php require get_template_directory() . '/templates/home-sr.php'; ?>
<?php wp_footer(); ?>
</body>
</html>
