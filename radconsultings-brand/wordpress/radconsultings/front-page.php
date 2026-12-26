<?php
/**
 * RadConsultings landing page (en). The content is in templates/home-en.php.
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
<?php require get_template_directory() . '/templates/home-en.php'; ?>
<?php wp_footer(); ?>
</body>
</html>
