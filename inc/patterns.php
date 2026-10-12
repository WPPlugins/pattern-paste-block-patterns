<?php
/**
 * The free Core Patterns and Designed Patterns, registered in the block inserter.
 *
 * Each file in patterns/ is a Core Pattern's own markup with the header
 * WordPress reads, written by scripts/build-free-plugin.mjs from the pattern's
 * config.json and pattern.html (and each variation's file) in the Pattern
 * Paste catalogue, the same derivation as the catalogue's pattern.php. The
 * markup is core blocks only: no colour and no font of its own, so it takes
 * the active theme's.
 *
 * Each file in designed-patterns/ is one free Designed Pattern: the block's
 * markup as the editor serializes it from the kind's template, which is also
 * what the site's copy button gives. It joins its own category, so the two
 * kinds are found, and switched, apart.
 *
 * Registered from each folder's index.php, which the build writes with every
 * file's header fields, so no request reads a header; each pattern is given
 * as a `filePath`, and WordPress includes the file only when the pattern's
 * content is asked for. That include is also how a bundled image resolves to
 * this plugin's URL (`pattern_paste_free_image_url()`).
 *
 * Each file in set-pages/ is one page of the free Pattern Set, its sections
 * joined in order, offered for a new page's content ("Choose a pattern").
 * The set's looks and pages share its own shelf, named in
 * set-pages/categories.php.
 *
 * THE SWITCHES on Settings -> Pattern Paste Block Patterns (inc/admin.php) decide what
 * is registered, and nothing else: a pattern already inserted is blocks on a
 * page, and keeps rendering either way.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * THE INSERTER CATEGORIES, the same slugs and labels as Pro's
 * (plugin/pattern-paste/inc/patterns.php), so a site moving between the two
 * finds one set of shelves. The build files each Core Pattern under Core, or
 * under Styled when its colour is stated (scripts/build-free-plugin.mjs), in
 * its index beside the WordPress categories it already carries. A category is
 * not saved in post content, so retiring the old `patternpaste` one changed
 * no page.
 */
const PATTERN_PASTE_FREE_CORE_CATEGORY   = 'patternpaste-core';
const PATTERN_PASTE_FREE_STYLED_CATEGORY = 'patternpaste-styled';

/** The switches, on by default. */
const PATTERN_PASTE_FREE_INSERTER_CORE = 'pattern_paste_free_inserter_core';

/** Whether the Core Patterns are offered in the inserter. */
function pattern_paste_free_inserter_core() {
	return (bool) get_option( PATTERN_PASTE_FREE_INSERTER_CORE, true );
}

const PATTERN_PASTE_FREE_DESIGNED_CATEGORY = 'patternpaste-designed';
const PATTERN_PASTE_FREE_INSERTER_DESIGNED = 'pattern_paste_free_inserter_designed';

/** Whether the Designed Patterns are offered in the inserter. */
function pattern_paste_free_inserter_designed() {
	return (bool) get_option( PATTERN_PASTE_FREE_INSERTER_DESIGNED, true );
}

/**
 * Register one of these categories, once, when a pattern joins it: a
 * category with nothing in it is never offered. WordPress's own categories
 * (about, banner...) are left to WordPress.
 *
 * @param string $slug The category a pattern joins.
 */
function pattern_paste_free_register_category( $slug ) {
	static $sets = null;
	if ( null === $sets ) {
		$file = PATTERN_PASTE_FREE_DIR . 'set-pages/categories.php';
		$sets = is_readable( $file ) ? (array) include $file : array();
	}
	$labels = array_merge(
		$sets,
		array(
			PATTERN_PASTE_FREE_CORE_CATEGORY   => __( 'Pattern Paste Core', 'pattern-paste-block-patterns' ),
			PATTERN_PASTE_FREE_STYLED_CATEGORY => __( 'Pattern Paste Styled', 'pattern-paste-block-patterns' ),
		)
	);
	$labels[ PATTERN_PASTE_FREE_DESIGNED_CATEGORY ] = __( 'Pattern Paste Designed', 'pattern-paste-block-patterns' );
	if ( isset( $labels[ $slug ] ) && ! WP_Block_Pattern_Categories_Registry::get_instance()->is_registered( $slug ) ) {
		register_block_pattern_category( $slug, array( 'label' => $labels[ $slug ] ) );
	}
}

/**
 * Register one folder's patterns from its index.
 *
 * @param string   $folder     The folder under this plugin, with its index.php.
 * @param string[] $categories The categories each pattern joins, besides its own.
 */
function pattern_paste_free_register_folder( $folder, $categories ) {
	$index = PATTERN_PASTE_FREE_DIR . $folder . '/index.php';
	if ( ! is_readable( $index ) ) {
		return;
	}
	$registry = WP_Block_Patterns_Registry::get_instance();
	foreach ( (array) include $index as $header ) {
		$file = PATTERN_PASTE_FREE_DIR . $folder . '/' . basename( $header['file'] );
		if ( $registry->is_registered( $header['slug'] ) || ! is_readable( $file ) ) {
			continue;
		}
		$joins = array_values( array_unique( array_merge( $header['categories'] ?? array(), $categories ) ) );
		array_map( 'pattern_paste_free_register_category', $joins );
		$pattern = array(
			'title'       => $header['title'],
			'filePath'    => $file,
			'categories'  => $joins,
			'keywords'    => $header['keywords'],
			'description' => $header['description'],
		);
		if ( ! empty( $header['viewportWidth'] ) ) {
			$pattern['viewportWidth'] = (int) $header['viewportWidth'];
		}
		foreach ( array( 'blockTypes', 'postTypes' ) as $scope ) {
			if ( ! empty( $header[ $scope ] ) ) {
				$pattern[ $scope ] = $header[ $scope ];
			}
		}
		register_block_pattern( $header['slug'], $pattern );
	}
}

/** Register the categories and the bundled patterns the switches leave on. */
function pattern_paste_free_register_patterns() {
	if ( ! function_exists( 'register_block_pattern' ) ) {
		return;
	}
	if ( pattern_paste_free_inserter_core() ) {
		pattern_paste_free_register_folder( 'patterns', array() );
		pattern_paste_free_register_folder( 'set-pages', array() );
	}
	if ( pattern_paste_free_inserter_designed() ) {
		pattern_paste_free_register_folder( 'designed-patterns', array( PATTERN_PASTE_FREE_DESIGNED_CATEGORY ) );
	}
}
add_action( 'init', 'pattern_paste_free_register_patterns', 20 );
