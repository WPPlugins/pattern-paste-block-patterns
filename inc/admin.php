<?php
/**
 * Settings -> Pattern Paste Block Patterns: the plugin's one small screen, as cards with
 * on/off switches, in Pattern Paste's look (assets/css/admin.css, the same file
 * Pro's screens use).
 *
 * TWO SWITCHES AND ONE QUIET CARD (three in a build with Designed
 * Patterns). Core Patterns and Designed Patterns in the
 * inserter (inc/patterns.php reads them) and copying images into the Media
 * Library (inc/media.php, whose option kept its name when it moved here from
 * Settings -> Media). The Pro card is a plain link on this screen only: no
 * notice, no dashboard widget, nothing on any other screen, nothing counted.
 *
 * EVERY SWITCH IS A REAL CHECKBOX, saved through the Settings API with one
 * primary button. A hidden `0` before each box is what an unticked box sends.
 * The stylesheet loads on this screen only, and every rule in it is scoped to
 * `body.patternpaste-admin`, a class only this screen carries.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** The settings group, and the screen's slug and hook suffix. */
const PATTERN_PASTE_FREE_SETTINGS_GROUP = 'pattern_paste_free_settings';
const PATTERN_PASTE_FREE_SCREEN         = 'pattern-paste-free';
const PATTERN_PASTE_FREE_SCREEN_HOOK    = 'settings_page_pattern-paste-free';

/**
 * A settings section drawn as a card.
 *
 * @param string   $id       The section id.
 * @param string   $title    The card's label.
 * @param callable $callback What the card holds.
 */
function pattern_paste_free_card_section( $id, $title, $callback ) {
	add_settings_section(
		$id,
		$title,
		$callback,
		PATTERN_PASTE_FREE_SCREEN,
		array(
			'before_section' => '<section class="patternpaste-card" id="' . esc_attr( str_replace( '_', '-', $id ) ) . '">',
			'after_section'  => '</section>',
		)
	);
}

/**
 * One on/off switch: a real checkbox with its label and description.
 *
 * @param string $option      The option name, also the field name.
 * @param bool   $on          Whether it is on now.
 * @param string $label       The switch's name.
 * @param string $description What on and off mean.
 */
function pattern_paste_free_switch( $option, $on, $label, $description ) {
	$id = 'patternpaste-' . str_replace( '_', '-', $option );
	printf(
		'<div class="patternpaste-switch"><input type="hidden" name="%1$s" value="0"><input class="patternpaste-toggle" type="checkbox" id="%2$s" name="%1$s" value="1" aria-describedby="%2$s-description" %3$s><label for="%2$s">%4$s</label><p class="description" id="%2$s-description">%5$s</p></div>',
		esc_attr( $option ),
		esc_attr( $id ),
		checked( $on, true, false ),
		esc_html( $label ),
		esc_html( $description )
	);
}

/** The inserter switches and the two cards. The image switch's setting is registered by inc/media.php. */
function pattern_paste_free_register_settings() {
	$switches = array( PATTERN_PASTE_FREE_INSERTER_CORE );
	$switches[] = PATTERN_PASTE_FREE_INSERTER_DESIGNED;
	foreach ( $switches as $option ) {
		register_setting(
			PATTERN_PASTE_FREE_SETTINGS_GROUP,
			$option,
			array(
				'type'              => 'boolean',
				'default'           => true,
				'sanitize_callback' => 'rest_sanitize_boolean',
				'show_in_rest'      => false,
			)
		);
	}
	pattern_paste_free_card_section( 'pattern_paste_free_inserter', __( 'Inserter', 'pattern-paste-block-patterns' ), 'pattern_paste_free_inserter_card' );
	pattern_paste_free_card_section( 'pattern_paste_free_images', __( 'Images', 'pattern-paste-block-patterns' ), 'pattern_paste_free_images_card' );
}
add_action( 'admin_init', 'pattern_paste_free_register_settings' );

/** The inserter card. */
function pattern_paste_free_inserter_card() {
	pattern_paste_free_switch(
		PATTERN_PASTE_FREE_INSERTER_CORE,
		pattern_paste_free_inserter_core(),
		__( 'Core Patterns in the inserter', 'pattern-paste-block-patterns' ),
		__( 'The Core Patterns appear under Patterns, in the Pattern Paste category and their usual categories. Turned off, they leave the inserter; pages that already use them are unchanged.', 'pattern-paste-block-patterns' )
	);
	pattern_paste_free_switch(
		PATTERN_PASTE_FREE_INSERTER_DESIGNED,
		pattern_paste_free_inserter_designed(),
		__( 'Designed Patterns in the inserter', 'pattern-paste-block-patterns' ),
		__( 'The Designed Patterns appear under Patterns, in the Pattern Paste Designed category. Turned off, they leave the inserter; pages that already use them keep their layout and motion.', 'pattern-paste-block-patterns' )
	);
}

