<?php if ( ! defined( 'ABSPATH' ) ) { exit; }
/**
 * marquee@1 on the server: the block attributes a marquee kind saves, and the wrapper
 * data the view reads (speed multiplier, pause button, cursor controls, pointer mode).
 * Attributes carry no defaults; the fallbacks here are the designed ones.
 */
return array(
    'attributes' => array(
        'marqueeSpeed' => array( 'type' => 'number' ),
        'marqueeCursor' => array( 'type' => 'boolean' ),
        'marqueeControls' => array( 'type' => 'boolean' ),
        'marqueeInteraction' => array( 'type' => 'string' ),
    ),
    'wrapper' => static function ( $attrs, $section, $motion ) {
        return array(
            'data-marquee-speed' => max( 0.25, min( 2, is_numeric( $attrs['marqueeSpeed'] ?? null ) ? (float) $attrs['marqueeSpeed'] : 1 ) ),
            'data-marquee-controls' => ( $attrs['marqueeControls'] ?? true ) ? 'true' : 'false',
            'data-marquee-cursor' => ( $attrs['marqueeCursor'] ?? true ) ? 'true' : 'false',
            'data-marquee-interaction' => ( $attrs['marqueeInteraction'] ?? 'hover' ) === 'drag' ? 'drag' : 'hover',
        );
    },
);
