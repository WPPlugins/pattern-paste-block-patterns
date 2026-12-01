<?php
/**
 * Plugin Name: Pattern Paste: Block Patterns for Any Block Theme
 * Description: 64 Core Patterns in the block inserter and 1 Designed Pattern with full motion, all native blocks you edit in WordPress.
 * Version: 1.5.11
 * Requires at least: 7.0
 * Requires PHP: 7.4
 * Author: Jake Dickinson
 * Author URI: https://patternpaste.com/
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: pattern-paste-block-patterns
 *
 * WHAT THIS FILE IS. Header, constants, the decision to boot and the one
 * notice said while Pro is active, nothing else.
 * It is the hand-written source in plugin/free/; the installable plugin is
 * assembled beside the Pro plugin by scripts/build-free-plugin.mjs.
 *
 * NOTHING HERE TALKS TO A SERVER. No licence, no updater (WordPress.org
 * serves updates), no library download, no remote asset. Every image the
 * patterns name, photographs included, is bundled under assets/images, and
 * copied from there into the Media Library when a pattern is inserted
 * (inc/media.php).
 *
 * PRO TAKES OVER. Pattern Paste Pro registers the same blocks, one per kind,
 * `patternpaste/designed-<kind>`, with the same attributes and saved markup, so
 * a page built with Free keeps rendering under Pro. The two never run
 * together: Free boots on `plugins_loaded`, after every plugin file is included, and
 * stands down when Pro's bootstrap has run; Pro deactivates Free when it is
 * activated (its inc/takeover.php). Every name Free declares carries
 * `pattern_paste_free_` or `PATTERN_PASTE_FREE_`, so including Pro's files
 * mid-request, as its activation does, can never redeclare one of ours.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'PATTERN_PASTE_FREE_FILE', __FILE__ );
define( 'PATTERN_PASTE_FREE_DIR', plugin_dir_path( __FILE__ ) );
define( 'PATTERN_PASTE_FREE_URL', plugin_dir_url( __FILE__ ) );

/** The one upgrade link: the full library, on the Plugins screen row and the plugin's own settings screen. */
define( 'PATTERN_PASTE_FREE_UPGRADE_URL', 'https://patternpaste.com/pricing/' );

/** True when Pattern Paste Pro has booted in this request. Its main file defines this constant. */
function pattern_paste_free_pro_active() {
	return defined( 'PATTERN_PASTE_FILE' );
}

/**
 * Boot, or stand down for Pro. Plugins load in basename order and
 * `pattern-paste-block-patterns/` sorts before `pattern-paste/`, so the question can only
 * be answered once every plugin file has been included.
 */
function pattern_paste_free_boot() {
	if ( pattern_paste_free_pro_active() ) {
		add_action( 'admin_notices', 'pattern_paste_free_pro_notice' );
		add_action( 'admin_enqueue_scripts', 'pattern_paste_free_pro_notice_script' );
		add_action( 'wp_ajax_' . PATTERN_PASTE_FREE_PRO_NOTICE_ACTION, 'pattern_paste_free_dismiss_pro_notice' );
		return;
	}
	// Only a build that carries Designed Patterns has these lines (scripts/build-free-plugin.mjs, designedBlocks()).
	require PATTERN_PASTE_FREE_DIR . 'inc/motion.php';
	require PATTERN_PASTE_FREE_DIR . 'designed-sections/patternpaste-designed-sections.php';
	require PATTERN_PASTE_FREE_DIR . 'inc/assets.php';
	require PATTERN_PASTE_FREE_DIR . 'inc/patterns.php';
	require PATTERN_PASTE_FREE_DIR . 'inc/admin.php';
	require PATTERN_PASTE_FREE_DIR . 'inc/media.php';
	add_filter( 'plugin_row_meta', 'pattern_paste_free_row_meta', 10, 2 );
	add_filter( 'plugin_action_links_' . plugin_basename( PATTERN_PASTE_FREE_FILE ), 'pattern_paste_free_action_links' );
}
add_action( 'plugins_loaded', 'pattern_paste_free_boot', 0 );