/** The images card. */
function pattern_paste_free_images_card() {
	pattern_paste_free_switch(
		PATTERN_PASTE_FREE_MEDIA_SETTING,
		pattern_paste_free_media_enabled(),
		__( 'Copy pattern images into the Media Library', 'pattern-paste-block-patterns' ),
		__( 'When you insert a pattern, each image is copied once from this plugin\'s own files; nothing is downloaded. Turned off, inserted patterns keep showing the images from the plugin\'s folder.', 'pattern-paste-block-patterns' )
	);
}

/** The menu entry. Settings -> Pattern Paste Block Patterns, for administrators only. */
function pattern_paste_free_settings_menu() {
	add_options_page(
		__( 'Pattern Paste Block Patterns', 'pattern-paste-block-patterns' ),
		__( 'Pattern Paste Block Patterns', 'pattern-paste-block-patterns' ),
		'manage_options',
		PATTERN_PASTE_FREE_SCREEN,
		'pattern_paste_free_settings_page'
	);
}
add_action( 'admin_menu', 'pattern_paste_free_settings_menu' );

/** The stylesheet, on this screen only. */
function pattern_paste_free_admin_assets( $hook ) {
	if ( PATTERN_PASTE_FREE_SCREEN_HOOK === $hook ) {
		wp_enqueue_style( 'patternpaste-free-admin', PATTERN_PASTE_FREE_URL . 'assets/css/admin.css', array(), (string) filemtime( PATTERN_PASTE_FREE_DIR . 'assets/css/admin.css' ) );
	}
}
add_action( 'admin_enqueue_scripts', 'pattern_paste_free_admin_assets' );

/** The class every rule in admin.css is scoped to, on this screen only. */
function pattern_paste_free_admin_body_class( $classes ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	return $screen && PATTERN_PASTE_FREE_SCREEN_HOOK === $screen->id ? $classes . ' patternpaste-admin' : $classes;
}
add_filter( 'admin_body_class', 'pattern_paste_free_admin_body_class' );

/**
 * "Settings" on this plugin's row in the Plugins screen.
 *
 * @param string[] $links The row's action links.
 * @return string[]
 */
function pattern_paste_free_action_links( $links ) {
	array_unshift( $links, sprintf( '<a href="%s">%s</a>', esc_url( admin_url( 'options-general.php?page=' . PATTERN_PASTE_FREE_SCREEN ) ), esc_html__( 'Settings', 'pattern-paste-block-patterns' ) ) );
	return $links;
}

/** The page. */
function pattern_paste_free_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	echo '<div class="wrap patternpaste-screen">';
	printf(
		'<header class="patternpaste-head"><h1>%s</h1><p>%s</p></header><hr class="wp-header-end">',
		esc_html__( 'Pattern Paste Block Patterns', 'pattern-paste-block-patterns' ),
		esc_html__( 'What the inserter offers and whether pattern images are copied into your Media Library. Pages you have built keep working whatever you choose here.', 'pattern-paste-block-patterns' )
	);
	echo '<form class="patternpaste-settings" action="options.php" method="post">';
	settings_fields( PATTERN_PASTE_FREE_SETTINGS_GROUP );
	do_settings_sections( PATTERN_PASTE_FREE_SCREEN );
	echo '<div class="patternpaste-save">';
	submit_button( null, 'primary', 'submit', false );
	echo '</div></form>';
	$pro = __( 'Both paid plans put every Core Pattern and Styled look in this same inserter, with Pattern Paste Pro; the top plan adds every Designed Pattern. Pro uses the same block, so it takes over from this plugin and every page you built keeps working.', 'pattern-paste-block-patterns' );
	printf(
		'<section class="patternpaste-card patternpaste-quiet" id="pattern-paste-free-pro"><h2>%s</h2><p>%s</p><p class="patternpaste-row"><a class="button" href="%s">%s</a></p></section>',
		esc_html__( 'Get Pro', 'pattern-paste-block-patterns' ),
		esc_html( $pro ),
		esc_url( PATTERN_PASTE_FREE_UPGRADE_URL ),
		esc_html__( 'See Pattern Paste Pro', 'pattern-paste-block-patterns' )
	);
	/* translators: %s: this plugin's version. */
	printf( '<p class="patternpaste-version">%s</p>', esc_html( sprintf( __( 'Version %s', 'pattern-paste-block-patterns' ), (string) get_file_data( PATTERN_PASTE_FREE_FILE, array( 'Version' => 'Version' ) )['Version'] ) ) );
	echo '</div>';
}
