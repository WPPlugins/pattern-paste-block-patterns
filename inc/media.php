<?php
/**
 * The bundled images, copied into the Media Library when a pattern is inserted.
 *
 * WHY. An image that stays in this plugin's folder has no srcset, is not in
 * the Media Library to reuse, and disappears with the plugin. So when a
 * pattern arrives in the editor (inserted or pasted), assets/js/localise.js
 * asks the route below to copy each of its images once, and points the block
 * at the copy. Blocks already on a page are never changed.
 *
 * NOTHING LEAVES THE SITE. The copy is made from this plugin's own file
 * (assets/images/), never downloaded. The route takes a manifest key, the
 * sha256 of a bundled file, never a URL, so it can only ever copy a file this
 * plugin ships. assets/images/manifest.php is written by
 * scripts/build-free-plugin.mjs: file => sha256, mime and the fingerprints of
 * the public URLs the file replaces, so a pattern pasted from the Pattern
 * Paste site is copied from the bundled file too.
 *
 * ONCE PER IMAGE. A copy is an attachment carrying `_patternpaste_sha256`;
 * the option `pattern_paste_free_media_index` maps key => attachment id and
 * is checked against the attachment, with a meta query behind it. A 60 second
 * lock per key keeps two tabs from copying the same file twice.
 *
 * EVERY IMAGE IS AN ATTACHMENT. The logo marks ship as transparent PNGs
 * (the build draws them from their SVGs), so they are copied like any
 * picture; an SVG, a script-bearing file WordPress refuses as an upload, is
 * never carried.
 *
 * Settings > Pattern Paste Block Patterns carries the opt-out (on by default; the
 * option kept its name when it moved from Settings > Media). uninstall.php deletes
 * the setting and the index and keeps every copy: pages use them.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** The setting, the index and the attachment meta: one name each. */
const PATTERN_PASTE_FREE_MEDIA_SETTING = 'pattern_paste_free_media_copy';
const PATTERN_PASTE_FREE_MEDIA_INDEX   = 'pattern_paste_free_media_index';
const PATTERN_PASTE_FREE_MEDIA_META    = '_patternpaste_sha256';
const PATTERN_PASTE_FREE_MEDIA_ROUTE   = 'pattern-paste-free/v1';

/**
 * The bundled images by manifest key: key => array( file, mime, sources ).
 *
 * @return array<string, array>
 */
function pattern_paste_free_media_manifest() {
	static $by_key = null;
	if ( null === $by_key ) {
		$by_key = array();
		$file   = PATTERN_PASTE_FREE_DIR . 'assets/images/manifest.php';
		$files  = is_readable( $file ) ? include $file : array();
		foreach ( (array) $files as $name => $entry ) {
			$by_key[ $entry['sha256'] ] = array(
				'file'    => $name,
				'mime'    => $entry['mime'],
				'sources' => $entry['sources'],
			);
		}
	}
	return $by_key;
}

/** Whether copying is on. The default is on. */
function pattern_paste_free_media_enabled() {
	return (bool) get_option( PATTERN_PASTE_FREE_MEDIA_SETTING, true );
}

/** The opt-out, on Settings > Pattern Paste Block Patterns (inc/admin.php draws the switch). */
function pattern_paste_free_media_register_setting() {
	register_setting(
		PATTERN_PASTE_FREE_SETTINGS_GROUP,
		PATTERN_PASTE_FREE_MEDIA_SETTING,
		array(
			'type'              => 'boolean',
			'default'           => true,
			'sanitize_callback' => 'rest_sanitize_boolean',
			'show_in_rest'      => false,
		)
	);
}
add_action( 'admin_init', 'pattern_paste_free_media_register_setting' );

