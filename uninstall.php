<?php
/**
 * Deleting Pattern Paste Block Patterns: its settings, its copy index and each user's
 * dismissal of the Pro notice go.
 *
 * The images it copied into the Media Library stay: pages show them, and
 * they belong to the site now. Posts are never touched. inc/media.php says what each name is.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'pattern_paste_free_media_copy' );
delete_option( 'pattern_paste_free_inserter_core' );
delete_option( 'pattern_paste_free_inserter_designed' ); // Only a build with Designed Patterns writes it.
delete_option( 'pattern_paste_free_media_index' );
delete_metadata( 'user', 0, 'pattern_paste_free_pro_notice_dismissed', '', true );