/**
 * THE PRO NOTICE IS DISMISSED ONCE, PER USER. Its close button posts to
 * admin-ajax with a nonce; the handler checks the nonce and the capability the
 * notice needs, and remembers the choice in user meta (uninstall.php deletes
 * it). Nothing else is stored and nothing leaves the site.
 */
const PATTERN_PASTE_FREE_PRO_NOTICE_META   = 'pattern_paste_free_pro_notice_dismissed';
const PATTERN_PASTE_FREE_PRO_NOTICE_ACTION = 'pattern_paste_free_dismiss_pro_notice';

/** True on the Plugins screen, for a user who can act on the notice and has not dismissed it. */
function pattern_paste_free_pro_notice_due() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	return $screen && 'plugins' === $screen->id && current_user_can( 'activate_plugins' )
		&& ! get_user_meta( get_current_user_id(), PATTERN_PASTE_FREE_PRO_NOTICE_META, true );
}

/** Said on the Plugins screen only, to people who can act on it, until they dismiss it. */
function pattern_paste_free_pro_notice() {
	if ( ! pattern_paste_free_pro_notice_due() ) {
		return;
	}
	printf(
		'<div id="pattern-paste-free-pro-notice" class="notice notice-info is-dismissible" data-nonce="%s"><p>%s</p></div>',
		esc_attr( wp_create_nonce( PATTERN_PASTE_FREE_PRO_NOTICE_ACTION ) ),
		esc_html__( 'Pattern Paste Pro is active and includes everything in Pattern Paste Block Patterns, so this plugin is doing nothing. You can deactivate it; Pattern Paste says when it is safe to delete.', 'pattern-paste-block-patterns' )
	);
}

/** The few lines that send the close button's click, on the Plugins screen only while the notice shows. */
function pattern_paste_free_pro_notice_script() {
	if ( ! pattern_paste_free_pro_notice_due() ) {
		return;
	}
	$version = (string) get_file_data( PATTERN_PASTE_FREE_FILE, array( 'Version' => 'Version' ) )['Version'];
	wp_register_script( 'pattern-paste-free-pro-notice', false, array(), $version, true );
	wp_enqueue_script( 'pattern-paste-free-pro-notice' );
	wp_add_inline_script(
		'pattern-paste-free-pro-notice',
		sprintf(
			'document.addEventListener("click",function(e){var n=e.target.closest("#pattern-paste-free-pro-notice .notice-dismiss");if(!n||!window.ajaxurl){return;}var b=new URLSearchParams();b.append("action",%s);b.append("_ajax_nonce",n.parentNode.getAttribute("data-nonce"));fetch(window.ajaxurl,{method:"POST",credentials:"same-origin",body:b});});',
			wp_json_encode( PATTERN_PASTE_FREE_PRO_NOTICE_ACTION )
		)
	);
}

/** The close button's request: nonce, then capability, then the user's own meta. */
function pattern_paste_free_dismiss_pro_notice() {
	check_ajax_referer( PATTERN_PASTE_FREE_PRO_NOTICE_ACTION );
	if ( ! current_user_can( 'activate_plugins' ) ) {
		wp_send_json_error( null, 403 );
	}
	update_user_meta( get_current_user_id(), PATTERN_PASTE_FREE_PRO_NOTICE_META, 1 );
	wp_send_json_success();
}

/**
 * The upgrade link, beside "View details" on this plugin's own row.
 *
 * @param string[] $links The row's links.
 * @param string   $file  The plugin basename the row is for.
 * @return string[]
 */
function pattern_paste_free_row_meta( $links, $file ) {
	if ( plugin_basename( PATTERN_PASTE_FREE_FILE ) === $file ) {
		$links[] = '<a href="' . esc_url( PATTERN_PASTE_FREE_UPGRADE_URL ) . '">' . esc_html__( 'Get the full library', 'pattern-paste-block-patterns' ) . '</a>';
	}
	return $links;
}