/** The route: POST pattern-paste-free/v1/media { key }. */
function pattern_paste_free_media_register_route() {
	register_rest_route(
		PATTERN_PASTE_FREE_MEDIA_ROUTE,
		'/media',
		array(
			'methods'             => 'POST',
			'callback'            => 'pattern_paste_free_media_copy_request',
			'permission_callback' => static function () {
				return current_user_can( 'upload_files' );
			},
			'args'                => array(
				'key' => array(
					'required' => true,
					'type'     => 'string',
					'pattern'  => '^[a-f0-9]{64}$',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'pattern_paste_free_media_register_route' );

/**
 * Copy one bundled image, or answer with the copy already made.
 *
 * @param WP_REST_Request $request The request.
 * @return WP_REST_Response|WP_Error
 */
function pattern_paste_free_media_copy_request( $request ) {
	if ( ! pattern_paste_free_media_enabled() ) {
		return new WP_Error( 'pattern_paste_free_media_off', __( 'Copying images is turned off under Settings > Pattern Paste Block Patterns.', 'pattern-paste-block-patterns' ), array( 'status' => 403 ) );
	}
	$key      = (string) $request['key'];
	$manifest = pattern_paste_free_media_manifest();
	if ( ! isset( $manifest[ $key ] ) ) {
		return new WP_Error( 'pattern_paste_free_media_unknown', __( 'That is not an image this plugin carries.', 'pattern-paste-block-patterns' ), array( 'status' => 400 ) );
	}
	$entry  = $manifest[ $key ];
	$source = PATTERN_PASTE_FREE_DIR . 'assets/images/' . basename( $entry['file'] );
	if ( ! is_readable( $source ) || hash_file( 'sha256', $source ) !== $key ) {
		return new WP_Error( 'pattern_paste_free_media_missing', __( 'The bundled image is missing or changed.', 'pattern-paste-block-patterns' ), array( 'status' => 500 ) );
	}
	$existing = pattern_paste_free_media_find( $key );
	if ( $existing ) {
		return rest_ensure_response( pattern_paste_free_media_answer( $key, $existing ) );
	}
	$lock = 'pattern_paste_free_media_lock_' . $key;
	if ( get_transient( $lock ) ) {
		return new WP_Error( 'pattern_paste_free_media_busy', __( 'This image is being copied already.', 'pattern-paste-block-patterns' ), array( 'status' => 409 ) );
	}
	set_transient( $lock, 1, MINUTE_IN_SECONDS );
	try {
		$existing = pattern_paste_free_media_find( $key );
		$id       = $existing ? $existing : pattern_paste_free_media_sideload( $key, $source );
	} finally {
		delete_transient( $lock );
	}
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	return rest_ensure_response( pattern_paste_free_media_answer( $key, $id ) );
}

/**
 * The answer the editor script applies to the block.
 *
 * @param string $key The manifest key.
 * @param int    $id  The attachment.
 * @return array
 */
function pattern_paste_free_media_answer( $key, $id ) {
	return array(
		'key' => $key,
		'id'  => (int) $id,
		'url' => (string) wp_get_attachment_url( $id ),
	);
}

/**
 * The attachment already copied for a key, or 0.
 *
 * @param string $key The manifest key.
 * @return int
 */
function pattern_paste_free_media_find( $key ) {
	$index = get_option( PATTERN_PASTE_FREE_MEDIA_INDEX, array() );
	$index = is_array( $index ) ? $index : array();
	if ( isset( $index[ $key ] ) ) {
		$post = get_post( (int) $index[ $key ] );
		if ( $post && 'attachment' === $post->post_type && get_post_meta( $post->ID, PATTERN_PASTE_FREE_MEDIA_META, true ) === $key ) {
			return (int) $post->ID;
		}
	}
	$found = get_posts(
		array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_key'       => PATTERN_PASTE_FREE_MEDIA_META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- the fallback when the index is stale.
			'meta_value'     => $key, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- as above.
		)
	);
	$id    = $found ? (int) $found[0] : 0;
	if ( $id ) {
		pattern_paste_free_media_remember( $key, $id );
	} elseif ( isset( $index[ $key ] ) ) {
		unset( $index[ $key ] );
		update_option( PATTERN_PASTE_FREE_MEDIA_INDEX, $index, false );
	}
	return $id;
}

/**
 * Record key => attachment in the index.
 *
 * @param string $key The manifest key.
 * @param int    $id  The attachment.
 */
function pattern_paste_free_media_remember( $key, $id ) {
	$index         = get_option( PATTERN_PASTE_FREE_MEDIA_INDEX, array() );
	$index         = is_array( $index ) ? $index : array();
	$index[ $key ] = (int) $id;
	update_option( PATTERN_PASTE_FREE_MEDIA_INDEX, $index, false );
}

/**
 * A copied image's Media Library title, in sentence case, from its file name:
 * the `wp-` a Photo Directory copy is named with goes, a logo mark reads as
 * "<Name> logo", and a portrait, whose file name is only a number, takes the
 * first clause of its alt text when there is one. `wp-dried-flowers.webp` is
 * "Dried flowers", never "Wp dried flowers". Both plugins spell this rule the
 * same (scripts/__tests__/free-plugin.test.js); attachments already copied
 * keep their titles.
 *
 * @param string $file The file name.
 * @param string $alt  The image's alt text, when known.
 * @return string
 */
function pattern_paste_free_media_title( $file, $alt = '' ) {
	$stem = strtolower( (string) pathinfo( (string) $file, PATHINFO_FILENAME ) );
	$stem = (string) preg_replace( '/^wp[-_]/', '', $stem );
	$stem = (string) preg_replace( '/^logo[-_](.+)$/', '$1-logo', $stem );
	$words = trim( (string) preg_replace( '/[-_\s]+/', ' ', $stem ) );
	$alt   = trim( (string) $alt );
	if ( '' !== $alt && ( '' === $words || preg_match( '/^portrait\b/', $words ) ) ) {
		$clause = trim( (string) preg_split( '/[,.;]/', $alt )[0] );
		if ( '' !== $clause ) {
			return ucfirst( $clause );
		}
	}
	return '' === $words ? 'Image' : ucfirst( $words );
}

/**
 * Make the attachment from a temporary copy of the bundled file, so WordPress
 * moves the copy and never this plugin's own file, and makes its subsizes.
 *
 * @param string $key    The manifest key.
 * @param string $source The bundled file.
 * @return int|WP_Error
 */
function pattern_paste_free_media_sideload( $key, $source ) {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$name = basename( $source );
	$tmp  = wp_tempnam( $name );
	if ( ! $tmp || ! copy( $source, $tmp ) ) {
		return new WP_Error( 'pattern_paste_free_media_copy', __( 'The image could not be copied.', 'pattern-paste-block-patterns' ), array( 'status' => 500 ) );
	}
	$title = pattern_paste_free_media_title( $name );
	$id    = media_handle_sideload(
		array(
			'name'     => $name,
			'tmp_name' => $tmp,
		),
		0,
		$title
	);
	if ( is_wp_error( $id ) ) {
		wp_delete_file( $tmp );
		$id->add_data( array( 'status' => 500 ) );
		return $id;
	}
	update_post_meta( $id, PATTERN_PASTE_FREE_MEDIA_META, $key );
	pattern_paste_free_media_remember( $key, $id );
	return (int) $id;
}

/** The editor script, for people who can upload, while copying is on. */
function pattern_paste_free_media_editor_script() {
	if ( ! pattern_paste_free_media_enabled() || ! current_user_can( 'upload_files' ) ) {
		return;
	}
	$known = array();
	foreach ( pattern_paste_free_media_manifest() as $key => $entry ) {
		$known[ $entry['file'] ] = $key;
		foreach ( $entry['sources'] as $print ) {
			$known[ $print ] = $key;
		}
	}
	$file = PATTERN_PASTE_FREE_DIR . 'assets/js/localise.js';
	wp_enqueue_script( 'pattern-paste-free-media', PATTERN_PASTE_FREE_URL . 'assets/js/localise.js', array( 'wp-api-fetch', 'wp-data', 'wp-block-editor', 'wp-i18n', 'wp-notices' ), (string) filemtime( $file ), true );
	wp_set_script_translations( 'pattern-paste-free-media', 'pattern-paste-block-patterns' );
	$config = array(
		'endpoint' => '/' . PATTERN_PASTE_FREE_MEDIA_ROUTE . '/media',
		'folder'   => '/' . basename( PATTERN_PASTE_FREE_DIR ) . '/assets/images/',
		'known'    => (object) $known,
		// The failure notice's count is known only in the editor: its plural is wp.i18n._n() there.
		'messages' => array(
			'retry' => __( 'Retry', 'pattern-paste-block-patterns' ),
		),
	);
	wp_add_inline_script( 'pattern-paste-free-media', 'window.patternpasteMedia = ' . wp_json_encode( $config, JSON_UNESCAPED_SLASHES ) . ';', 'before' );
}
add_action( 'enqueue_block_editor_assets', 'pattern_paste_free_media_editor_script' );
