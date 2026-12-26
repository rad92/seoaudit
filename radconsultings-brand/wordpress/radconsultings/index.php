<?php
/**
 * Fallback for blog posts and any other page.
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
<header class="rc-page-header"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><img src="<?php echo esc_url( rc_asset( 'img/radconsultings-logo-color.svg' ) ); ?>" alt="RadConsultings"></a></header>
<main class="rc-page">
<?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?>
	<article <?php post_class(); ?>>
		<?php if ( is_singular() ) : ?>
			<h1><?php the_title(); ?></h1>
			<?php the_content(); ?>
		<?php else : ?>
			<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
			<?php the_excerpt(); ?>
		<?php endif; ?>
	</article>
<?php endwhile; the_posts_pagination(); else : ?>
	<h1><?php esc_html_e( 'Nothing here yet.', 'radconsultings' ); ?></h1>
<?php endif; ?>
</main>
<?php wp_footer(); ?>
</body>
</html>
