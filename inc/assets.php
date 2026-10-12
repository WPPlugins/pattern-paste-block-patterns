<?php
/**
 * The bundled images: portraits and logo marks (original works) and the
 * WordPress Photo Directory photographs, all CC0 1.0, shipped in assets/images
 * so no pattern loads an image from anywhere but this site. An inserted
 * pattern's images are copied into the Media Library (inc/media.php); this
 * folder's URL is what a block shows until then, or for good when copying is
 * turned off. Pattern Paste Pro offers to copy the images a page still names
 * here before this plugin is deleted (its inc/takeover.php).
 *
 * ONE READER. The registered patterns, Core and Designed alike, name a file with
 * `pattern_paste_free_image_url()` at registration (patterns/*.php,
 * designed-patterns/*.php). Which files are here is derived from that markup by
 * scripts/build-free-plugin.mjs, never listed by hand.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The public URL of one bundled image.
 *
 * @param string $file A file name under assets/images.
 * @return string
 */
function pattern_paste_free_image_url( $file ) {
	return PATTERN_PASTE_FREE_URL . 'assets/images/' . rawurlencode( basename( $file ) );
}
