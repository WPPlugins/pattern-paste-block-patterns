<?php
/**
 * The motion runtime: the animation engine's handle, and nothing else.
 *
 * Anime.js (MIT) is bundled, pinned to one version and never fetched from a
 * CDN. It is vendored as `window.patternpasteAnime`, so a theme's own
 * `window.anime` is never touched. The version is written once, in
 * assets/vendor/anime/VERSION, and read here for the handle version.
 *
 * REGISTERED, NEVER ENQUEUED HERE. A Designed Pattern that animates enqueues
 * the handle when it renders (`patternpaste_designed_anime_handle()` in
 * designed-sections/patternpaste-designed-sections.php prefers this handle),
 * so a page without one requests no engine. Pro registers the same handle
 * from its own copy; Free stands down when Pro is active, so only one does.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** The Anime.js version, read from the one file that states it. */
function pattern_paste_free_anime_version() {
	static $version = null;
	if ( null === $version ) {
		$file    = PATTERN_PASTE_FREE_DIR . 'assets/vendor/anime/VERSION';
		$version = is_readable( $file ) ? trim( (string) file_get_contents( $file ) ) : '0'; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local file in this plugin.
	}
	return $version;
}

/** Register the engine handle. */
function pattern_paste_free_register_motion_runtime() {
	wp_register_script( 'patternpaste-anime', PATTERN_PASTE_FREE_URL . 'assets/vendor/anime/anime.min.js', array(), pattern_paste_free_anime_version(), true );
}
add_action( 'init', 'pattern_paste_free_register_motion_runtime', 5 );
